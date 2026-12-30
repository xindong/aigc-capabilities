import { ARK_BASE_URL } from "../_shared/ark.js";
/**
 * 能力：Seedream 5.0 pro（火山方舟，直连官方接口）—— 文生图 / 图生图 / 多图融合、图层拆分、图生透明（RGBA）。
 *
 * 依据：官方文档（2026-12-02 查阅），见 DOCS。尚未做真实调用，所以 status 为 experimental、没有 verified。
 * 早期经 Cindy LLM 网关验证的版本已归档到 archive/image.seedream-5-pro.cindy-gateway/，那里的“网关实测规则”不适用于直连
 * （例如直连的图层拆分支持 size=auto）。
 *
 * 结构：同一个接口（POST /images/generations，同步返回）的三种用法，字段规则各不相同，所以拆成三个场景：
 *   - generate：图片生成。prompt 必填，参考图 0–10 张，size 可用档位或 宽x高。
 *   - layers：  图层拆分（layer_decomposition=true，由 SDK 固定传入）。恰好 1 张图，prompt 可选，size 只能是档位或 auto，不能传 background。
 *   - rgba：    图生透明（background=transparent，由 SDK 固定传入）。5.0 pro 不支持文生 RGBA，必须恰好 1 张带透明通道的图，只能输出 png。
 *
 * 不在任何场景里（传了会被本地拒绝）：
 *   - sequential_image_generation / sequential_image_generation_options、stream —— 官方标注仅 Seedream 4.0 支持
 *   - layer_decomposition_options —— 仅 Seedream 5.5 支持
 *   - model —— 由本定义固定为 doubao-seedream-5-0-pro-260628；换模型版本是另一个能力
 */
export declare const SEEDREAM_5_PRO_MODEL = "doubao-seedream-5-0-pro-260628";
export declare const IMAGES_PATH = "/images/generations";
export { ARK_BASE_URL };
export declare const CAPABILITY_ID = "image.seedream-5-pro";
export declare const DOCS: {
    api: string;
    guide: string;
    errors: string;
};
export declare const seedream5Pro: import("@miragari/async-exec/core").CapabilityDef;
export default seedream5Pro;
