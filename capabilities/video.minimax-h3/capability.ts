import { minimaxH3Variant } from "../_shared/minimax-h3.js";
export { MINIMAX_BASE_URL } from "../_shared/minimax-h3.js";

export const MINIMAX_H3_MODEL = "MiniMax-H3";
export const minimaxH3 = minimaxH3Variant("video.minimax-h3", MINIMAX_H3_MODEL);
export default minimaxH3;
