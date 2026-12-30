/**
 * @miragari/aigc-capabilities —— AIGC 方向的能力定义（直连各家官方接口），配合 @miragari/async-exec 使用。
 *
 *   import { createExecutor } from "@miragari/async-exec";
 *   import { capabilities } from "@miragari/aigc-capabilities";
 *   const ex = await createExecutor({ store, secrets: envSecrets() }, capabilities);
 *
 * 定义是纯数据；同样的内容也以 JSON 随包发布：@miragari/aigc-capabilities/capabilities/<id>/capability.json。
 * 本入口只依赖 @miragari/async-exec/core，可在浏览器 / 插件沙箱里使用。
 */
import type { CapabilityDef } from "@miragari/async-exec/core";
import { seedream5Pro } from "../capabilities/image.seedream-5-pro/capability.js";
import { seedream55 } from "../capabilities/image.seedream-5-5/capability.js";
import { seedance25Standard } from "../capabilities/video.seedance-2-5/capability.js";
import { seedance25Flash } from "../capabilities/video.seedance-2-5-flash/capability.js";
import { gptImage26Sunburst } from "../capabilities/image.gpt-image-2-6-sunburst/capability.js";
import { gptImage26Flare } from "../capabilities/image.gpt-image-2-6-flare/capability.js";
import { gemini3ProImage } from "../capabilities/image.gemini-3-pro-image/capability.js";
import { gemini31FlashImage } from "../capabilities/image.gemini-3-1-flash-image/capability.js";
import { geminiNanoBanana21 } from "../capabilities/image.gemini-nano-banana-2-1/capability.js";
import { qwenImage3Pro } from "../capabilities/image.qwen-image-3-pro/capability.js";
import { wan27ImagePro } from "../capabilities/image.wan-2-7-image-pro/capability.js";
import { wan27T2v } from "../capabilities/video.wan-2-7-t2v/capability.js";
import { wan27I2v } from "../capabilities/video.wan-2-7-i2v/capability.js";
import { klingV3 } from "../capabilities/video.kling-v3/capability.js";
import { minimaxH3 } from "../capabilities/video.minimax-h3/capability.js";
import { elevenlabsV4 } from "../capabilities/audio.elevenlabs-v4/capability.js";
import { tripoV35 } from "../capabilities/model3d.tripo-v3-5/capability.js";
import { sunoV6 } from "../capabilities/audio.suno-v6/capability.js";
import { elevenlabsV4Turbo } from "../capabilities/audio.elevenlabs-v4-turbo/capability.js";
import { sunoV61 } from "../capabilities/audio.suno-v6-1/capability.js";
import { sunoV61Wild } from "../capabilities/audio.suno-v6-1-wild/capability.js";
import { sunoV6Mini } from "../capabilities/audio.suno-v6-mini/capability.js";
import { sunoV6Wild } from "../capabilities/audio.suno-v6-wild/capability.js";
import { gemini31FlashLiteImage } from "../capabilities/image.gemini-3-1-flash-lite-image/capability.js";
import { geminiNanoBanana3 } from "../capabilities/image.gemini-nano-banana-3/capability.js";
import { qwenImage3 } from "../capabilities/image.qwen-image-3/capability.js";
import { seedream5Flash } from "../capabilities/image.seedream-5-flash/capability.js";
import { wan27Image } from "../capabilities/image.wan-2-7-image/capability.js";
import { tripoP2 } from "../capabilities/model3d.tripo-p2/capability.js";
import { klingV3Turbo } from "../capabilities/video.kling-v3-turbo/capability.js";
import { klingV4 } from "../capabilities/video.kling-v4/capability.js";
import { klingV45Preview } from "../capabilities/video.kling-v4-5-preview/capability.js";
import { klingV4Flash } from "../capabilities/video.kling-v4-flash/capability.js";
import { minimaxH3Highspeed } from "../capabilities/video.minimax-h3-highspeed/capability.js";
import { minimaxH3Lite } from "../capabilities/video.minimax-h3-lite/capability.js";
import { minimaxH3Max } from "../capabilities/video.minimax-h3-max/capability.js";
import { minimaxH3MaxTurbo } from "../capabilities/video.minimax-h3-max-turbo/capability.js";
import { minimaxH3MG } from "../capabilities/video.minimax-h3-mg/capability.js";
import { minimaxH3NC } from "../capabilities/video.minimax-h3-nc/capability.js";
import { seedance26Standard } from "../capabilities/video.seedance-2-6/capability.js";
import { seedance26Flash } from "../capabilities/video.seedance-2-6-flash/capability.js";
import { wan30Video } from "../capabilities/video.wan-3-0-video/capability.js";
import { wan30VideoPrime } from "../capabilities/video.wan-3-0-video-prime/capability.js";

