# 各厂商官方能力持续跟进手册

本文档面向维护 `@miragari/aigc-capabilities` 的 AI Agent 与工程师，基于仓库内真实代码与已收录的 **9 大厂商、43 项直连能力**整理，提供厂商协议档案、影响面地图与日常巡检更新 SOP。

新增能力与下游多端分发流程请配合阅读 [《新增官方能力 SOP 与下游多端分发指南》](./ADDING_CAPABILITY_AND_DOWNSTREAM_SYNC.md)。

---

## 一、包定位边界与隔离铁律

1. **只维护直连各家厂商官方接口的定义**
   - 本包内的每一个能力均通过 `@miragari/async-exec` 内置的 `http` driver **直连厂商官方标准接口**（或协议 100% 等价、仅通过 `config.BASE_URL` 切换地域/兼容端点的官方协议）。
   - **网关 / 代理重写协议 / 宿主桥接通道严禁混入本包**：凡改变鉴权协议、模型入参或错误形态的通道（如经 Cindy 插件宿主通道的 `x-cindy-media`、经 Mivo 平台的 `x-mivo`），均属于不同执行通道，必须另立能力 ID 并在对应仓库独立维护（如 Cindy 宿主能力在 `async-exec-cindy`）。
   - 早期经网关验证 SDK 时留下的 `archive/image.seedream-5-pro.cindy-gateway/` 已归档为 `deprecated`，仅保留脱敏固件作回归样本，**不导出、不随 npm 包发布**。
2. **历史仓库归档边界**
   - 同级历史仓库 `../mivo-capabilities`（Mivo 平台专属驱动能力包）**已归档冻结，不再同步更新**。所有官方直连能力的持续演进统一以本仓库（`aigc-capabilities`）为唯一上游源头。
   - **Mivo BYOK** 直接依赖 `@miragari/aigc-capabilities` 的 GitHub `#dist`，插件锁文件固定构建提交，构建包的 `gitHead` 用于核对目标源码提交。保留插件 `local-capabilities/byok/index.ts` 注册入口，通过包根的公开导出选取能力。协议在本包维护，`forms/byok/` 始终由插件独立手写，不抽 `aigc-forms`。具体流程见[下游分发指南第 2.3 节](./ADDING_CAPABILITY_AND_DOWNSTREAM_SYNC.md)。
3. **纯粹单向依赖与沙箱可移植性**
   - `src/` 与 `capabilities/` 运行期代码**只允许从 `@miragari/async-exec/core` 与相对路径 `../_shared/*.js` 导入**，严禁引入 `node:*` 内置模块，严禁反向依赖 `@miragari/aigc-router` 或 `@miragari/aigc-workflow`（可在文案、`scenarios` 划分与 `rules` 描述上贴合路由体验）。
4. **出参宽容铁律（`capabilities/_shared/media-output.ts`）**
   - 上游厂商常在不发公告的情况下增删或改动 `usage`、`quality`、`created`、`thoughtSignature` 等附带元数据字段。
   - 因此所有能力的 `output` Schema **只校验核心媒体交付入口**（如 `data[]` 至少一项含 `url` 或 `b64_json`、`video_url`、`videos[].url`、`audio_base64`、`tracks[]`、`model_url`），外层与元素对象一律保留 `additionalProperties: true`，避免已计费成功的任务因元数据变动在本地报错 `RESULT_INVALID`。

---

## 二、已收录能力全景总表（9 大厂商 · 43 项能力）

