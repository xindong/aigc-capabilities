import { elevenlabsV4Variant } from "../_shared/elevenlabs-v4.js";
export { ELEVENLABS_BASE_URL } from "../_shared/elevenlabs-v4.js";

export const ELEVENLABS_V4_MODEL = "eleven_v4";
export const elevenlabsV4 = elevenlabsV4Variant("audio.elevenlabs-v4", ELEVENLABS_V4_MODEL);
export default elevenlabsV4;
