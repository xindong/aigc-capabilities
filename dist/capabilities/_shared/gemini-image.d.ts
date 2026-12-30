import { type CapabilityDef } from "@miragari/async-exec/core";
export declare const GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta";
export declare const GEMINI_DOCS: {
    image: string;
    api: string;
    errors: string;
};
export interface GeminiImageVariant {
    id: string;
    model: string;
    title: string;
    summary: string;
    aspectRatios: string[];
    imageSizes: string[];
    testFile: string;
    verified?: {
        date: string;
        notes: string;
        evidence: string[];
    };
}
export declare const GEMINI_3_PRO_IMAGE: GeminiImageVariant;
export declare const GEMINI_3_1_FLASH_IMAGE: GeminiImageVariant;
/** 官方模型页：1K / 2K / 4K、最多 14 张参考图；本仓库未做计费实测，所以不写 verified。 */
export declare const GEMINI_NANO_BANANA_2_1: GeminiImageVariant;
export declare const GEMINI_NANO_BANANA_3: GeminiImageVariant;
export declare const GEMINI_3_1_FLASH_LITE_IMAGE: GeminiImageVariant;
export declare function geminiImage(v: GeminiImageVariant): CapabilityDef;
