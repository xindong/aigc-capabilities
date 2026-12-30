import { type CapabilityDef } from "@miragari/async-exec/core";
import { ARK_BASE_URL } from "./ark.js";
export declare const IMAGES_PATH = "/images/generations";
export { ARK_BASE_URL };
export declare const CAPABILITY_ID = "image.seedream-5-pro";
export declare const DOCS: {
    api: string;
    guide: string;
    errors: string;
};
export declare function seedream5ProVariant(id: string, model: string): CapabilityDef;
