/**
 * 能力：Suno V6 音乐生成（经 SunoAPI.org 标准接口，异步轮询）。
 *
 * 官方文档：https://docs.sunoapi.org/suno-api/generate-music
 *
 * 两种用法字段规则不同，拆成两个场景：
 *   - simple：灵感模式（customMode=false），只需 prompt（自动谱曲写词），不需要 style / title。
 *   - custom：自定义模式（customMode=true），style 与 title 必填；instrumental=false 时 prompt 作为歌词必填。
 */
export declare const SUNO_BASE_URL = "https://api.sunoapi.org/api/v1";
export declare const SUNO_V6_MODEL = "V6";
export declare const sunoV6: import("@miragari/async-exec/core").CapabilityDef;
export default sunoV6;
