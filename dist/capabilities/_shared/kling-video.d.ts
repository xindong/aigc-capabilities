import { type CapabilityDef } from "@miragari/async-exec/core";
declare const variants: {
    "kling-3.0-turbo": {
        path: string;
        seconds: number;
        resolutions: string[];
    };
    "kling-4.0": {
        path: string;
        seconds: number;
        resolutions: string[];
    };
    "kling-4.0-flash": {
        path: string;
        seconds: number;
        resolutions: string[];
    };
    "kling-4.5-preview": {
        path: string;
        seconds: number;
        resolutions: string[];
    };
};
export declare function klingVideo(id: string, model: keyof typeof variants): CapabilityDef;
export {};