| 厂商 | 能力 ID | 绑定模型（`x-model`） | 完成模式 | 场景划分（`scenarios`） | 定义 `version` | 当前状态 | 密钥环境变量 |
|---|---|---|---|---|---|---|---|
| 火山方舟 | `image.seedream-5-5` | `doubao-seedream-5-5-261028` | `sync` | `generate` · `layers` · `rgba` | `3` | `stable` | `ARK_API_KEY` |
| 火山方舟 | `image.seedream-5-flash` | `doubao-seedream-5-0-flash-260915` | `sync` | `generate` · `layers` · `rgba` | `1` | `experimental` | `ARK_API_KEY` |
| 火山方舟 | `image.seedream-5-pro` | `doubao-seedream-5-0-pro-260628` | `sync` | `generate` · `layers` · `rgba` | `4` | `stable` | `ARK_API_KEY` |
| 火山方舟 | `video.seedance-2-5` | `doubao-seedance-2-5-260628` | `poll` | `text` · `first_frame` · `first_last_frame` · `reference` · `edit` · `extend` | `4` | `stable` | `ARK_API_KEY` |
| 火山方舟 | `video.seedance-2-5-flash` | `doubao-seedance-2-5-flash-261115` | `poll` | `text` · `first_frame` · `first_last_frame` · `reference` · `edit` · `extend` | `4` | `stable` | `ARK_API_KEY` |
| 火山方舟 | `video.seedance-2-6` | `doubao-seedance-2-6-261215` | `poll` | `text` · `first_frame` · `first_last_frame` · `reference` · `edit` · `extend` | `1` | `experimental` | `ARK_API_KEY` |
| 火山方舟 | `video.seedance-2-6-flash` | `doubao-seedance-2-6-flash-261215` | `poll` | `text` · `first_frame` · `first_last_frame` · `reference` · `edit` · `extend` | `1` | `experimental` | `ARK_API_KEY` |
| OpenAI | `image.gpt-image-2-6-flare` | `gpt-image-2.6-flare` | `sync` | `generate` · `edit` · `markup` · `gif` · `gif_edit` · `svg` · `svg_edit` | `4` | `stable` | `OPENAI_API_KEY` |
| OpenAI | `image.gpt-image-2-6-sunburst` | `gpt-image-2.6-sunburst` | `sync` | `generate` · `edit` · `markup` · `gif` · `gif_edit` · `svg` · `svg_edit` | `4` | `stable` | `OPENAI_API_KEY` |
| Google Gemini | `image.gemini-3-1-flash-image` | `gemini-3.1-flash-image` | `sync` | 单一协议 | `3` | `stable` | `GEMINI_API_KEY` |
| Google Gemini | `image.gemini-3-1-flash-lite-image` | `gemini-3.1-flash-lite-image` | `sync` | 单一协议 | `1` | `experimental` | `GEMINI_API_KEY` |
| Google Gemini | `image.gemini-3-pro-image` | `gemini-3-pro-image` | `sync` | 单一协议 | `3` | `stable` | `GEMINI_API_KEY` |
| Google Gemini | `image.gemini-nano-banana-2-1` | `gemini-nano-banana-2.1` | `sync` | 单一协议 | `3` | `experimental` | `GEMINI_API_KEY` |
| Google Gemini | `image.gemini-nano-banana-3` | `gemini-nano-banana-3` | `sync` | 单一协议 | `1` | `experimental` | `GEMINI_API_KEY` |
| 阿里云百炼 | `image.qwen-image-3` | `qwen-image-3.0` | `sync` | 单一协议 | `1` | `experimental` | `DASHSCOPE_API_KEY` |
| 阿里云百炼 | `image.qwen-image-3-pro` | `qwen-image-3.0-pro` | `sync` | 单一协议 | `3` | `stable` | `DASHSCOPE_API_KEY` |
| 阿里云百炼 | `image.wan-2-7-image` | `wan2.7-image` | `sync` | 单一协议 | `1` | `experimental` | `DASHSCOPE_API_KEY` |
| 阿里云百炼 | `image.wan-2-7-image-pro` | `wan2.7-image-pro` | `sync` | 单一协议 | `3` | `stable` | `DASHSCOPE_API_KEY` |
| 阿里云百炼 | `video.wan-2-7-i2v` | `wan2.7-i2v` | `poll` | `first_frame` · `first_last_frame` · `extend` | `3` | `stable` | `DASHSCOPE_API_KEY` |
| 阿里云百炼 | `video.wan-2-7-t2v` | `wan2.7-t2v` | `poll` | 单一协议 | `3` | `stable` | `DASHSCOPE_API_KEY` |
| 阿里云百炼 | `video.wan-3-0-video` | `wan3.0-video` | `poll` | `text` · `first_frame` · `first_last_frame` · `reference` · `document` | `1` | `experimental` | `DASHSCOPE_API_KEY` |
| 阿里云百炼 | `video.wan-3-0-video-prime` | `wan3.0-video-prime` | `poll` | `text` · `first_frame` · `first_last_frame` · `reference` · `document` | `1` | `experimental` | `DASHSCOPE_API_KEY` |
| 可灵 Kling | `video.kling-v3` | `kling-v3` | `poll` | `text` · `image` | `2` | `stable` | `KLING_TOKEN` |
| 可灵 Kling | `video.kling-v3-turbo` | `kling-3.0-turbo` | `poll` | `text` · `image` | `1` | `experimental` | `KLING_API_KEY` |
| 可灵 Kling | `video.kling-v4` | `kling-4.0` | `poll` | `text` · `image` | `1` | `experimental` | `KLING_API_KEY` |
| 可灵 Kling | `video.kling-v4-5-preview` | `kling-4.5-preview` | `poll` | `text` · `image` · `reference` | `1` | `experimental` | `KLING_API_KEY` |
| 可灵 Kling | `video.kling-v4-flash` | `kling-4.0-flash` | `poll` | `text` · `image` | `1` | `experimental` | `KLING_API_KEY` |
| MiniMax | `video.minimax-h3` | `MiniMax-H3` | `poll` | `text` · `first_frame` · `last_frame` · `first_last_frame` · `reference` | `3` | `stable` | `MINIMAX_API_KEY` |
| MiniMax | `video.minimax-h3-highspeed` | `MiniMax-H3-Highspeed` | `poll` | `text` · `first_frame` · `last_frame` · `first_last_frame` · `reference` | `1` | `experimental` | `MINIMAX_API_KEY` |
| MiniMax | `video.minimax-h3-lite` | `MiniMax-H3-Lite` | `poll` | `text` · `first_frame` · `last_frame` · `first_last_frame` · `reference` | `1` | `experimental` | `MINIMAX_API_KEY` |
| MiniMax | `video.minimax-h3-max` | `MiniMax-H3-Max` | `poll` | `text` · `first_frame` · `last_frame` · `first_last_frame` · `reference` | `1` | `experimental` | `MINIMAX_API_KEY` |
| MiniMax | `video.minimax-h3-max-turbo` | `MiniMax-H3-Max-Turbo` | `poll` | `text` · `first_frame` · `last_frame` · `first_last_frame` · `reference` | `1` | `experimental` | `MINIMAX_API_KEY` |
| MiniMax | `video.minimax-h3-mg` | `MiniMax-H3-MG` | `poll` | `text` · `first_frame` · `last_frame` · `first_last_frame` · `reference` | `1` | `experimental` | `MINIMAX_API_KEY` |
| MiniMax | `video.minimax-h3-nc` | `MiniMax-H3-NC` | `poll` | `text` · `first_frame` · `last_frame` · `first_last_frame` · `reference` | `1` | `experimental` | `MINIMAX_API_KEY` |
| ElevenLabs | `audio.elevenlabs-v4` | `eleven_v4` | `sync` | 单一协议 | `3` | `stable` | `ELEVENLABS_API_KEY` |
| ElevenLabs | `audio.elevenlabs-v4-turbo` | `eleven_v4_turbo` | `sync` | 单一协议 | `1` | `experimental` | `ELEVENLABS_API_KEY` |
| Tripo3D | `model3d.tripo-p2` | `P2-20260801` | `poll` | `text` · `image` | `1` | `experimental` | `TRIPO_API_KEY` |
| Tripo3D | `model3d.tripo-v3-5` | `v3.5-20261108` | `poll` | `text` · `image` | `3` | `stable` | `TRIPO_API_KEY` |
| SunoAPI.org | `audio.suno-v6` | `V6` | `poll` | `simple` · `custom` | `3` | `stable` | `SUNO_API_KEY` |
| SunoAPI.org | `audio.suno-v6-1` | `V6_1` | `poll` | `simple` · `custom` | `1` | `experimental` | `SUNO_API_KEY` |
| SunoAPI.org | `audio.suno-v6-1-wild` | `V6_1_WILD` | `poll` | `simple` · `custom` | `1` | `experimental` | `SUNO_API_KEY` |
| SunoAPI.org | `audio.suno-v6-mini` | `V6_MINI` | `poll` | `simple` · `custom` | `1` | `experimental` | `SUNO_API_KEY` |
| SunoAPI.org | `audio.suno-v6-wild` | `V6_WILD` | `poll` | `simple` · `custom` | `1` | `experimental` | `SUNO_API_KEY` |

