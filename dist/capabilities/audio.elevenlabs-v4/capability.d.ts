/**
 * 能力：ElevenLabs V4 语音合成（带字级时间戳，官方直连，同步 JSON 接口）。
 *
 * 官方文档：https://elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps
 *
 * 为什么采用 /with-timestamps 端点：
 *   普通 /v1/text-to-speech/{voice_id} 返回二进制音频流，而 /with-timestamps 返回标准 JSON
 *   （含 audio_base64 及字符级对齐时间戳），天然适配 async-exec 的 JSON HTTP driver，也方便字幕/口型同步。
 */
export declare const ELEVENLABS_BASE_URL = "https://api.elevenlabs.io";
export declare const ELEVENLABS_V4_MODEL = "eleven_v4";
export declare const elevenlabsV4: import("@miragari/async-exec/core").CapabilityDef;
export default elevenlabsV4;
