import { modelOutput } from "./media-output.js";
import { CAPABILITY_SCHEMA_URL, defineCapability } from "@miragari/async-exec/core";
import { BASE_URL_PATTERN } from "./ark.js";
export const TRIPO_BASE_URL = "https://openapi.tripo3d.com/v3";
const DOC_URL = "https://developers.tripo3d.com/en/docs/models-and-versions";
const LEGACY_TEST = "test/tripo.test.ts";
export function tripoV35Variant(id, model) {
    const original = id === "model3d.tripo-v3-5";
    const testFile = original ? LEGACY_TEST : "test/vendor-refresh.test.ts";
    const docs = ["text", "image"].map((source) => `https://developers.tripo3d.com/en/docs/generation-${source}-to-model/${original ? "standard" : "p"}`);
    return defineCapability({
        $schema: CAPABILITY_SCHEMA_URL,
        schemaVersion: 1,
        id,
        version: original ? "3" : "1",
        status: original ? "stable" : "experimental",
        tags: ["model3d", "3d", "tripo3d"],
        ...(original ? { verified: {
                date: "2026-12-03",
                notes: "直连 Tripo OpenAPI v3（openapi.tripo3d.com/v3）实测通过：text 场景（v3.5-20261108、texture=true、pbr=true、texture_quality=fast，约 183s 完成，credits_consumed=20），轮询返回 progress 0–100 及 output.model_url / rendered_image_url / generated_image_url；零费用探测确认 texture_quality 允许 fast/standard/detailed/extreme、image 场景不可访问 URL 返回 HTTP 400 code=1004。未实测：image 场景付费生成、face_limit、geometry_quality、standard/detailed/extreme 贴图档位。",
                evidence: [
                    "capabilities/model3d.tripo-v3-5/fixtures/poll-succeeded.json",
                    testFile,
                ],
            } } : {}),
        description: `Tripo3D ${model}（OpenAPI v3 官方直连）：支持文生 3D（text）与图生 3D（image），生成带 PBR 材质的 GLB 模型及渲染预览图。` +
            "异步任务（带 0–100 进度）；模型下载链接通常 5 分钟内有效（服务端保留 7 天），请及时转存。",
        config: {
            BASE_URL: {
                type: "string",
                default: TRIPO_BASE_URL,
                pattern: BASE_URL_PATTERN,
                description: "Tripo OpenAPI v3 的 base URL（含 /v3，不带结尾斜杠；中国站默认 https://openapi.tripo3d.com/v3，国际站可覆盖为 https://openapi.tripo3d.ai/v3）。",
            },
        },
        secrets: {
            TRIPO_API_KEY: { description: "Tripo3D API Key（Bearer token，tsk_ 开头）。" },
        },
        input: {
            type: "object",
            properties: {
                auto_size: { type: "boolean", description: "按真实世界尺寸自动缩放，单位为米。" },
                export_uv: { type: "boolean", description: "生成时展开 UV。" },
                export_orientation: { type: "string", enum: ["+x", "-x", "-y", "+y"], description: "导出朝向，后续还有模型处理时建议省略。" },
                texture: { type: "boolean", default: true, description: "是否生成贴图，缺省 true。" },
                pbr: { type: "boolean", default: true, description: "是否生成 PBR 材质（金属度/粗糙度/法线），缺省 true。" },
                texture_quality: {
                    type: "string",
                    enum: ["fast", "standard", "detailed", "extreme"],
                    description: "贴图质量档位：fast / standard / detailed / extreme。",
                },
                texture_version: { type: "string", enum: ["v3.5-20260815", "S-v1.0-20261209"], description: "独立贴图版本。S 版本只支持 standard。" },
                delight: { type: "boolean", description: "是否去除参考图的烘焙光照。" },
                ...(original ? {
                    upscale: { type: "boolean", description: "H3.5 在建模前放大低分辨率输入。" },
                    geometry_quality: { type: "string", enum: ["standard", "detailed"], description: "几何质量，detailed 提升面数上限并额外计费。" },
                } : {
                    quad: { type: "boolean", description: "P2 四边面网格，开启时最多 25000 面。" },
                }),
                face_limit: {
                    type: "integer",
                    minimum: original ? 1000 : 48,
                    maximum: original ? 5_000_000 : 50_000,
                    description: original ? "标准最多 200 万三角面，detailed 最多 500 万。" : "三角面 48–50000，四边面 48–25000。",
                },
                model_seed: { type: "integer", description: "几何生成随机种子（可选）。" },
                texture_seed: { type: "integer", description: "贴图生成随机种子（可选）。" },
            },
        },
        scenarios: {
            text: {
                summary: "文生 3D（POST /generation/text-to-model）。",
                when: "没有参考图、凭文字描述生成 3D 模型时用；有参考图时用 image 场景。",
                fixed: { _endpoint: "text-to-model" },
                input: {
                    required: ["prompt"],
                    properties: {
                        negative_prompt: { type: "string", maxLength: 255, description: "负向提示词，最多 255 字符。" },
                        image_seed: { type: "integer", description: "内部文生图阶段的随机种子。" },
                        prompt: { type: "string", minLength: 1, maxLength: 1024, description: "3D 模型文字描述（必填，≤1024 字符）。" },
                    },
                },
                example: {
                    prompt: "A minimalist wooden cube stool",
                    texture: true,
                    pbr: true,
                    texture_quality: "standard",
                },
            },
            image: {
                summary: "图生 3D（POST /generation/image-to-model）。",
                when: "基于单张参考图片（PNG/JPG/WebP）重建 3D 模型时用。",
                fixed: { _endpoint: "image-to-model" },
                input: {
                    required: ["file"],
                    properties: {
                        enable_image_autofix: { type: "boolean", description: "生成前尝试修复输入图片。" },
                        orientation: { type: "string", enum: ["default", "align_image"], description: "自动定向或对齐输入视角，开启贴图时生效。" },
                        texture_alignment: {
                            type: "string",
                            enum: ["original_image", "geometry"],
                            description: "贴图对齐方式：original_image（优先贴合原图）或 geometry（优先贴合几何结构）。",
                        },
                        file: {
                            type: "object", additionalProperties: false, required: ["url"],
                            description: "保留 file.url 入口。v3 会将该字符串发到 input，可填 URL、上传令牌或同站点图像任务 ID。",
                            properties: {
                                url: { type: "string", minLength: 1, description: "图片 URL、file_token 或有效图像 task_id。" },
                                type: { type: "string", enum: ["png", "jpg", "jpeg", "webp"], description: "仅供旧表单使用，v3 自动识别格式。" },
                            },
                        },
                    },
                },
                example: {
                    file: { url: "https://example.com/chair.png" },
                    texture: true,
                    pbr: true,
                    texture_quality: "standard",
                },
            },
        },
        output: modelOutput,
        execution: {
            driver: "http",
            submit: {
                method: "POST",
                url: "{{config.BASE_URL}}/generation/{{input._endpoint}}",
                headers: { Authorization: "Bearer {{secret.TRIPO_API_KEY}}" },
                body: {
                    model,
                    prompt: "{{input.prompt?}}",
                    negative_prompt: "{{input.negative_prompt?}}",
                    input: "{{input.file.url?}}",
                    image_seed: "{{input.image_seed?}}",
                    texture_version: "{{input.texture_version?}}",
                    delight: "{{input.delight?}}",
                    ...(original ? { upscale: "{{input.upscale?}}" } : { quad: "{{input.quad?}}" }),
                    texture: "{{input.texture?}}",
                    pbr: "{{input.pbr?}}",
                    texture_quality: "{{input.texture_quality?}}",
                    ...(original ? { geometry_quality: "{{input.geometry_quality?}}" } : {}),
                    face_limit: "{{input.face_limit?}}",
                    texture_alignment: "{{input.texture_alignment?}}",
                    enable_image_autofix: "{{input.enable_image_autofix?}}",
                    orientation: "{{input.orientation?}}",
                    auto_size: "{{input.auto_size?}}",
                    export_uv: "{{input.export_uv?}}",
                    export_orientation: "{{input.export_orientation?}}",
                    model_seed: "{{input.model_seed?}}",
                    texture_seed: "{{input.texture_seed?}}",
                },
            },
            poll: {
                method: "GET",
                url: "{{config.BASE_URL}}/tasks/{{remoteId}}",
                headers: { Authorization: "Bearer {{secret.TRIPO_API_KEY}}" },
                intervalMs: 5_000,
                backoff: 1.5,
                maxIntervalMs: 20_000,
            },
        },
        completion: {
            mode: "poll",
            remoteId: "$.data.task_id",
            status: {
                path: "$.data.status",
                map: {
                    queued: "running",
                    running: "running",
                    success: "succeeded",
                    failed: "failed",
                    cancelled: "failed",
                    banned: "failed",
                    expired: "failed",
                },
            },
            progress: "$.data.progress",
            result: {
                model_url: "$.data.output.model_url",
                rendered_image_url: "$.data.output.rendered_image_url",
                generated_image_url: "$.data.output.generated_image_url",
                credits_consumed: "$.data.credits_consumed",
                cost_amount: "$.data.cost_amount",
                currency: "$.data.currency",
            },
            error: "$.message",
        },
        policy: {
            idempotent: false,
            submitTimeoutMs: 60_000,
            pollTimeoutMs: 30_000,
            deadlineMs: 20 * 60_000,
        },
        rules: [
            {
                text: "图生模型使用 v3 的字符串 input。上传令牌或已有任务 ID 也放在 file.url，不能单独传 file.file_token。",
                fields: ["file"], scenarios: ["image"], enforcedBy: "sdk", evidence: [...docs, "test/vendor-refresh.test.ts"],
            },
            {
                text: original ? "标准几何上限 200 万面，detailed 上限 500 万面。S 贴图仅支持 standard。" : "三角面上限 50000，四边面上限 25000。S 贴图仅支持 standard。",
                enforcedBy: "upstream", evidence: [DOC_URL, ...docs],
            },
        ],
        errors: [
            { id: "invalid-image", match: { contains: "input image URL is not accessible" }, hint: "参考图片无法访问：确认 file.url 公网可达，或改用 Tripo 上传接口取得 file_token。", nextAction: "fix_input" },
            { id: "invalid-parameter", match: { status: 400, contains: "1004" }, hint: "请求参数不合法（code 1004）：检查 prompt、file、texture_quality 或 face_limit。", nextAction: "fix_input" },
            { id: "insufficient-credits", match: { regex: "2010|insufficient.*credit|balance" }, hint: "Tripo3D 账户积分不足，请先充值。", nextAction: "ask_user", retryable: false },
            { id: "content-policy", match: { regex: "banned|moderation|content.*policy" }, hint: "输入内容未通过安全审核，请修改提示词或参考图。", nextAction: "fix_input" },
            { id: "rate-limited", match: { status: 429 }, hint: "触发 Tripo3D 限流或并发上限。SDK 已退避重试，仍失败请稍后再试。", nextAction: "wait" },
            { id: "auth", match: { status: [401, 403] }, hint: "TRIPO_API_KEY 无效或与站点（.com / .ai）不匹配。", nextAction: "ask_user" },
            { id: "outcome-unknown", match: { status: [500, 502, 503, 504] }, hint: "结果不明：任务可能已冻结积分并排队执行，请核对后再用 resolve() 结单。" },
        ],
        "x-billing": {
            paid: true,
            unit: "credit",
            notes: ["按模型版本与贴图档位消耗积分，失败任务冻结积分自动退回"],
        },
        "x-model": model,
    });
}