[2026-12-29 逐厂商依据、待核实项和迁移清单](./VENDOR_REFRESH_2026-12-29.md)。新变体的模拟回放见 `test/vendor-refresh.test.ts`。历史实测只覆盖记录中的参数和场景。

---

## 三、九大厂商持续跟进卡片

### 3.1 火山方舟（Volcengine Ark — Seedream / Seedance）

- **已收录能力与模式**
  - 图片同步（`sync`，`POST {{config.BASE_URL}}/images/generations`）：`image.seedream-5-pro`（`doubao-seedream-5-0-pro-260628`）、`image.seedream-5-flash`、`image.seedream-5-5`（`doubao-seedream-5-5-261028`）。
  - 视频异步（`poll`，`POST / GET / DELETE {{config.BASE_URL}}/contents/generations/tasks[/{{remoteId}}]`）：`video.seedance-2-5`（`doubao-seedance-2-5-260628`）、`video.seedance-2-5-flash`（`doubao-seedance-2-5-flash-261115`）以及 2.6 标准版、Flash。
  - 默认 `BASE_URL`：`https://ark.cn-beijing.volces.com/api/v3`；鉴权头：`Authorization: Bearer {{secret.ARK_API_KEY}}`。
- **官方文档基准入口**
  - 图片生成 API：`https://ark.volcengine.com/region:cn-beijing/docs/image-generation-api`
  - Seedream 5.0 pro 指南：`https://ark.volcengine.com/region:cn-beijing/docs/seedream-5-0-pro`
  - 视频创建任务 API：`https://ark.volcengine.com/region:cn-beijing/docs/create-video-generation-task-api`
  - 视频查询任务 API：`https://ark.volcengine.com/region:cn-beijing/docs/get-video-generation-task-api`
  - 视频取消/删除任务 API：`https://ark.volcengine.com/region:cn-beijing/docs/cancel-or-delete-video-generation-tasks-api`
  - [Seedance 2.5 和 2.6](https://docs.volcengine.com/docs/ark/seedance-2-5-and-2-6?lang=zh)
  - 方舟公共错误码：`https://ark.volcengine.com/region:cn-beijing/docs/error-codes`
- **复用文件与修改影响面**
  - `capabilities/_shared/ark.ts`：定义 `ARK_BASE_URL`、`ARK_ERRORS_DOC` 及 **`BASE_URL_PATTERN`**（注意：`BASE_URL_PATTERN` 被全仓 **全部 9 大厂商、43 个能力** 复用，改动会影响全仓所有能力）。
  - `_shared/seedance-2-5.ts` 覆盖 2.5、2.6 各自的标准版与 Flash，`_shared/seedream-5.ts` 覆盖 5.0 Pro 与 Flash。调整工厂时逐个核对受影响定义的版本和测试。
  - `capabilities/image.seedream-5-pro/capability.ts`：导出的 `IMAGES_PATH` 同时被 `image.seedream-5-5/capability.ts` 与 `src/index.ts` 引用。
  - `capabilities/_shared/media-output.ts`：`imageOutput`、`videoOutput`。
  - 单测：`test/seedream-pro.test.ts`、`test/seedream-5-5.test.ts`、`test/seedance.test.ts`（归档网关回归在 `test/seedream-gateway.test.ts`）。
- **特有协议与踩坑要点**
  - **Seedream 尺寸与透明图**。5.0 Pro、Flash 和 5.5 都接受 1K、1.5K、2K 或宽x高。5.5 的 4K UHD 请传 `3840x2160`。拆层用单图与档位或 auto。透明输出只用 PNG，5.0 要求一张带透明通道的图，5.5 支持文生或 1–10 张参考图。
  - **Seedream 代际字段隔离**：`sequential_image_generation*` 与 `stream` 仅 4.0 支持（5.0 pro / 5.5 传了报 400）；`layer_decomposition_options`（`max_images: 2–100`、`text_recognition`）仅 5.5 的 `layers` 场景支持，严禁放入 5.0 pro。官方 `watermark` 缺省 `true`，本仓统一设 `default: false`。
  - **Seedance 多模态 `content[]` 与 6 场景约束**：输入为 `content[]`（`text` / `image_url` / `video_url` / `audio_url` + `role`），提示词中用中文 `@图片1` / `@视频1` / `@音频1` 按顺序指代；`anyOf` 里的每个子对象 Schema **必须显式声明 `additionalProperties: false`**（SDK 自动严格化不会深入 `anyOf`）。
  - **Seedance 隐式异步约束前置**：`first_frame`、`first_last_frame`、`edit`、`extend` 只支持 `ratio: "adaptive"`，`edit` 还强制 `duration: -1`，本仓通过场景 `omit` + `fixed` 锁定。`edit` / `extend` 显式注入 `fixed: { omni_reference_task_type }`，将部分参数错误前置为提交期同步拒绝；但若提示词未写明编辑/延长意图，上游仍会异步报 `InvalidParameter.TaskTypeMismatch`。
  - **Seedance**。2.5 标准版为 480p、720p、1080p、4k，Flash 为 480p、720p。2.6 标准版为 720p、1080p、4k，Flash 为 480p、720p、1080p。标准版参考图、视频、音频上限为 30、10、10，Flash 为 10、5、5。
  - **真人合规、取消限制与超时对齐**：未授权真人人脸素材会被 `PrivacyInformation` 拦截；`DELETE` 取消仅对 `queued` 任务生效，`running` 任务不可取消且照常计费；`deadlineMs` 设为 48 小时对齐上游默认过期时间，避免本地提前判超时而上游继续出片扣费；产物链接 24 小时有效（视频限下载 100 次）。

---

### 3.2 OpenAI（GPT Image 2.6 系列）

- **已收录能力与模式**
  - 图片同步（`sync`，`POST {{config.BASE_URL}}/images/{{input._endpoint}}`）：
    - `image.gpt-image-2-6-sunburst`（`gpt-image-2.6-sunburst`，高精度旗舰）
    - `image.gpt-image-2-6-flare`（`gpt-image-2.6-flare`，高速度迭代）
  - 默认 `BASE_URL`：`https://api.openai.com/v1`；鉴权头：`Authorization: Bearer {{secret.OPENAI_API_KEY}}`。
- **官方文档基准入口**
  - Images API Reference：`https://platform.openai.com/docs/api-reference/images`
  - Image Generation Guide：`https://platform.openai.com/docs/guides/image-generation`
  - Error Codes：`https://platform.openai.com/docs/guides/error-codes`
- **复用文件与修改影响面**
  - `capabilities/_shared/openai-image.ts`：`openaiImage26()` 工厂同时生成 `sunburst` 与 `flare` 两个能力，改动工厂需同步递增版本并运行 `test/openai-image.test.ts`。
  - `capabilities/_shared/media-output.ts`：`imageOutput`。
- **特有协议与踩坑要点**
  - **JSON 图像接口**。生成与编辑分别走 `generations` 和 `edits`。1–16 张编辑图和可选蒙版逐项选用 `image_url` 或 `file_id`。标注编辑单独走 `markup`。GIF、SVG 按生成和编辑拆成四个场景，需相应权限。暂不接入 multipart 与流式响应。
  - **型号专属禁用参数**：GPT Image 2.6 固定返回 `data[].b64_json`，**不支持** `response_format`（传了报 `unknown_parameter`）与 `input_fidelity`（传了报 `invalid_input_fidelity_model`）。这两个字段故意不写入 `input` Schema，由 SDK 在本地直接拦截。
  - **自定义尺寸四重约束**：`size` 支持 `auto` 或 `宽x高`；总像素 `655360–8294400`、长短边比 `≤ 3:1` 由 SDK `pixelArea` 预检，此外宽和高必须均为 **16 的倍数**且**单边 ≤ 3840**（由上游校验）。
  - **透明背景格式互斥与配额区分**：`background: "transparent"` 时 `output_format` 不能为 `jpeg`（上游报 `invalid_transparent_background_output_format`）；错误目录需将 `HTTP 429 + insufficient_quota`（余额不足，`retryable: false`，`ask_user`）排在通用 `429` 限流之前。

---

### 3.3 Google Gemini（Gemini Image / Nano Banana）

- **已收录能力与模式**
  - 图片同步（`sync`，`POST {{config.BASE_URL}}/models/<model>:generateContent`），均为单一扁平协议：
    - `image.gemini-3-pro-image`（`gemini-3-pro-image`，`stable`）
    - `image.gemini-3-1-flash-image`（`gemini-3.1-flash-image`，`stable`）
    - `image.gemini-nano-banana-3`、`image.gemini-3-1-flash-lite-image`（实验）
    - `image.gemini-nano-banana-2-1`（`gemini-nano-banana-2.1`，当前未做计费实测，保持 `experimental`、无 `verified`）
  - 默认 `BASE_URL`：`https://generativelanguage.googleapis.com/v1beta`；鉴权头：`x-goog-api-key: {{secret.GEMINI_API_KEY}}`。
- **官方文档基准入口**
  - Image Generation：`https://ai.google.dev/gemini-api/docs/image-generation`
  - GenerateContent API：`https://ai.google.dev/api/generate-content`
  - Troubleshooting：`https://ai.google.dev/gemini-api/docs/troubleshooting`
- **复用文件与修改影响面**
  - `capabilities/_shared/gemini-image.ts`：`geminiImage()` 工厂同时驱动上述 5 个能力；注意工厂按 `v.verified` 自动决定 `status: "stable" | "experimental"` 及是否输出 `rules[].verified` 日期。
  - `capabilities/_shared/media-output.ts`：`geminiOutput`（校验 `candidates[]` 非空）。
  - 单测：`test/gemini-image.test.ts`。
- **特有协议与踩坑要点**
  - **`contents[].parts` 统一协议与纯 Base64 要求**：文生图与图生图/多图编辑走同一端点与参数结构，不拆 `scenarios`。参考图通过 `parts[].inlineData`（`{ mimeType, data }`）或 `parts[].fileData`（`{ mimeType, fileUri }`）传入；其中 **`inlineData.data` 必须是去掉 `data:image/...;base64,` 前缀的纯 Base64 字符串**，带前缀会导致上游返回 `HTTP 400 INVALID_ARGUMENT`。
  - **请求头鉴权与 `BASE_URL` 兼容代理**：密钥固定走 `x-goog-api-key` 请求头，绝不拼在 `?key=` URL query 中（避免泄露到代理或访问日志）。经兼容 Gemini `/v1beta` 协议的加速代理调用时，调用方只需覆盖 `config.BASE_URL`；但若走 Google Cloud Vertex AI（OAuth2 + 不同路径），必须另建独立通道能力。
  - **画幅和尺寸**。按各型号枚举生成选项。3.1 Flash Image 支持 512 至 4K，3 Pro 与 Nano Banana 2.1 为 1K 至 4K。Flash Lite Image 限 1K 和明确列出的 10 种比例。Nano Banana 3 提供 1K 至 8K、透明背景、蒙版、超分和分层 SVG。
  - **`HTTP 200` 安全软拦截**：触发 Google 安全策略时，上游可能返回 `HTTP 200`，但 `candidates[0].finishReason` 为 `SAFETY` 或 `IMAGE_SAFETY` 且 `parts` 中无 `inlineData` 图片数据，消费方需检查 `finishReason` 与图片分片。

---

### 3.4 阿里云百炼（DashScope — 通义千问图像 & 通义万相 2.7 / 3.0）

- **已收录能力与模式**
  - 图片同步（`sync`，`POST {{config.BASE_URL}}/services/aigc/multimodal-generation/generation`）：
    - `image.qwen-image-3`、`image.wan-2-7-image`（基础版）
    - `image.qwen-image-3-pro`（`qwen-image-3.0-pro`，单一扁平协议）
    - `image.wan-2-7-image-pro`（`wan2.7-image-pro`，单一扁平协议）
  - 视频异步（`poll`，`POST {{config.BASE_URL}}/services/aigc/video-generation/video-synthesis` + `GET {{config.BASE_URL}}/tasks/{{remoteId}}`）：
    - `video.wan-2-7-t2v`（`wan2.7-t2v`，单一扁平协议）
    - `video.wan-2-7-i2v`（`wan2.7-i2v`，含首帧、首尾帧、续写）
    - `video.wan-3-0-video`、`video.wan-3-0-video-prime`（统一视频接口）
  - 默认 `BASE_URL`：`https://dashscope.aliyuncs.com/api/v1`；鉴权头：`Authorization: Bearer {{secret.DASHSCOPE_API_KEY}}`。
- **官方文档基准入口**
  - 通义千问图像 API：`https://help.aliyun.com/zh/model-studio/qwen-image-api`
  - 通义万相 2.7 图像 API：`https://help.aliyun.com/zh/model-studio/wan2-7-image-api-reference`
  - 通义万相文生视频 API：`https://help.aliyun.com/zh/model-studio/text-to-video-api-reference`
  - 通义万相图生视频 API：`https://help.aliyun.com/zh/model-studio/image-to-video-api-reference`
  - 百炼错误码：`https://help.aliyun.com/zh/model-studio/error-code`
- **复用文件与修改影响面**
  - `capabilities/_shared/dashscope.ts`：集中维护 `DASHSCOPE_BASE_URL`、`DASHSCOPE_DOCS` 与 8 个能力共享的错误目录 `DASHSCOPE_COMMON_ERRORS`。
  - 跨能力常量导出：`image.qwen-image-3-pro/capability.ts` 导出 `DASHSCOPE_MULTIMODAL_PATH`（被 `image.wan-2-7-image-pro` 与 `src/index.ts` 引用）；`video.wan-2-7-t2v/capability.ts` 导出 `DASHSCOPE_VIDEO_PATH`（被 `video.wan-2-7-i2v` 与 `src/index.ts` 引用）。
  - `capabilities/_shared/media-output.ts`：`dashScopeImageOutput`、`videoOutput`。
  - 单测：`test/dashscope.test.ts`。
- **特有协议与踩坑要点**
  - **同步 `messages` 生图 vs 异步请求头生视频**：
    - 四个图像定义都用同步接口，尺寸用星号分隔。Qwen 3.0 系列最多 6 张输出，Wan 2.7 图像系列独立出图最多 4 张，只有 Pro 无参考图时可选 4K。
    - 四个视频模型必须携带请求头 **`"X-DashScope-Async": "enable"`** 发起异步任务，从 `$.output.task_id` 提取 `remoteId`，轮询 `$.output.task_status`（`PENDING / RUNNING` → `running`，`SUCCEEDED` → `succeeded`，`FAILED / CANCELED / UNKNOWN` → `failed`）。
  - **Wan 视频**。2.7 T2V、I2V 分开，首尾帧可带驱动音频，续写用 `first_clip`。3.0 和 Prime 均为统一模型，使用独立的 `text`、帧、参考和文档场景。首尾帧不能再混用驱动音频，文件与链接二选一。
  - **地域密钥隔离与链接时效**：北京地域（`dashscope.aliyuncs.com`）与新加坡国际站（`dashscope-intl.aliyuncs.com`）的 `DASHSCOPE_API_KEY` **互不通用**；产出的图片/视频 URL 有效期均为 24 小时；本仓 `watermark` 统一设 `default: false`。

---

### 3.5 可灵（Kling AI）

- **已收录能力与模式**
  - 3.0 Turbo、4.0、4.0 Flash、4.5 Preview 使用 `_shared/kling-video.ts`，按[新版鉴权](https://kling.ai/document-api/api/get-started/authentication)使用 `KLING_API_KEY`。模型名写入 URL，整数秒放入 settings，统一查询 `/tasks?task_ids=…`。
  - 以下旧协议仅适用于 `video.kling-v3`（`kling-v3`，`poll`，拆 `text` 与 `image` 两个场景）。
  - 默认 `BASE_URL`：`https://api-singapore.klingai.com`（北京节点可覆盖为 `https://api-beijing.klingai.com`）；鉴权头：`Authorization: Bearer {{secret.KLING_TOKEN}}`。
- **官方文档基准入口**
  - 产品总览与鉴权说明：`https://app.klingai.com/global/dev/document-api/quickStart/productIntroduction/overview`
  - 文生视频 API 参考：`https://app.klingai.com/global/dev/document-api/apiReference/model/textToVideo`
- **复用文件与修改影响面**
  - 复用 `capabilities/_shared/ark.ts` 的 `BASE_URL_PATTERN` 与 `capabilities/_shared/media-output.ts` 的 `klingOutput`（校验 `videos[].url`）。
  - 单测：`test/kling.test.ts`。
- **特有协议与踩坑要点**
  - **HS256 JWT 鉴权与长轮询过期风险**：旧版 V3 不直接传静态 Key，而是用控制台 `AccessKey`（作 `iss`）与 `SecretKey` 按 HS256 签发短期 JWT（通常 30 分钟过期）作为 `KLING_TOKEN`。由于视频任务 `deadlineMs` 达 30 分钟，调用方在 `async-exec` 中**应使用函数式 `SecretProvider` 动态签发 JWT**，防止轮询中途因 Token 过期报 `401`。
  - **提交与轮询路径均依赖场景 `_endpoint`**：`text` 固定 `_endpoint: "text2video"`，`image` 固定 `_endpoint: "image2video"`；不仅提交走 `POST /v1/videos/{{input._endpoint}}`，**轮询也必须带该子路径** `GET /v1/videos/{{input._endpoint}}/{{remoteId}}`。
  - **非典型字段名与字符串类型**：请求体模型字段叫 `model_name`（不是 `model`）；`duration` 是**字符串枚举** `"3"`–`"15"`（传数字会被拒绝）；`sound` 是字符串 `"on"` / `"off"`（不是布尔值）；`mode` 支持 `std / pro / master / 4k`。
  - **异步拉图失败行为**：`image` 场景若传入不可下载的图片 URL，提交阶段仍会返回成功并创建任务，随后在异步轮询阶段变为 `failed`（`task_status_msg` 含 `tried to get the contents of the file`，实测 `final_unit_deduction` 为 0 不扣费）。

---

### 3.6 MiniMax（海螺 3 / MiniMax H3）

- **已收录能力与模式**
  - `_shared/minimax-h3.ts` 维护 7 个 H3 变体，涵盖文生、首帧、尾帧、首尾帧及多模态参考。
  - 默认 `BASE_URL`：`https://api.minimax.io`（国内站可覆盖为 `https://api.minimaxi.com`）；鉴权头：`Authorization: Bearer {{secret.MINIMAX_API_KEY}}`。
- **官方文档基准入口**
  - Video Generation v2 API：`https://platform.minimax.io/docs/api-reference/video-generation-v2-create`
- **复用文件与修改影响面**
  - 复用 `capabilities/_shared/ark.ts` 的 `BASE_URL_PATTERN` 与 `capabilities/_shared/media-output.ts` 的 `videoOutput`。
  - 单测：`test/minimax.test.ts`。
- **特有协议与踩坑要点**
  - **必须使用新版 v2 端点（切勿回退 v1）**：H3 走 `POST {{config.BASE_URL}}/v2/video_generation` 与 `GET {{config.BASE_URL}}/v2/query/video_generation/{{remoteId}}`。相比旧版 Hailuo v1，v2 采用标准 HTTP 4xx 状态码报错，且轮询成功直接在 `$.task.content.url` 返回 MP4 链接与 `$.task.usage`（无需再调 `files/retrieve` 二次换取下载地址）。
  - **多模态 `content[]` 与英文指代标签**：与方舟类似采用 `content[]` 数组，但提示词内指代参考素材使用的是英文 **`@Image1` / `@Video1` / `@Audio1`**；各 `anyOf` 元素同样必须显式设置 `additionalProperties: false`。
  - **H3 规格**。普通版、Highspeed、Lite、MG、NC 为 4–15 秒，Max 与 Max-Turbo 为 5–15 秒。按变体查分辨率枚举。帧模式固定 adaptive，Lite 与 NC 的参考模式用具体画幅。参考图、视频、音频分别最多 9、3、3，合计不超过 12 个。
  - **双站点隔离与异步媒体校验**：国际站（`api.minimax.io`）与国内站（`api.minimaxi.com`）密钥不互通；不可访问的媒体 URL 在提交时会被受理，异步轮询时失败（`task.error.code=2013`）。

---

### 3.7 ElevenLabs（TTS V4）

- **已收录能力与模式**
  - `audio.elevenlabs-v4-turbo` 与 `audio.elevenlabs-v4`（最多 100000 字符，`sync`，单一扁平协议）。
  - 默认 `BASE_URL`：`https://api.elevenlabs.io`；鉴权头：`xi-api-key: {{secret.ELEVENLABS_API_KEY}}`。
- **官方文档基准入口**
  - Convert Text to Speech with Timestamps：`https://elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps`
- **复用文件与修改影响面**
  - 复用 `capabilities/_shared/ark.ts` 的 `BASE_URL_PATTERN` 与 `capabilities/_shared/media-output.ts` 的 `speechOutput`（校验 `audio_base64`）。
  - 单测：`test/elevenlabs.test.ts`。
- **特有协议与踩坑要点**
  - **选用 `/with-timestamps` JSON 端点**：普通 `/v1/text-to-speech/{voice_id}` 直接返回二进制音频流，不适配 `async-exec` 的 JSON `http` driver；而 `POST /v1/text-to-speech/{{input.voice_id}}/with-timestamps` 同步返回标准 JSON（`audio_base64` + `alignment` / `normalized_alignment` 逐字符时间戳），兼顾音频交付与字幕/口型对齐。
  - **路径安全、Query 参数与专属鉴权头**：鉴权使用 `xi-api-key` 请求头；`voice_id` 直接拼入 URL 路径，Schema 必须保留 `pattern: "^[A-Za-z0-9_-]+$"` 防止路径穿越或注入；`output_format` 位于 **URL query**（`execution.submit.query`）而非请求体（高码率如 `mp3_44100_192`、`pcm_44100` 受用户订阅档位限制）；请求体模型字段名为 `model_id`。
  - **模型代际差异与免费元数据端点**：`eleven_v4` 不支持 `voice_settings.style` 与 `use_speaker_boost`；日常巡检可先调免费的 `GET /v1/models` 与 `GET /v1/voices` 核实模型能力开关，不消耗字符配额；参数校验失败返回 `HTTP 422`。

---

### 3.8 Tripo3D（OpenAPI v3）

- **已收录能力与模式**
  - `model3d.tripo-p2` 与 `model3d.tripo-v3-5`（`poll`，拆 `text` 与 `image` 两个场景）。
  - 默认 `BASE_URL`：`https://openapi.tripo3d.com/v3`（国际站可覆盖为 `https://openapi.tripo3d.ai/v3`）；鉴权头：`Authorization: Bearer {{secret.TRIPO_API_KEY}}`。
- **官方文档基准入口**
  - Tripo3D OpenAPI v3 文档中心：`https://developers.tripo3d.com`
- **复用文件与修改影响面**
  - 复用 `capabilities/_shared/ark.ts` 的 `BASE_URL_PATTERN` 与 `capabilities/_shared/media-output.ts` 的 `modelOutput`（校验 `model_url`）。
  - 单测：`test/tripo.test.ts`。
- **特有协议与踩坑要点**
  - **直连 OpenAPI v3（v2 已退役）**：通过场景 `fixed: { _endpoint: "text-to-model" | "image-to-model" }` 提交 `POST {{config.BASE_URL}}/generation/{{input._endpoint}}`，统一轮询 `GET {{config.BASE_URL}}/tasks/{{remoteId}}`。
  - **实时进度提取与 5 分钟短时效下载链接**：`completion.progress` 映射 `$.data.progress`（0–100）；状态 `queued / running` → `running`、`success` → `succeeded`、`failed / cancelled / banned / expired` → `failed`。**极易踩坑**：产出的 `model_url` 签名链接通常**仅约 5 分钟有效**（任务记录保留 7 天），下游拿到终态后必须立即下载或转存。
  - **图片来源**。图生模型的 `file.url` 接收 URL、上传令牌或有效图像任务 ID，映射到 v3 字符串 `input`。旧表单需要将 `file.file_token` 的值移到 `file.url`。中国站和国际站的密钥不混用。

---

### 3.9 Suno（经 SunoAPI.org）

- **已收录能力与模式**
  - 第三方服务商 SunoAPI.org 的五个 V6 变体（`poll`，拆 `simple` 灵感模式与 `custom` 自定义词曲模式）。
  - 默认 `BASE_URL`：`https://api.sunoapi.org/api/v1`；鉴权头：`Authorization: Bearer {{secret.SUNO_API_KEY}}`。
- **官方文档基准入口**
  - Generate Music API：`https://docs.sunoapi.org/suno-api/generate-music`
- **复用文件与修改影响面**
  - 复用 `capabilities/_shared/ark.ts` 的 `BASE_URL_PATTERN` 与 `capabilities/_shared/media-output.ts` 的 `musicOutput`（校验 `tracks[]` 非空）。
  - 单测：`test/suno.test.ts`。
- **特有协议与踩坑要点**
  - **模式**。新型号 `simple` 要求风格、歌词或媒体至少一项，提示词上限 3000。旧 V6 保留历史纯提示词输入。自定义模式要求风格，标题可选且不超过 80 字符，歌词最多 5000 字符。
  - **回调和提交**。本包根据历史验证保留 `callBackUrl` 必填，使用调用方控制的地址。HTTP 200 但缺失任务 ID 时保留 `unknown`，先核对任务与费用。
  - **多阶段生成状态与嵌套结果数组**：轮询 `$.data.status` 会依次经历 `PENDING` → `TEXT_SUCCESS` → `FIRST_SUCCESS` → `SUCCESS`，前三个中间状态**必须全部映射为 `"running"`**，直至 `SUCCESS` 才提取 `$.data.response.sunoData` 为 `result.tracks`（单次通常产出 2 首完整音轨）。

---

## 四、AI 持续巡检与更新已有能力的标准 SOP

### Step 1：对比官方最新文档，判断演进方式

巡检厂商文档时逐项核查：**模型版本号 / 日期后缀、新增或废弃参数、枚举范围（分辨率 / 画幅比例 / 时长 / 输出格式）、参考素材数量上限、响应字段结构与错误码**，按以下标准决策：

| 上游变化类型 | 正确处理方式 | 说明与依据 |
|---|---|---|
| 同一模型版本的参数补充、枚举扩充/收紧、默认值调整、错误目录完善 | **在原能力目录修改，递增顶层 `version`**（如 `"2"` → `"3"`） | 在途任务使用提交时的快照，升 `version` 不影响在途任务；注意若收紧了规则（使旧合法输入变非法），在 0.x 阶段包发版需升 minor 并记入 `CHANGELOG.md` |
| 发布新一代模型或新版本变体（如 `seedream-5-pro` → `seedream-5-5`，或新增 `lite` / `flash` 变体且限制不同） | **新建独立能力 ID**（见 [新增能力 SOP](./ADDING_CAPABILITY_AND_DOWNSTREAM_SYNC.md)） | 不同模型/变体的并发配额、耗时、能力上限与验证状态各自独立，严禁塞进同一能力的 `scenarios` |
| 仅同一模型的日期快照别名替换且协议、限制、价格完全一致 | 评估是否更新固定模型名（升 `version`）或做成 `enum` | 若行为或限制有任何差异，仍按新能力 ID 拆分 |
| 上游正式下线某旧模型 | 将该能力设为 `status: "deprecated"`，在 `description` 写明替代能力 ID | **不要直接物理删除**仍可能被下游引用的能力；彻底退役归档至 `archive/` 时按 `archive/README.md` 规范执行 |

### Step 2：修改 `capability.ts`（或 `_shared/*.ts`）并补齐规则证据

1. **递增 `version`**：只要定义输出（`capability.json`）发生任何变化，**必须递增顶层 `version`**（同 ID 同 `version` 但内容不同会被执行器拒绝注册）。若修改了 `capabilities/_shared/*.ts` 工厂，**该工厂生成的全部变体能力都必须递增 `version`**。
2. **严守 Schema 边界**：只添加上游文档明确支持或实测确认的参数；上游拒绝或静默忽略的字段不要写入 `input`（交由默认 `additionalProperties: false` 在本地拦截）。
3. **规范标注 `rules`**：
   - `enforcedBy: "sdk"`：已由 JSON Schema、`scenarios`（`required / omit / fixed`）或 `checks`（`pixelArea / count`）在本地提交前拦截的约束，必须附带对应 `test/*.test.ts` 与官方文档链接作为 `evidence`。注意：**未放进 `input` Schema 的被拒字段不要写进 `rules[].fields`**，只在 `text` 中说明。
   - `enforcedBy: "upstream"`（或 `"gateway"`）：只有上游服务端才能判断的约束（如图片是否含透明通道、是否含真人、视频素材实际秒数），附上官方文档链接或脱敏错误固件路径作为 `evidence`。
   - `enforcedBy: "none"`：纯提示性说明（如计费折算方式、短期 JWT 续期建议）。
4. **维护 `errors` 与防双扣 `policy`**：计费能力一律保持 `policy.idempotent: false`；`errors` 按“具体错误码在前、通用状态码在后”排列（第一个命中生效），末尾保留 `[500, 502, 503, 504]` 的 `outcome-unknown` 提示，引导去厂商控制台核对后调用 `resolve()` 结单。

### Step 3：零成本本地构建、预演与模拟单测

修改完成后，在不联网、不读取真实密钥的前提下依次执行：

```bash
# 1. 从 capability.ts 重新生成 capability.json 与 CAPABILITY.md（严禁手改生成物）
npm run capabilities:build

# 2. 校验全部定义：元 Schema、模板引用、场景合并、example 合法性及 evidence 本地文件路径
npm run validate

# 3. 预演每个受影响场景实际会发出的 HTTP 请求（核对 URL、Headers、Query、Body 与缺省值）
npm run cap -- dry-run capabilities/<id> --scenario <场景名>
# 无场景的扁平能力需通过 --input 显式传入示例
npm run cap -- dry-run capabilities/image.gemini-nano-banana-3 --input '{"contents":[{"parts":[{"text":"一朵白茶花"}]}]}'

# 4. 查看暴露给 Agent / Router 的扁平化说明卡
npm run cap -- describe capabilities/<id> --scenario <场景名>
```

随后在 `test/<vendor>.test.ts` 中使用本地 `fakeFetch` 补充或更新单测（特别是新增 `enforcedBy: "sdk"` 约束的越界拦截断言：确认返回 `status === "failed"`、`error.code === "VALIDATION"` 且 `calls.length === 0`），并跑通全套门禁：

```bash
npm run typecheck && npm run capabilities:check && npm run validate && npm test
```

### Step 4：真实计费验证红线与固件脱敏规范

> **红线警告**：任何 `scripts/live-*.ts` 或手写线上探测脚本在发起可能产生费用的网络请求前，**必须先向用户请示并获得明确授权**（汇报目标能力 ID、场景、计划调用次数、最小成本参数及预估花费）。

1. **优先零成本核验**：
   - 先查官方文档与免费元数据接口（如 ElevenLabs `GET /v1/models`）。
   - 如需验证上游参数校验边界，也须在用户知情下优先采用不计费探测（例如对提交期同步校验的接口传入不可达媒体 URL `https://invalid.invalid/probe.png` 作护栏；注意可灵、MiniMax 等接口在提交期会先受理再异步失败，需结合厂商实测行为判断）。
2. **未获授权或未实测时的状态铁律**：
   - 若用户暂不授权真实计费调用或当前缺少对应厂商密钥，能力**必须保持 `status: "experimental"`**，**严禁编写顶层 `verified` 字段或伪造 `rules[].verified` 日期**（参照 `image.gemini-nano-banana-2-1`）。
3. **密钥与固件脱敏规范**：
   - 密钥只通过环境变量传入运行期 `SecretProvider`（如 `ARK_API_KEY=...`），**绝不写进任何代码、测试、固件、日志或 Git 提交**。
   - 真实调用响应存入 `capabilities/<id>/fixtures/*.json` 前，必须彻底脱敏：
     - 带签名的临时下载链接（含 `X-Tos-Signature=`、`X-Amz-Signature=`、`OSSAccessKeyId=`、`Expires=` 等）统一替换为 `https://cdn.example.com/<文件名>`；
     - API Key、Bearer Token、Cookie 彻底移除或替换为 `<redacted>`；
     - 账号 ID、组织 ID、邮箱、手机号替换为 `<redacted>` 或明显虚构值；
     - 请求 ID / Trace ID 替换为 `req-000` 等占位值；超长内联 Base64 截断为极短占位合法串。
   - 落盘后执行扫描确认无残留：
     ```bash
     rg -n "Signature=|OSSAccessKeyId=|Bearer [A-Za-z0-9]|sk-[A-Za-z0-9]{16,}|tsk_[A-Za-z0-9]+|@[a-z0-9-]+\.(com|cn)" capabilities/<id>
     ```
   - 确认脱敏无误后，将 `status` 更新为 `"stable"`，填写 `verified.date`、`verified.evidence` 及 `verified.notes`（**`notes` 中必须同时如实写明“哪些场景/参数本次未实测”**），再执行一次 `npm run capabilities:build`。

### Step 5：双通道发布机制（GitHub `dist` 快速通道 + npm 正式版）

- **文档同步检查**：若能力列表、场景说明或验证状态发生变化，在更新 `README.md` 与 `capabilities/README.md` 时，**必须同步更新英文版 `README.en.md`**，并在发版时写入 `CHANGELOG.md`。提交使用 GitHub `noreply` 邮箱。
- **通道 1：GitHub `dist` 快速通道（推送 `main` 自动触发）**
  - 代码合入并推送到 `main` 分支后，GitHub Actions（`.github/workflows/dist.yml`）会自动在 Node 22 环境中执行 `npm ci` 与 `npm run prepublishOnly`（含 `typecheck`、`capabilities:check`、`validate`、`test`、`build`）。
  - 检查全部通过后，工作流按 `npm pack` 清单提取产物、移除 `scripts` 与 `devDependencies`、在产物 `package.json` 写入 `gitHead: <GITHUB_SHA>`，并快进推送到远端 [`dist`](https://github.com/xindong/aigc-capabilities/tree/dist) 分支（若检查失败或 `main` 已有更新提交，则保留上次成功构建）。
  - 下游快速通道消费方可通过 `@miragari/aigc-capabilities@github:xindong/aigc-capabilities#dist` 立即拉取最新预编译构建。
- **通道 2：npm 正式版发布（按 SemVer 经用户 2FA 确认）**
  - 版本号遵循 SemVer：新增能力升次版本（`minor`）；在 `0.x` 阶段收紧已有能力规则（可能导致以往合法入参校验失败）同样升次版本（`minor`）；纯修复或放宽出参校验升修订号（`patch`）。
  - **发布前必须征得用户同意**：确认 `main` 已推送且 `prepublishOnly` 全绿后，由用户在终端/浏览器配合完成 npm 账号两步验证（2FA）执行正式发布（也可使用外层聚合目录的 `./scripts/release.sh cap <patch|minor>`）。
