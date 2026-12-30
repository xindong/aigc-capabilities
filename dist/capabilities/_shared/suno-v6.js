import { musicOutput } from "./media-output.js";
import { CAPABILITY_SCHEMA_URL, defineCapability } from "@miragari/async-exec/core";
import { BASE_URL_PATTERN } from "./ark.js";
export const SUNO_BASE_URL = "https://api.sunoapi.org/api/v1";
const DOC_URL = "https://docs.sunoapi.org/suno-api/generate-music";
const LEGACY_TEST = "test/suno.test.ts";
export function sunoV6Variant(id, model) {
    const original = id === "audio.suno-v6";
    const testFile = original ? LEGACY_TEST : "test/vendor-refresh.test.ts";
    // 部分型号会在接收 MIDI 时静默换模，固定型号的定义只开放原生支持的组合。
    const midi = ["V6_1", "V6_1_WILD", "V6_WILD"].includes(model);
    const urls = (maxItems, description) => ({
        type: "array", minItems: 1, maxItems, description,
        items: { type: "string", pattern: "^https?://" },
    });
    const attachments = {
        imageUrls: urls(5, "参考图片，单张 ≤10 MB。"),
        videoUrls: urls(1, "参考视频，≤100 MB 且最多 241 秒。"),
        audioUrls: urls(10, "参考音频，6 秒至 30 分钟，每个 ≤500 MB。"),
        ...(midi ? { midiUrls: urls(1, "MIDI 附件，≤256 KB。") } : {}),
    };
    return defineCapability({
        $schema: CAPABILITY_SCHEMA_URL,
        schemaVersion: 1,
        id,
        version: original ? "3" : "1",
        status: original ? "stable" : "experimental",
        tags: ["audio", "music", "suno"],
        ...(original ? { verified: {
                date: "2026-12-03",
                notes: "直连 SunoAPI.org 实测通过：simple 场景（instrumental=true、model=V6，约 30s 内完成），实测确认结果曲目数组位于 data.response.sunoData[]（每条含 audio_url、stream_audio_url、image_url、title、tags、duration）；零费用探测确认 callBackUrl 必填且业务报错返回 HTTP 200 + code=400 + data=null。未实测：custom 场景、带人声（instrumental=false）、vocalGender、negativeTags、权重调节。",
                evidence: [
                    "capabilities/audio.suno-v6/fixtures/poll-succeeded.json",
                    testFile,
                ],
            } } : {}),
        description: `Suno ${model} 音乐生成（SunoAPI.org 接口）：支持灵感模式（simple）与自定义词曲模式（custom），每次生成通常返回 2 首完整歌曲（含 MP3 链接、封面图与时长）。` +
            "异步任务：提交后轮询 GET /generate/record-info?taskId={id}；音频链接有时效，请及时转存。",
        config: {
            BASE_URL: {
                type: "string",
                default: SUNO_BASE_URL,
                pattern: BASE_URL_PATTERN,
                description: "SunoAPI.org 的 base URL（含 /api/v1，不带结尾斜杠）。",
            },
        },
        secrets: {
            SUNO_API_KEY: { description: "SunoAPI.org API Key（Bearer token）。" },
        },
        input: {
            type: "object", additionalProperties: false,
            // 旧 V6 有纯 prompt 的真实成功记录。新型号按服务文档要求至少一个附件。
            ...(!original ? { anyOf: ["style", "lyrics", ...Object.keys(attachments)].map((name) => ({ required: [name] })) } : {}),
            properties: {
                lyrics: { type: "string", minLength: 1, maxLength: 5000, description: "歌词，custom 下优先于 prompt。" },
                instrumental: {
                    type: "boolean",
                    default: false,
                    description: "是否纯音乐（无人声），缺省 false。",
                },
                callBackUrl: {
                    type: "string",
                    pattern: "^https?://",
                    description: "Webhook 回调地址（本定义保留必填，请使用自己控制的 HTTPS 地址）。",
                },
                negativeTags: { type: "string", maxLength: 1000, description: "要规避的音乐风格标签（可选）。" },
                vocalGender: {
                    type: "string",
                    enum: ["m", "f"],
                    description: "人声性别偏好：m（男声）或 f（女声），仅非纯音乐时生效。",
                },
                styleWeight: { type: "number", minimum: 0, maximum: 1, description: "风格权重 0–1。" },
                weirdnessConstraint: { type: "number", minimum: 0, maximum: 1, description: "创意/实验性约束 0–1。" },
                audioWeight: { type: "number", minimum: 0, maximum: 1, description: "音频特征权重 0–1。" },
            },
        },
        scenarios: {
            simple: {
                summary: "灵感模式（customMode=false）：描述主题与氛围，可附媒体、歌词或风格，自动写词谱曲。",
                when: "快速生成音乐、不需要自己写歌词或精确指定曲名与风格时用；要自己提供歌词/标题/风格用 custom。",
                fixed: { customMode: false },
                omit: ["negativeTags", "vocalGender", "styleWeight", "weirdnessConstraint", "audioWeight"],
                input: {
                    required: original ? ["prompt", "callBackUrl"] : ["callBackUrl"],
                    properties: {
                        ...attachments,
                        style: { type: "string", minLength: 1, maxLength: 1000, description: "风格附件，建议显式提供。" },
                        prompt: { type: "string", minLength: 1, maxLength: 3000, description: "音乐主题、氛围与乐器描述（≤3000 字符）。" },
                    },
                },
                example: {
                    prompt: "A short calm acoustic piano piece for a rainy morning",
                    instrumental: true,
                    style: "acoustic piano",
                    callBackUrl: "https://example.com/suno-callback",
                },
            },
            custom: {
                summary: "自定义模式（customMode=true）：指定风格（style），可选标题（title）与歌词（lyrics 或 prompt）。",
                when: "需要提供完整歌词、指定曲名与精确曲风标签时用。",
                fixed: { customMode: true },
                input: {
                    required: ["style", "callBackUrl"],
                    properties: {
                        style: { type: "string", minLength: 1, maxLength: 1000, description: "曲风与配器标签（必填，≤1000 字符）。" },
                        duration: { type: "integer", minimum: 10, maximum: 360, description: "目标时长，10–360 秒。" },
                        variety: { type: "integer", minimum: 0, maximum: 4, description: "变化程度 0–4，缺省 1。" },
                        title: { type: "string", minLength: 1, maxLength: 80, description: "歌曲标题（可选，≤80 字符）。" },
                        prompt: { type: "string", maxLength: 5000, description: "自定义歌词（可由 lyrics 替代，≤5000 字符；纯音乐时可省）。" },
                    },
                },
                example: {
                    title: "Soft Rain Window",
                    style: "Acoustic piano ballad, gentle, warm",
                    prompt: "[Verse 1]\nRaindrops fall softly on the window glass...",
                    instrumental: false,
                    callBackUrl: "https://example.com/suno-callback",
                },
            },
        },
        output: musicOutput,
        execution: {
            driver: "http",
            submit: {
                method: "POST",
                url: "{{config.BASE_URL}}/generate",
                headers: { Authorization: "Bearer {{secret.SUNO_API_KEY}}" },
                body: {
                    model,
                    customMode: "{{input.customMode}}",
                    instrumental: "{{input.instrumental?}}",
                    prompt: "{{input.prompt?}}",
                    style: "{{input.style?}}",
                    title: "{{input.title?}}",
                    duration: "{{input.duration?}}",
                    variety: "{{input.variety?}}",
                    lyrics: "{{input.lyrics?}}",
                    imageUrls: "{{input.imageUrls?}}",
                    videoUrls: "{{input.videoUrls?}}",
                    audioUrls: "{{input.audioUrls?}}",
                    ...(midi ? { midiUrls: "{{input.midiUrls?}}" } : {}),
                    callBackUrl: "{{input.callBackUrl}}",
                    negativeTags: "{{input.negativeTags?}}",
                    vocalGender: "{{input.vocalGender?}}",
                    styleWeight: "{{input.styleWeight?}}",
                    weirdnessConstraint: "{{input.weirdnessConstraint?}}",
                    audioWeight: "{{input.audioWeight?}}",
                },
            },
            poll: {
                method: "GET",
                url: "{{config.BASE_URL}}/generate/record-info",
                query: { taskId: "{{remoteId}}" },
                headers: { Authorization: "Bearer {{secret.SUNO_API_KEY}}" },
                intervalMs: 10_000,
                backoff: 1.5,
                maxIntervalMs: 30_000,
            },
        },
        completion: {
            mode: "poll",
            remoteId: "$.data.taskId",
            status: {
                path: "$.data.status",
                map: {
                    PENDING: "running",
                    TEXT_SUCCESS: "running",
                    FIRST_SUCCESS: "running",
                    SUCCESS: "succeeded",
                    CREATE_TASK_FAILED: "failed",
                    GENERATE_AUDIO_FAILED: "failed",
                    CALLBACK_EXCEPTION: "failed",
                    SENSITIVE_WORD_ERROR: "failed",
                },
            },
            result: {
                tracks: "$.data.response.sunoData",
            },
            error: "$.data.errorMessage",
        },
        policy: {
            idempotent: false,
            submitTimeoutMs: 60_000,
            pollTimeoutMs: 30_000,
            deadlineMs: 15 * 60_000,
        },
        rules: [
            {
                text: "沿用 V6 回调地址必填策略。HTTP 200 业务失败可能没有 taskId，结果不明时先核对扣费。",
                fields: ["callBackUrl"], enforcedBy: "sdk", evidence: [DOC_URL, testFile],
            },
            {
                text: original ? "旧 V6 保留仅含 prompt 与回调的历史请求。按当前服务文档，建议同时传风格、歌词或媒体。" : "simple 必须提供风格、歌词或媒体中的至少一种。custom 用 style 满足非空条件。",
                enforcedBy: original ? "none" : "sdk", evidence: [DOC_URL, "test/vendor-refresh.test.ts"],
            },
            {
                text: "simple 中风格、歌词与媒体合计最多 10 个附件。文件内容和总数由服务端校验。custom 的歌词优先取 lyrics。",
                enforcedBy: "upstream", evidence: [DOC_URL],
            },
        ],
        errors: [
            { id: "sensitive-word", match: { contains: "SENSITIVE_WORD" }, hint: "提示词或歌词触发敏感词过滤，请修改内容后重试。", nextAction: "fix_input" },
            { id: "insufficient-credits", match: { regex: "insufficient|credit|balance" }, hint: "SunoAPI 积分不足：请检查账户积分（GET /generate/credit）。", nextAction: "ask_user", retryable: false },
            { id: "rate-limited", match: { status: 429 }, hint: "触发限流，请稍后再试。", nextAction: "wait" },
            { id: "auth", match: { status: [401, 403] }, hint: "SUNO_API_KEY 无效或过期。", nextAction: "ask_user" },
            { id: "outcome-unknown", match: { status: [500, 502, 503, 504] }, hint: "结果不明：任务可能已扣积分，请核对后再用 resolve() 结单。" },
        ],
        "x-billing": {
            paid: true,
            unit: "credit",
            notes: ["按次扣减 SunoAPI 积分，每次生成通常产出 2 首变体"],
        },
        "x-model": model,
    });
}
