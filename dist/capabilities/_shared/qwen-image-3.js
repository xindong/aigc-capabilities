import { dashScopeImageOutput } from "./media-output.js";
import { CAPABILITY_SCHEMA_URL, defineCapability } from "@miragari/async-exec/core";
import { BASE_URL_PATTERN, DASHSCOPE_BASE_URL, DASHSCOPE_COMMON_ERRORS, DASHSCOPE_DOCS } from "./dashscope.js";
export const DASHSCOPE_MULTIMODAL_PATH = "/services/aigc/multimodal-generation/generation";
const LEGACY_TEST = "test/dashscope.test.ts";
const TEXT_ITEM = {
    type: "object",
    additionalProperties: false,
    required: ["text"],
    properties: {
        text: { type: "string", minLength: 1, description: "文本提示词或图像编辑指令。" },
    },
};
const IMAGE_ITEM = {
    type: "object",
    additionalProperties: false,
    required: ["image"],
    properties: {
        image: { type: "string", minLength: 1, description: "参考图片公网 URL 或 Base64 data URL。" },
    },
};
const MESSAGE_ITEM = {
    type: "object",
    additionalProperties: false,
    required: ["role", "content"],
    properties: {
        role: { const: "user" },
        content: {
            type: "array",
            minItems: 1,
            maxItems: 4,
            contains: TEXT_ITEM,
            items: { anyOf: [IMAGE_ITEM, TEXT_ITEM] },
            description: "内容列表：文生图传 [{ text }]；图生图/编辑建议先按顺序放参考图 { image }，再放指令 { text }。",
        },
    },
};
export function qwenImage3ProVariant(id, model) {
    const original = id === "image.qwen-image-3-pro";
    const testFile = original ? LEGACY_TEST : "test/vendor-refresh.test.ts";
    return defineCapability({
        $schema: CAPABILITY_SCHEMA_URL,
        schemaVersion: 1,
        id,
        version: original ? "3" : "1",
        status: original ? "stable" : "experimental",
        tags: ["image", "qwen", "dashscope", "aliyun"],
        ...(original ? { verified: {
                date: "2026-12-03",
                notes: "直连阿里云百炼实测通过：文生图（1024*1024、n=1、prompt_extend=false、watermark=false，约 8.6s）；零费用探测确认 parameters.n 上限为 6、size 必须使用星号 width*height、不可下载参考图返回 InvalidParameter + URL hostname cannot be resolved。未实测：图生图/多图编辑付费出图、prompt_extend=true、n>1。",
                evidence: [
                    "capabilities/image.qwen-image-3-pro/fixtures/text2image.json",
                    "capabilities/image.qwen-image-3-pro/fixtures/error-invalid-image.json",
                    testFile,
                ],
            } } : {}),
        description: `${model}（阿里云百炼 DashScope 直连）：单轮文生图、多图编辑，同步返回下载地址（有效期 24 小时）或 Base64 图片。按出图张数计费。`,
        "x-example": { messages: [{ role: "user", content: [{ text: "一盏素白瓷灯，柔和暖光" }] }], size: "1024*1024", n: 1 },
        config: {
            BASE_URL: {
                type: "string",
                default: DASHSCOPE_BASE_URL,
                pattern: BASE_URL_PATTERN,
                description: "阿里云百炼 DashScope API 的 base URL（含 /api/v1，不带结尾斜杠）。新加坡地域可覆盖为 https://dashscope-intl.aliyuncs.com/api/v1。",
            },
        },
        secrets: {
            DASHSCOPE_API_KEY: { description: "阿里云百炼 DashScope API Key（Bearer token），注意北京与新加坡地域密钥不通用。" },
        },
        input: {
            type: "object",
            required: ["messages"],
            properties: {
                messages: {
                    type: "array",
                    minItems: 1,
                    maxItems: 1,
                    items: MESSAGE_ITEM,
                    description: "单轮用户消息列表（含参考图与提示词）。",
                },
                size: {
                    type: "string",
                    pattern: "^[1-9][0-9]{2,3}\\*[1-9][0-9]{2,3}$",
                    description: "输出尺寸，格式为 `宽*高`（注意是星号 `*`，总像素 512²–2048²，宽高比 1:8–8:1）。",
                },
                n: {
                    type: "integer",
                    minimum: 1,
                    maximum: 6,
                    description: "生成张数 1–6，缺省 1。",
                },
                prompt_extend: {
                    type: "boolean",
                    description: "是否开启智能提示词改写。",
                },
                response_format: { type: "string", enum: ["url", "b64_json"], description: "同步图片返回 URL 或 Data URL。" },
                prompt_extend_mode: { type: "string", enum: ["direct", "agent"], description: "改写策略，开启 prompt_extend 后生效。" },
                enable_thinking: { type: "boolean", description: "改写时启用思考，Agent 图生图暂不支持。" },
                negative_prompt: {
                    type: "string",
                    description: "反向提示词（不希望出现在画面中的内容）。",
                },
                watermark: {
                    type: "boolean",
                    default: false,
                    description: "是否添加水印，本定义缺省 false。",
                },
                seed: {
                    type: "integer",
                    minimum: 0,
                    maximum: 2_147_483_647,
                    description: "随机种子（0–2147483647）。",
                },
            },
        },
        output: dashScopeImageOutput,
        execution: {
            driver: "http",
            submit: {
                method: "POST",
                url: `{{config.BASE_URL}}${DASHSCOPE_MULTIMODAL_PATH}`,
                headers: { Authorization: "Bearer {{secret.DASHSCOPE_API_KEY}}" },
                body: {
                    model,
                    input: { messages: "{{input.messages}}" },
                    parameters: {
                        size: "{{input.size?}}",
                        n: "{{input.n?}}",
                        prompt_extend: "{{input.prompt_extend?}}",
                        response_format: "{{input.response_format?}}",
                        prompt_extend_mode: "{{input.prompt_extend_mode?}}",
                        enable_thinking: "{{input.enable_thinking?}}",
                        negative_prompt: "{{input.negative_prompt?}}",
                        watermark: "{{input.watermark?}}",
                        seed: "{{input.seed?}}",
                    },
                },
            },
        },
        completion: { mode: "sync" },
        policy: {
            idempotent: false,
            submitTimeoutMs: 180_000,
            deadlineMs: 200_000,
            maxSubmitAttempts: 3,
        },
        rules: [
            {
                text: "size 必须用星号分隔（width*height，如 1024*1024），不能用 x；n 上限为 6。",
                fields: ["size", "n"],
                enforcedBy: "sdk",
                ...(original ? { verified: "2026-12-03" } : {}),
                evidence: [DASHSCOPE_DOCS.qwenImage, testFile],
            },
            {
                text: "只允许 1 段文本和最多 3 张图。按引用顺序先放图片再放指令；agent 改写仅适用于文生图。",
                fields: ["messages"],
                enforcedBy: "upstream",
                evidence: [DASHSCOPE_DOCS.qwenImage],
            },
        ],
        errors: DASHSCOPE_COMMON_ERRORS,
        "x-billing": {
            paid: true,
            unit: "image",
            notes: ["按输出图片张数及分辨率档位计费，详见 usage.output_image_count / output_image_type"],
        },
        "x-model": model,
    });
}
