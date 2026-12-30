import { type CapabilityDef } from "@miragari/async-exec/core";
import { ARK_BASE_URL } from "./ark.js";
export { ARK_BASE_URL };
export declare const TASKS_PATH = "/contents/generations/tasks";
export declare const DOCS: {
    create: string;
    get: string;
    cancel: string;
    guide: string;
    errors: string;
};
export interface SeedanceVariant {
    id: string;
    version?: string;
    model: string;
    title: string;
    resolutions: string[];
    maxImages: number;
    maxVideos: number;
    maxAudios: number;
    /** 测试文件（作为 sdk 规则的证据） */
    testFile: string;
    verified?: {
        date: string;
        notes: string;
        evidence: string[];
    };
}
export declare const SEEDANCE_2_6: SeedanceVariant;
export declare const SEEDANCE_2_6_FLASH: SeedanceVariant;
export declare const SEEDANCE_2_5: SeedanceVariant;
export declare const SEEDANCE_2_5_FLASH: SeedanceVariant;
export declare function seedance25(v: SeedanceVariant): CapabilityDef;
