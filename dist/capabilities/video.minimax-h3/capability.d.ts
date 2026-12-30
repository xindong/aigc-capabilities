/**
 * 能力：MiniMax H3（海螺 3）全模态视频生成（官方直连 v2 端点，异步轮询）。
 *
 * 官方文档：https://platform.minimax.io/docs/api-reference/video-generation-t2v
 *
 * 相比旧版 v1（Hailuo 2.3）：
 *   - 端点升级为 POST /v2/video_generation 与 GET /v2/query/video_generation/{task_id}
 *   - 错误采用标准 HTTP 4xx，查询响应直接返回 MP4 地址（task.content.url）与 token/秒数用量
 *   - 支持 4–15 秒、480P/768P/2K、全模态参考（图片/视频/音频）及首尾帧控制
 */
export declare const MINIMAX_BASE_URL = "https://api.minimax.io";
export declare const MINIMAX_H3_MODEL = "MiniMax-H3";
export declare const minimaxH3: import("@miragari/async-exec/core").CapabilityDef;
export default minimaxH3;