export {
  seedream5Pro,
  seedream55,
  seedance25Standard,
  seedance25Flash,
  gptImage26Sunburst,
  gptImage26Flare,
  gemini3ProImage,
  gemini31FlashImage,
  geminiNanoBanana21,
  qwenImage3Pro,
  wan27ImagePro,
  wan27T2v,
  wan27I2v,
  klingV3,
  minimaxH3,
  elevenlabsV4,
  tripoV35,
  sunoV6,
  elevenlabsV4Turbo,
  sunoV61,
  sunoV61Wild,
  sunoV6Mini,
  sunoV6Wild,
  gemini31FlashLiteImage,
  geminiNanoBanana3,
  qwenImage3,
  seedream5Flash,
  wan27Image,
  tripoP2,
  klingV3Turbo,
  klingV4,
  klingV45Preview,
  klingV4Flash,
  minimaxH3Highspeed,
  minimaxH3Lite,
  minimaxH3Max,
  minimaxH3MaxTurbo,
  minimaxH3MG,
  minimaxH3NC,
  seedance26Standard,
  seedance26Flash,
  wan30Video,
  wan30VideoPrime,
};
export { SEEDREAM_5_PRO_MODEL, IMAGES_PATH } from "../capabilities/image.seedream-5-pro/capability.js";
export { SEEDREAM_5_5_MODEL } from "../capabilities/image.seedream-5-5/capability.js";
export { seedance25, SEEDANCE_2_5, SEEDANCE_2_5_FLASH, SEEDANCE_2_6, SEEDANCE_2_6_FLASH, TASKS_PATH, type SeedanceVariant } from "../capabilities/_shared/seedance-2-5.js";
export { openaiImage26, GPT_IMAGE_2_6_SUNBURST, GPT_IMAGE_2_6_FLARE, OPENAI_BASE_URL, type OpenAIImageVariant } from "../capabilities/_shared/openai-image.js";
export { geminiImage, GEMINI_3_PRO_IMAGE, GEMINI_3_1_FLASH_IMAGE, GEMINI_NANO_BANANA_2_1, GEMINI_NANO_BANANA_3, GEMINI_3_1_FLASH_LITE_IMAGE, GEMINI_BASE_URL, type GeminiImageVariant } from "../capabilities/_shared/gemini-image.js";
export { DASHSCOPE_BASE_URL, DASHSCOPE_DOCS } from "../capabilities/_shared/dashscope.js";
export { QWEN_IMAGE_3_PRO_MODEL, DASHSCOPE_MULTIMODAL_PATH } from "../capabilities/image.qwen-image-3-pro/capability.js";
export { WAN_2_7_IMAGE_PRO_MODEL } from "../capabilities/image.wan-2-7-image-pro/capability.js";
export { WAN_2_7_T2V_MODEL, DASHSCOPE_VIDEO_PATH } from "../capabilities/video.wan-2-7-t2v/capability.js";
export { WAN_2_7_I2V_MODEL } from "../capabilities/video.wan-2-7-i2v/capability.js";
export { KLING_BASE_URL, KLING_V3_MODEL } from "../capabilities/video.kling-v3/capability.js";
export { MINIMAX_BASE_URL, MINIMAX_H3_MODEL } from "../capabilities/video.minimax-h3/capability.js";
export { ELEVENLABS_BASE_URL, ELEVENLABS_V4_MODEL } from "../capabilities/audio.elevenlabs-v4/capability.js";
export { TRIPO_BASE_URL, TRIPO_V3_5_MODEL } from "../capabilities/model3d.tripo-v3-5/capability.js";
export { SUNO_BASE_URL, SUNO_V6_MODEL } from "../capabilities/audio.suno-v6/capability.js";
export { ELEVENLABS_V4_TURBO_MODEL } from "../capabilities/audio.elevenlabs-v4-turbo/capability.js";
export { SUNO_V6_1_MODEL } from "../capabilities/audio.suno-v6-1/capability.js";
export { SUNO_V6_1_WILD_MODEL } from "../capabilities/audio.suno-v6-1-wild/capability.js";
export { SUNO_V6_MINI_MODEL } from "../capabilities/audio.suno-v6-mini/capability.js";
export { SUNO_V6_WILD_MODEL } from "../capabilities/audio.suno-v6-wild/capability.js";
export { QWEN_IMAGE_3_MODEL } from "../capabilities/image.qwen-image-3/capability.js";
export { SEEDREAM_5_FLASH_MODEL } from "../capabilities/image.seedream-5-flash/capability.js";
export { WAN_2_7_IMAGE_MODEL } from "../capabilities/image.wan-2-7-image/capability.js";
export { TRIPO_P2_MODEL } from "../capabilities/model3d.tripo-p2/capability.js";
export { KLING_V3_TURBO_MODEL } from "../capabilities/video.kling-v3-turbo/capability.js";
export { KLING_V4_MODEL } from "../capabilities/video.kling-v4/capability.js";
export { KLING_V4_5_PREVIEW_MODEL } from "../capabilities/video.kling-v4-5-preview/capability.js";
export { KLING_V4_FLASH_MODEL } from "../capabilities/video.kling-v4-flash/capability.js";
export { MINIMAX_H3_HIGHSPEED_MODEL } from "../capabilities/video.minimax-h3-highspeed/capability.js";
export { MINIMAX_H3_LITE_MODEL } from "../capabilities/video.minimax-h3-lite/capability.js";
export { MINIMAX_H3_MAX_MODEL } from "../capabilities/video.minimax-h3-max/capability.js";
export { MINIMAX_H3_MAX_TURBO_MODEL } from "../capabilities/video.minimax-h3-max-turbo/capability.js";
export { MINIMAX_H3_MG_MODEL } from "../capabilities/video.minimax-h3-mg/capability.js";
export { MINIMAX_H3_NC_MODEL } from "../capabilities/video.minimax-h3-nc/capability.js";
export { WAN_3_0_VIDEO_MODEL } from "../capabilities/video.wan-3-0-video/capability.js";
export { WAN_3_0_VIDEO_PRIME_MODEL } from "../capabilities/video.wan-3-0-video-prime/capability.js";
export { ARK_BASE_URL, ARK_ERRORS_DOC } from "../capabilities/_shared/ark.js";

/** 本包当前维护的全部能力（不含 archive/ 里已归档的定义） */
export const capabilities: readonly CapabilityDef[] = [
  seedream5Pro,
  seedream55,
  seedance25Standard,
  seedance25Flash,
  gptImage26Sunburst,
  gptImage26Flare,
  gemini3ProImage,
  gemini31FlashImage,
  geminiNanoBanana21,
  qwenImage3Pro,
  wan27ImagePro,
  wan27T2v,
  wan27I2v,
  klingV3,
  minimaxH3,
  elevenlabsV4,
  tripoV35,
  sunoV6,
  elevenlabsV4Turbo,
  sunoV61,
  sunoV61Wild,
  sunoV6Mini,
  sunoV6Wild,
  gemini31FlashLiteImage,
  geminiNanoBanana3,
  qwenImage3,
  seedream5Flash,
  wan27Image,
  tripoP2,
  klingV3Turbo,
  klingV4,
  klingV45Preview,
  klingV4Flash,
  minimaxH3Highspeed,
  minimaxH3Lite,
  minimaxH3Max,
  minimaxH3MaxTurbo,
  minimaxH3MG,
  minimaxH3NC,
  seedance26Standard,
  seedance26Flash,
  wan30Video,
  wan30VideoPrime,
];
