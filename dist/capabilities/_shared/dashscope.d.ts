import type { ErrorRule } from "@miragari/async-exec/core";
import { BASE_URL_PATTERN } from "./ark.js";
/** 阿里云百炼 DashScope 官方北京地域 API base URL */
export declare const DASHSCOPE_BASE_URL = "https://dashscope.aliyuncs.com/api/v1";
export declare const DASHSCOPE_DOCS: {
    qwenImage: string;
    wanImage: string;
    wanVideo: string;
    wanI2v: string;
    errors: string;
};
export { BASE_URL_PATTERN };
export declare const DASHSCOPE_COMMON_ERRORS: ErrorRule[];
