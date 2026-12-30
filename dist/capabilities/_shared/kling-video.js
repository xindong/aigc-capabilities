import { CAPABILITY_SCHEMA_URL, defineCapability } from "@miragari/async-exec/core";
import { BASE_URL_PATTERN } from "./ark.js";
import { klingOutput } from "./media-output.js";
const docs = "https://kling.ai/document-api";
const auth = { Authorization: "Bearer {{secret.KLING_API_KEY}}" };
const test = "test/vendor-refresh.test.ts";
const variants = {
    "kling-3.0-turbo": { path: "3-0-turbo", seconds: 15, resolutions: ["720p", "1080p"] },
    "kling-4.0": { path: "4-0", seconds: 30, resolutions: ["720p", "1080p", "4k"] },
    "kling-4.0-flash": { path: "4-0-flash", seconds: 20, resolutions: ["720p"] },
    "kling-4.5-preview": { path: "4-5-preview", seconds: 45, resolutions: ["480p", "1080p"] },
};
const prompt = { type: "string", minLength: 1, description: "按顺序描述镜头、动作与声音。" };
const count = (type, min, max) => ({ kind: "count", field: "contents", where: { type }, min, max, label: type });
const contents = (types, maxItems) => ({
    type: "array", minItems: 2, maxItems,
    description: "1 段提示词与图片。首帧在尾帧之前，参考模式用 @id 引用图片。",
    items: { anyOf: [
            { type: "object", additionalProperties: false, required: ["type", "text"],
                properties: { type: { const: "prompt" }, text: prompt } },
            ...types.map((type) => ({
                type: "object", additionalProperties: false,
                required: type === "refer_image" ? ["type", "id", "url"] : ["type", "url"],
                properties: {
                    type: { const: type }, url: { type: "string", minLength: 1, description: "可下载的图片地址或 Base64。" },
                    ...(type === "refer_image" ? { id: { type: "string", minLength: 1, description: "本次请求内唯一的图片引用名。" } } : {}),
                },
            })),
        ] },
});
const frame = { type: "first_frame", url: "https://example.com/tea.jpg" };
export function klingVideo(id, model) {
    const v = variants[model];
    const preview = model === "kling-4.5-preview";
    const omni = model === "kling-4.0";
    const last = preview || omni;
    const ratios = model === "kling-3.0-turbo" ? ["16:9", "9:16", "1:1"]
        : ["21:9", "16:9", "4:3", "1:1", "3:4", "9:16", "adaptive"];
    const guide = docs + "/api/video/" + v.path;
    const imageEndpoint = omni ? "omni-video" : "image-to-video";
    const settings = (withRatio) => ({
        type: "object", additionalProperties: false, description: "输出设置。请显式指定时长以控制费用。",
        properties: {
            duration: { type: "integer", minimum: 3, maximum: v.seconds, description: `时长 3–${v.seconds} 秒。` },
            resolution: { type: "string", enum: v.resolutions, description: `分辨率 ${v.resolutions.join("/")}。${preview ? "480p 为草稿。" : ""}` },
            ...(withRatio ? { aspect_ratio: { type: "string", enum: ratios, description: "输出视频画幅。" } } : {}),
            ...(omni ? { dynamic_range: { type: "string", enum: ["sdr", "hdr"], description: "HDR 只适用于 1080p 或 4k。" } } : {}),
        },
    });
    return defineCapability({
        $schema: CAPABILITY_SCHEMA_URL, schemaVersion: 1, id, version: "1", status: "experimental",
        tags: ["video", "kling", "kuaishou"],
        description: `${model} 文生、图生视频，3–${v.seconds} 秒，${v.resolutions.join("/")}。异步按输出时长计费，链接请及时保存。${preview ? "预览版需确认账户权限。" : ""}`,
        config: { BASE_URL: { type: "string", default: "https://api-singapore.klingai.com", pattern: BASE_URL_PATTERN, description: "可灵 API 根地址，不含 /v1。" } },
        secrets: { KLING_API_KEY: { description: "新版可灵开放平台 API Key，经 Authorization Bearer 传入。" } },
        input: { type: "object", properties: {} },
        scenarios: {
            text: {
                summary: "文生视频", when: "无输入图片。",
                fixed: { _endpoint: "text-to-video" },
                input: { required: ["prompt"], properties: { prompt, settings: settings(true) } },
                example: { prompt: "阳光下的露珠从叶尖滑落", settings: { duration: 5, aspect_ratio: "16:9" } },
            },
            image: {
                summary: last ? "首帧或首尾帧生视频" : "首帧生视频", when: "从指定图片开始。",
                fixed: { _endpoint: imageEndpoint },
                input: { required: ["contents"], properties: {
                        contents: contents(last ? ["first_frame", "last_frame"] : ["first_frame"], last ? 3 : 2),
                        settings: settings(false),
                    } },
                checks: [count("prompt", 1, 1), count("first_frame", 1, 1)],
                example: { contents: [{ type: "prompt", text: "杯中升起蒸汽" }, frame], settings: { duration: 5 } },
            },
            ...(preview ? {
                reference: {
                    summary: "多图参考生视频", when: "按参考图组合画面，不固定首尾帧。",
                    fixed: { _endpoint: "image-to-video" },
                    input: { required: ["contents"], properties: { contents: contents(["refer_image"], 10), settings: settings(true) } },
                    checks: [count("prompt", 1, 1), count("refer_image", 1, 9)],
                    example: { contents: [{ type: "prompt", text: "@cup 放在窗台上" }, { type: "refer_image", id: "cup", url: frame.url }], settings: { duration: 5 } },
                },
            } : {}),
        },
        output: klingOutput,
        execution: {
            driver: "http",
            submit: {
                method: "POST", url: `{{config.BASE_URL}}/{{input._endpoint}}/${model}`, headers: auth,
                body: { prompt: "{{input.prompt?}}", contents: "{{input.contents?}}", settings: "{{input.settings?}}" },
            },
            poll: { method: "GET", url: "{{config.BASE_URL}}/tasks", query: { task_ids: "{{remoteId}}" }, headers: auth, intervalMs: 10000 },
        },
        completion: {
            mode: "poll", remoteId: "$.data.id",
            status: { path: "$.data[0].status", map: { submitted: "running", processing: "running", succeeded: "succeeded", failed: "failed" } },
            result: { videos: "$.data[0].outputs", usage: "$.data[0].usage" }, error: "$.data[0].message",
        },
        policy: { idempotent: false, submitTimeoutMs: 60000, pollTimeoutMs: 30000, deadlineMs: 3600000 },
        rules: [
            { text: "新版 API 将模型写入 URL，以整数秒指定时长。查询使用 task_ids，响应为任务数组。",
                enforcedBy: "sdk", evidence: [guide + "/text-to-video", omni ? guide : guide + "/image-to-video", guide + "/text-to-video/query-text-to-video-single", docs + "/updates/api", test] },
            { text: "使用新版 API Key。模型权限、图片内容、素材顺序和输出设置组合由可灵判定。",
                enforcedBy: "upstream", evidence: [docs + "/api/get-started/authentication", guide] },
        ],
        errors: [
            { id: "content-safety", match: { regex: "1301|content.*policy|sensitive|risk" }, hint: "修改提示词或参考素材。", nextAction: "fix_input" },
            { id: "insufficient-balance", match: { regex: "1102|insufficient balance" }, hint: "检查资源包余额。", nextAction: "ask_user", retryable: false },
            { id: "invalid-input", match: { status: 400 }, hint: "检查视频设置、输入图片与提示词。", nextAction: "fix_input" },
            { id: "auth", match: { status: [401, 403] }, hint: "检查 API Key 和模型权限。", nextAction: "ask_user" },
            { id: "rate-limited", match: { status: 429 }, hint: "触发限流，请等待。", nextAction: "wait" },
            { id: "outcome-unknown", match: { status: [500, 502, 503, 504] }, hint: "任务可能已创建，请核对账户任务记录，勿重发。" },
        ],
        "x-model": model, "x-billing": { paid: true, unit: "unit", notes: ["按模型和计费时长扣点，详见 usage。"] },
    });
}
