import { videoOutput } from "./media-output.js";
import { CAPABILITY_SCHEMA_URL, defineCapability } from "@miragari/async-exec/core";
import { BASE_URL_PATTERN } from "./ark.js";
export const MINIMAX_BASE_URL = "https://api.minimax.io";
const DOC_URL = "https://platform.minimax.io/docs/api-reference/video-generation-v2-create";
const LEGACY_TEST = "test/minimax.test.ts";
const RATIOS = ["16:9", "4:3", "1:1", "3:4", "9:16", "21:9", "adaptive"];
const mediaRef = (description) => ({
    type: "object",
    additionalProperties: false,
    required: ["url"],
    properties: { url: { type: "string", minLength: 1, description } },
});
const textItem = {
    type: "object",
    additionalProperties: false,
    required: ["type", "text"],
    properties: {
        type: { const: "text" },
        text: { type: "string", minLength: 1, maxLength: 7000, description: "视频提示词（≤7000 字符；参考素材可用 @Image1 / @Video1 / @Audio1 指代）。" },
    },
};
const imageItem = (roles) => ({
    type: "object",
    additionalProperties: false,
    required: ["type", "image_url", "role"],
    properties: {
        type: { const: "image_url" },
        image_url: mediaRef("图片公网 URL 或 Base64 data URL。"),
        role: roles.length === 1 ? { const: roles[0] } : { enum: roles },
    },
});
const videoItem = {
    type: "object",
    additionalProperties: false,
    required: ["type", "video_url", "role"],
    properties: {
        type: { const: "video_url" },
        video_url: mediaRef("参考视频公网 URL。"),
        role: { const: "reference_video" },
    },
};
const audioItem = {
    type: "object",
    additionalProperties: false,
    required: ["type", "audio_url", "role"],
    properties: {
        type: { const: "audio_url" },
        audio_url: mediaRef("参考音频公网 URL。"),
        role: { const: "reference_audio" },
    },
};
const contentArr = (items, minItems, maxItems, description) => ({
    type: "array",
    minItems,
    maxItems,
    items: { anyOf: items },
    description,
});
const count = (where, min, max, label) => ({
    kind: "count",
    field: "content",
    where,
    ...(min !== undefined ? { min } : {}),
    ...(max !== undefined ? { max } : {}),
    label,
});
export function minimaxH3Variant(id, model) {
    const original = id === "video.minimax-h3";
    const testFile = original ? LEGACY_TEST : "test/vendor-refresh.test.ts";
    const max = model === "MiniMax-H3-Max" || model === "MiniMax-H3-Max-Turbo";
    const explicitRatio = model === "MiniMax-H3-Lite" || model === "MiniMax-H3-NC";
    const minSeconds = max ? 5 : 4;
    const resolutions = original ? ["480P", "768P", "2K"] : max ? ["480P", "768P", "1080P"]
        : model === "MiniMax-H3-MG" ? ["768P", "2K"] : ["480P", "768P"];
    return defineCapability({
        $schema: CAPABILITY_SCHEMA_URL,
        schemaVersion: 1,
        id,
        version: original ? "3" : "1",
        status: original ? "stable" : "experimental",
        tags: ["video", "minimax", "hailuo", "h3"],
        ...(original ? { verified: {
                date: "2026-12-03",
                notes: "直连 MiniMax 官方 v2 接口实测通过：text 场景（480P、4 秒、16:9，约 124s 完成，直接返回 task.content.url 与 usage.total_tokens=65100）；零费用探测证实 /v2/video_generation 的 duration 范围（4–15s）、resolution（480P/768P/2K）、ratio（adaptive/16:9/4:3/1:1/3:4/9:16/21:9）以及不可访问图片 URL 异步 failed（task.error.code=2013）。未实测：first_frame / first_last_frame / reference 付费出片、768P/2K 与 15 秒长视频。",
                evidence: [
                    "capabilities/video.minimax-h3/fixtures/poll-succeeded.json",
                    "capabilities/video.minimax-h3/fixtures/poll-failed.json",
                    testFile,
                ],
            } } : {}),
        description: `${model}（MiniMax 官方 v2）：文生、首帧、尾帧、首尾帧与参考视频，支持 ${resolutions.join(" / ")}，${minSeconds}–15 秒，可关闭声音。` +
            "异步任务，查询接口直接返回 MP4 下载链接与用量明细。",
        config: {
            BASE_URL: {
                type: "string",
                default: MINIMAX_BASE_URL,
                pattern: BASE_URL_PATTERN,
                description: "MiniMax API 的 base URL（不带结尾斜杠，国际站默认 https://api.minimax.io，国内站可覆盖为 https://api.minimaxi.com）。",
            },
        },
        secrets: {
            MINIMAX_API_KEY: { description: "MiniMax API Key（Bearer token）。" },
        },
        input: {
            type: "object",
            properties: {
                resolution: {
                    type: "string",
                    enum: resolutions,
                    default: "768P",
                    description: `分辨率 ${resolutions.join(" / ")}，缺省 768P。`,
                },
                duration: {
                    type: "integer",
                    minimum: minSeconds,
                    maximum: 15,
                    default: 5,
                    description: `视频时长 ${minSeconds}–15 秒（整数），缺省 5。`,
                },
                ratio: {
                    type: "string",
                    enum: RATIOS,
                    description: "画幅比例：16:9 / 4:3 / 1:1 / 3:4 / 9:16 / 21:9 / adaptive。",
                },
                generate_audio: { type: "boolean", description: "是否输出音轨，官方缺省 true。" },
                callback_url: {
                    type: "string",
                    pattern: "^https?://",
                    description: "可选任务状态 Webhook 回调地址。",
                },
            },
        },
        scenarios: {
            text: {
                summary: "文生视频：仅用文本提示词（需指定具体画幅比例，不能用 adaptive）。",
                when: "无参考素材、纯文字生视频时用。",
                input: {
                    required: ["content", "ratio"],
                    properties: {
                        content: contentArr([textItem], 1, 1, "恰好 1 个文本元素。"),
                        ratio: {
                            type: "string",
                            enum: ["16:9", "4:3", "1:1", "3:4", "9:16", "21:9"],
                            default: "16:9",
                            description: "文生视频必须指定具体比例（不支持 adaptive），缺省 16:9。",
                        },
                    },
                },
                example: {
                    content: [{ type: "text", text: "Soft morning light over a calm ceramic teacup with gentle steam, static camera" }],
                    resolution: "768P",
                    duration: 5,
                    ratio: "16:9",
                },
            },
            first_frame: {
                summary: "首帧生视频：指定 1 张首帧图 + 文本提示词（画幅跟随首帧，ratio 固定 adaptive）。",
                when: "要求视频从指定第一帧出发时用。",
                omit: ["ratio"],
                fixed: { ratio: "adaptive" },
                input: {
                    required: ["content"],
                    properties: {
                        content: contentArr([textItem, imageItem(["first_frame"])], 2, 2, "1 个文本提示词 + 1 张 role=first_frame 的首帧图片。"),
                    },
                },
                checks: [count({ type: "text" }, 1, 1, "text prompts"), count({ role: "first_frame" }, 1, 1, "first-frame images")],
                example: {
                    content: [
                        { type: "text", text: "镜头缓缓推进，微风轻拂树叶" },
                        { type: "image_url", image_url: { url: "https://example.com/first.png" }, role: "first_frame" },
                    ],
                    resolution: "768P",
                    duration: 5,
                },
            },
            last_frame: {
                summary: "尾帧生视频：指定 1 张尾帧图 + 文本提示词（画幅跟随尾帧，ratio 固定 adaptive）。",
                when: "要求视频以指定图片结束时用。",
                omit: ["ratio"],
                fixed: { ratio: "adaptive" },
                input: {
                    required: ["content"],
                    properties: {
                        content: contentArr([textItem, imageItem(["last_frame"])], 2, 2, "1 个文本提示词 + 1 张 role=last_frame 的尾帧图片。"),
                    },
                },
                checks: [count({ type: "text" }, 1, 1, "text prompts"), count({ role: "last_frame" }, 1, 1, "last-frame images")],
                example: {
                    content: [
                        { type: "text", text: "镜头缓缓推进，微风轻拂树叶" },
                        { type: "image_url", image_url: { url: "https://example.com/last.png" }, role: "last_frame" },
                    ],
                    resolution: "768P",
                    duration: 5,
                },
            },
            first_last_frame: {
                summary: "首尾帧生视频：指定首帧图、尾帧图与文本提示词（ratio 固定 adaptive）。",
                when: "需要严格控制开头与结尾画面过渡时用。",
                omit: ["ratio"],
                fixed: { ratio: "adaptive" },
                input: {
                    required: ["content"],
                    properties: {
                        content: contentArr([textItem, imageItem(["first_frame", "last_frame"])], 3, 3, "1 个文本提示词 + 1 张 first_frame + 1 张 last_frame 图片。"),
                    },
                },
                checks: [
                    count({ type: "text" }, 1, 1, "text prompts"),
                    count({ role: "first_frame" }, 1, 1, "first-frame images"),
                    count({ role: "last_frame" }, 1, 1, "last-frame images"),
                ],
                example: {
                    content: [
                        { type: "text", text: "花苞缓缓绽放成盛开的花朵" },
                        { type: "image_url", image_url: { url: "https://example.com/bud.png" }, role: "first_frame" },
                        { type: "image_url", image_url: { url: "https://example.com/bloom.png" }, role: "last_frame" },
                    ],
                    resolution: "768P",
                    duration: 5,
                },
            },
            reference: {
                summary: "全模态参考生视频：结合参考图（≤9）、参考视频（≤3）、参考音频（≤3）与提示词。",
                when: "需要参考主体形象、运镜或音色生成视频时用。",
                input: {
                    required: explicitRatio ? ["content", "ratio"] : ["content"],
                    properties: {
                        ...(explicitRatio ? { ratio: {
                                type: "string", enum: RATIOS.filter((r) => r !== "adaptive"), default: "16:9",
                                description: "Lite 和 NC 参考生视频需要指定具体比例，缺省 16:9。",
                            } } : {}),
                        content: contentArr([textItem, imageItem(["reference_image"]), videoItem, audioItem], 2, 13, "1 个文本提示词 + 1–12 个参考素材（图片 ≤9、视频 ≤3、音频 ≤3）。"),
                    },
                },
                checks: [
                    count({ type: "text" }, 1, 1, "text prompts"),
                    count({ type: ["image_url", "video_url", "audio_url"] }, 1, undefined, "reference media"),
                    count({ role: "reference_image" }, undefined, 9, "reference images"),
                    count({ role: "reference_video" }, undefined, 3, "reference videos"),
                    count({ role: "reference_audio" }, undefined, 3, "reference audios"),
                ],
                example: {
                    content: [
                        { type: "text", text: "@Image1 中的小狗在阳光草地上奔跑" },
                        { type: "image_url", image_url: { url: "https://example.com/dog.png" }, role: "reference_image" },
                    ],
                    resolution: "768P",
                    duration: 5,
                    ratio: "16:9",
                },
            },
        },
        output: videoOutput,
        execution: {
            driver: "http",
            submit: {
                method: "POST",
                url: "{{config.BASE_URL}}/v2/video_generation",
                headers: { Authorization: "Bearer {{secret.MINIMAX_API_KEY}}" },
                body: {
                    model,
                    content: "{{input.content}}",
                    resolution: "{{input.resolution?}}",
                    duration: "{{input.duration?}}",
                    ratio: "{{input.ratio?}}",
                    generate_audio: "{{input.generate_audio?}}",
                    callback_url: "{{input.callback_url?}}",
                },
            },
            poll: {
                method: "GET",
                url: "{{config.BASE_URL}}/v2/query/video_generation/{{remoteId}}",
                headers: { Authorization: "Bearer {{secret.MINIMAX_API_KEY}}" },
                intervalMs: 10_000,
                backoff: 1.5,
                maxIntervalMs: 60_000,
            },
        },
        completion: {
            mode: "poll",
            remoteId: "$.task_id",
            status: {
                path: "$.task.status",
                map: {
                    queued: "running",
                    pending: "running",
                    preparing: "running",
                    running: "running",
                    processing: "running",
                    succeeded: "succeeded",
                    failed: "failed",
                    cancelled: "failed",
                },
            },
            result: {
                video_url: "$.task.content.url",
                model: "$.task.model",
                resolution: "$.task.resolution",
                duration: "$.task.duration",
                ratio: "$.task.ratio",
                usage: "$.task.usage",
            },
            error: "$.task.error.message",
        },
        policy: {
            idempotent: false,
            submitTimeoutMs: 60_000,
            pollTimeoutMs: 30_000,
            deadlineMs: 30 * 60_000,
        },
        rules: [
            {
                text: `输出 ${resolutions.join("/")}、${minSeconds}–15 秒。参考图、视频、音频分别最多 9、3、3 份，合计最多 12 份。文生视频须指定具体比例。`,
                fields: ["content", "duration", "resolution"], enforcedBy: "sdk",
                evidence: [DOC_URL, "test/vendor-refresh.test.ts"],
            },
            {
                text: "参考视频和音频各自总时长不超过 15 秒。必须可下载，提交成功后仍可能因媒体问题异步失败。",
                fields: ["content"], enforcedBy: "upstream", evidence: [DOC_URL],
            },
        ],
        errors: [
            { id: "invalid-media", match: { regex: "hostname resolution failed|download.*fail|invalid.*url" }, hint: "参考图片/视频/音频无法访问：检查 URL 是否公网可达、未过期。", nextAction: "fix_input" },
            { id: "invalid-params", match: { contains: "2013" }, hint: "MiniMax v2 参数非法（2013）：检查 content 元素、当前型号的 duration、resolution或 ratio。", nextAction: "fix_input" },
            { id: "content-safety", match: { regex: "1026|1027|sensitive|risk" }, hint: "提示词或参考素材未通过内容安全审核，请调整后重试。", nextAction: "fix_input" },
            { id: "insufficient-balance", match: { regex: "1008|insufficient balance" }, hint: "MiniMax 账户余额不足，请先充值。", nextAction: "ask_user", retryable: false },
            { id: "rate-limited", match: { status: 429 }, hint: "触发 MiniMax 限流或并发上限。SDK 已退避重试，仍失败请稍后再试。", nextAction: "wait" },
            { id: "auth", match: { status: [401, 403] }, hint: "MINIMAX_API_KEY 无效或与站点（api.minimax.io / api.minimaxi.com）不匹配。", nextAction: "ask_user" },
            { id: "outcome-unknown", match: { status: [500, 502, 503, 504] }, hint: "结果不明：任务可能已受理并计费，请到 MiniMax 控制台核对后再用 resolve() 结单。" },
        ],
        "x-billing": {
            paid: true,
            unit: "token",
            notes: ["按分辨率、时长与输入输出 token 计费，详见 usage.total_tokens / total_seconds"],
        },
        "x-model": model,
    });
}
