/**
 * 能力：Tripo3D v3.5 3D 模型生成（Tripo OpenAPI v3 官方直连，异步轮询）。
 *
 * 官方文档：https://developers.tripo3d.com
 *
 * 两个场景共用同一个能力定义：
 *   - text：  文生 3D（POST /generation/text-to-model）
 *   - image： 图生 3D（POST /generation/image-to-model）
 * 统一轮询 GET /tasks/{task_id}。
 */
export declare const TRIPO_BASE_URL = "https://openapi.tripo3d.com/v3";
export declare const TRIPO_V3_5_MODEL = "v3.5-20261108";
export declare const tripoV35: import("@miragari/async-exec/core").CapabilityDef;
export default tripoV35;
