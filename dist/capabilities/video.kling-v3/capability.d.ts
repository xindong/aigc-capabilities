/**
 * 能力：可灵 Kling V3 视频生成（官方直连，异步轮询）。
 *
 * 官方文档：https://app.klingai.com/global/dev/document-api/quickStart/productIntroduction/overview
 *
 * 鉴权说明：
 *   可灵官方接口使用 HS256 JWT 作为 Authorization: Bearer <token>，由控制台的 AccessKey (iss) 与 SecretKey (HMAC-SHA256) 签发，
 *   有效期通常为 30 分钟。在 async-exec 中只需通过函数式 SecretProvider 动态签发 KLING_TOKEN，即可直接使用内置 http driver。
 */
export declare const KLING_BASE_URL = "https://api-singapore.klingai.com";
export declare const KLING_V3_MODEL = "kling-v3";
export declare const klingV3: import("@miragari/async-exec/core").CapabilityDef;
export default klingV3;
