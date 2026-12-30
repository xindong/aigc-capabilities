import { dashScopeImageOutput } from "./media-output.js";
import { CAPABILITY_SCHEMA_URL, defineCapability } from "@miragari/async-exec/core";
import { BASE_URL_PATTERN, DASHSCOPE_BASE_URL, DASHSCOPE_COMMON_ERRORS, DASHSCOPE_DOCS } from "./dashscope.js";
import { DASHSCOPE_MULTIMODAL_PATH } from "./qwen-image-3.js";
const LEGACY_TEST = "test/dashscope.test.ts";
const TEXT_ITEM = {
    type: "object",
    additionalProperties: false,
    required: ["text"],
    properties: {
        type: { const: "text" },
        text: { type: "string", minLength: 1, description: "文本提示词或编辑指令。" },
    },
};
const IMAGE_ITEM = {
    type: "object",
    additionalProperties: false,
    required: ["image"],
    properties: {
        type: { const: "image" },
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
            maxItems: 10, contains: TEXT_ITEM,
            items: { anyOf: [TEXT_ITEM, IMAGE_ITEM] },
            description: "内容列表：可包含文本 { text } 与 0 或多张参考图 { image }。",
        },
    },
};
export function wan27ImageProVariant(id, model) {
    const original = id === "image.wan-2-7-image-pro";
    const testFile = original ? LEGACY_TEST : "test/vendor-refresh.test.ts";
    return defineCapability({
        $schema: CAPABILITY_SCHEMA_URL,
        schemaVersion: 1,
        id,
        version: original ? "3" : "1",
        status: original ? "stable" : "experimental",
        tags: ["image", "wan", "dashscope", "aliyun"],
        ...(original ? { verified: {
                date: "2026-12-03",
                notes: "直连阿里云百炼实测通过：文生图（size=1K，实际输出 1024*1024、n=1、watermark=false，约 19.9s）；零费用探测确认非法 size 返回 InvalidParameter、不可下载参考图返回 InvalidParameter + Failed to download image。未实测：图生图/多图参考付费出图、thinking_mode=true、2K/4K 及自定义 width*height、n>1。",
                evidence: [
                    "capabilities/image.wan-2-7-image-pro/fixtures/text2image.json",
                    "capabilities/image.wan-2-7-image-pro/fixtures/error-invalid-image.json",
                    testFile,
                ],
            } } : {}),
        description: `${model}（阿里云百炼 DashScope 直连）：单轮文生图、多图编辑，同步返回下载地址，有效期 24 小时。按出图张数计费。`,
        "x-example": { messages: [{ role: "user", content: [{ text: "一盏素白瓷灯，柔和暖光" }] }], size: "1024*1024", n: 1 },
        config: {
            BASE_URL: {
                type: "string",
                default: DASHSCOPE_BASE_URL,
                pattern: BASE_URL_PATTERN,
                description: "阿里云百炼 DashScope API 的 base URL（含 /api/v1，不带结尾斜杠）。",
            },
        },
        secrets: {
            DASHSCOPE_API_KEY: { description: "阿里云百炼 DashScope API Key（Bearer token）。" },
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
                    description: "单轮用户消息列表（含提示词与可选参考图）。",
                },
                size: {
                    type: "string",
                    pattern: original ? "^(1K|2K|4K|[1-9][0-9]{2,3}\\*[1-9][0-9]{2,3})$" : "^(1K|2K|[1-9][0-9]{2,3}\\*[1-9][0-9]{2,3})$",
                    description: original ? "输出尺寸：档位 `1K` / `2K` / `4K`，或 `宽*高`（星号分隔，如 `2048*2048`）。4K 仅非组图文生图。" : "档位 1K / 2K 或宽*高，最多 2048² 像素。",
                },
                n: {
                    type: "integer",
                    minimum: 1,
                    maximum: 4,
                    description: "生成张数 1–4，缺省 1。",
                },
                color_palette: {
                    type: "array", minItems: 3, maxItems: 10, description: "指定 3–10 种颜色，占比之和须为 100%。",
                    items: {
                        type: "object", additionalProperties: false, required: ["hex", "ratio"],
                        properties: {
                            hex: { type: "string", pattern: "^#[0-9A-Fa-f]{6}$", description: "十六进制色值。" },
                            ratio: { type: "string", pattern: "^(100[.]00|[0-9]{1,2}[.][0-9]{2})%$", description: "百分比，保留两位小数。" },
                        },
                    },
                },
                thinking_mode: {
                    type: "boolean",
                    description: "是否开启推理思考模式（提升复杂指令理解，耗时略增）。",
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
                        color_palette: "{{input.color_palette?}}",
                        thinking_mode: "{{input.thinking_mode?}}",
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
                text: "每次输入 0–9 张参考图。思考模式仅在非组图且没有参考图时生效。4K 仅 Pro 非组图文生图可用，编辑最高 2K。",
                enforcedBy: "upstream", evidence: [DASHSCOPE_DOCS.wanImage],
            },
            {
                text: "独立出图 1–4 张。尺寸档位按型号区分，自定义尺寸使用星号分隔。",
                enforcedBy: "sdk", evidence: [DASHSCOPE_DOCS.wanImage, testFile],
            },
        ],
        errors: DASHSCOPE_COMMON_ERRORS,
        "x-billing": {
            paid: true,
            unit: "image",
            notes: ["按张计费，详见 usage.image_count 与 usage.size"],
        },
        "x-model": model,
    });
}
