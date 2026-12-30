import { CAPABILITY_SCHEMA_URL, defineCapability } from "@miragari/async-exec/core";
import { BASE_URL_PATTERN, DASHSCOPE_BASE_URL, DASHSCOPE_COMMON_ERRORS } from "./dashscope.js";
import { videoOutput } from "./media-output.js";
const api = "https://help.aliyun.com/zh/model-studio/wan3-video-generation-api-reference";
const test = "test/vendor-refresh.test.ts";
const auth = { Authorization: "Bearer {{secret.DASHSCOPE_API_KEY}}" };
const prompt = { type: "string", minLength: 1, maxLength: 20_000, description: "中英文提示词，可用图1、视频1、音频1按类别引用素材。" };
const frames = ["first_frame", "last_frame"];
const refs = ["reference_image", "reference_video", "reference_audio"];
const media = (types, minItems, maxItems) => ({
    type: "array", minItems, maxItems, description: "按引用顺序提供素材，帧与参考素材互斥。",
    items: { anyOf: types.map((type) => ({
            type: "object", additionalProperties: false, required: ["type", "url"],
            properties: {
                type: { const: type, description: "素材用途" },
                url: {
                    type: "string", minLength: 1,
                    pattern: type === "link" ? "^https?://" : frames.includes(type) || type === "reference_image"
                        ? "^(https?://|oss://|data:image/)" : "^(https?://|oss://)",
                    description: "公开 URL，文件或媒体也可用百炼临时 OSS 地址，图片还支持 data URI。",
                },
            },
        })) },
});
const count = (type, min, max) => ({ kind: "count", field: "media", where: { type }, min, max, label: String(type) });
const limits = [count("reference_image", 0, 10), count("reference_video", 0, 5), count("reference_audio", 0, 5)];
const first = { type: "first_frame", url: "https://example.com/bud.png" };
export function wan30(id, model) {
    return defineCapability({
        $schema: CAPABILITY_SCHEMA_URL, schemaVersion: 1, id, version: "1", status: "experimental",
        tags: ["video", "wan", "dashscope", "aliyun"],
        description: `${model} 百炼异步视频生成，支持首尾帧、全能参考、按提示词编辑或延长视频。按秒计费，链接有效期 24 小时。`,
        config: { BASE_URL: {
                type: "string", default: DASHSCOPE_BASE_URL, pattern: BASE_URL_PATTERN,
                description: "百炼根地址含 /api/v1，可覆盖为同地域业务空间专属域名。",
            } },
        secrets: { DASHSCOPE_API_KEY: { description: "与业务空间及地域匹配的百炼密钥。" } },
        input: {
            type: "object", properties: {
                resolution: { type: "string", enum: ["480P", "720P", "1080P"], description: "分辨率，缺省 1080P。" },
                ratio: { type: "string", enum: ["adaptive", "21:9", "16:9", "4:3", "1:1", "3:4", "9:16"], description: "画幅，缺省 adaptive。" },
                duration: { type: "integer", enum: [-1, ...Array.from({ length: 29 }, (_, i) => i + 2)], description: "2–30 秒，缺省 5，-1 智能时长。输入视频与输出合计不超过 30 秒。" },
                audio: { type: "boolean", description: "是否输出音轨，缺省 true，关闭不减价。" },
                prompt_extend: { type: "boolean", description: "是否智能改写，缺省 true。" },
                seed: { type: "integer", minimum: -1, maximum: 2147483647, description: "随机种子，-1 自动选择。" },
                watermark: { type: "boolean", default: false, description: "是否添加水印。" },
            },
        },
        scenarios: {
            text: {
                summary: "文生视频", when: "仅有文字描述。",
                input: { required: ["prompt"], properties: { prompt } },
                example: { prompt: "延时摄影，山间云雾消散", duration: 5, resolution: "720P" },
            },
            first_frame: {
                summary: "首帧生视频", when: "固定起始图。",
                input: { required: ["media"], properties: { prompt, media: media(["first_frame"], 1, 1) } },
                example: { media: [first], prompt: "花苞缓缓开放" },
            },
            first_last_frame: {
                summary: "首尾帧生视频", when: "固定起始图与结束图。",
                input: { required: ["media"], properties: { prompt, media: media(frames, 2, 2) } },
                checks: frames.map((type) => count(type, 1, 1)),
                example: { media: [first, { type: "last_frame", url: "https://example.com/bloom.png" }] },
            },
            reference: {
                summary: "图片、音频、视频参考，含视频编辑与延长", when: "按提示词引用素材或修改、续写视频。",
                input: { required: ["media"], properties: { prompt, media: media(refs, 1, 20) } },
                checks: limits,
                example: { prompt: "延长视频1，镜头拉远", media: [{ type: "reference_video", url: "https://example.com/hill.mp4" }], duration: -1 },
            },
            document: {
                summary: "文件或公开网页参考", when: "用一个文件或网页辅助生成，可以另加图、视频或音频参考。",
                input: { required: ["media"], properties: { prompt, media: media([...refs, "file", "link"], 1, 21) } },
                omit: ["prompt_extend"], fixed: { prompt_extend: true },
                checks: [...limits, count(["file", "link"], 1, 1)],
                example: { media: [{ type: "file", url: "https://example.com/story.pdf" }], prompt: "改编为短片" },
            },
        },
        output: videoOutput,
        execution: {
            driver: "http",
            submit: {
                method: "POST", url: "{{config.BASE_URL}}/services/aigc/video-generation/video-synthesis",
                headers: { ...auth, "X-DashScope-Async": "enable" },
                body: {
                    model, input: { prompt: "{{input.prompt?}}", media: "{{input.media?}}" },
                    parameters: {
                        resolution: "{{input.resolution?}}", duration: "{{input.duration?}}", ratio: "{{input.ratio?}}",
                        audio: "{{input.audio?}}", prompt_extend: "{{input.prompt_extend?}}",
                        watermark: "{{input.watermark?}}", seed: "{{input.seed?}}",
                    },
                },
            },
            poll: { method: "GET", url: "{{config.BASE_URL}}/tasks/{{remoteId}}", headers: auth, intervalMs: 15000 },
        },
        completion: {
            mode: "poll", remoteId: "$.output.task_id",
            status: { path: "$.output.task_status", map: {
                    PENDING: "running", RUNNING: "running", SUCCEEDED: "succeeded", FAILED: "failed", CANCELED: "failed", UNKNOWN: "failed",
                } },
            result: { video_url: "$.output.video_url", usage: "$.usage", orig_prompt: "$.output.orig_prompt" },
            error: "$.output.message",
        },
        policy: { idempotent: false, submitTimeoutMs: 60000, pollTimeoutMs: 30000, deadlineMs: 24 * 3600000 },
        rules: [
            { text: "参考图、视频、音频上限依次为 10、5、5。文件和网页二选一并强制改写，不能与首尾帧混用。", enforcedBy: "sdk", evidence: [api, test] },
            { text: "参考视频和音频各自总时长最多 15 秒，输入视频和生成视频合计最多 30 秒。", enforcedBy: "upstream", evidence: [api] },
        ],
        errors: DASHSCOPE_COMMON_ERRORS, "x-model": model,
        "x-billing": { paid: true, unit: "second", notes: ["按输入视频和输出视频合计时长计费，Prime 可能降级，按 usage.served_model 核对。"] },
    });
}
