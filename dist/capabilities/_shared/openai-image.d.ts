import { type CapabilityDef } from "@miragari/async-exec/core";
export declare const OPENAI_BASE_URL = "https://api.openai.com/v1";
export declare const OPENAI_DOCS: {
    images: string;
    guide: string;
    errors: string;
};
export interface OpenAIImageVariant {
    id: string;
    model: string;
    title: string;
    summary: string;
    testFile: string;
    verified?: {
        date: string;
        notes: string;
        evidence: string[];
    };
}
export declare const GPT_IMAGE_2_6_SUNBURST: OpenAIImageVariant;
export declare const GPT_IMAGE_2_6_FLARE: OpenAIImageVariant;
export declare function openaiImage26(v: OpenAIImageVariant): CapabilityDef;
