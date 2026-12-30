import { sunoV6Variant } from "../_shared/suno-v6.js";
export { SUNO_BASE_URL } from "../_shared/suno-v6.js";

export const SUNO_V6_MODEL = "V6";
export const sunoV6 = sunoV6Variant("audio.suno-v6", SUNO_V6_MODEL);
export default sunoV6;
