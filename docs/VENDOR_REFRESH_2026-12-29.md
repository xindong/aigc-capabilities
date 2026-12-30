# 2026-12-29 官方能力巡检与迁移记录

本次更新将注册清单从 18 项扩展到 43 项。9 家服务商不变，新增 25 项，原 18 个 ID、绑定型号和具名入口全部保留。17 个原定义递增版本，可灵 V3 沿用原定义。新增定义统一为 `experimental` v1，未写入实测日期或新增真实固件。原 17 项 `stable` 的验证记录只适用于当时的请求。Nano Banana 2.1 仍为实验状态。

核对以各服务商公开的 API、型号页、版本说明和价格表为准。未访问付费端点，未验证当前账号的开通状态、地域、配额或实际出图质量。文中“新增”指本包首次收录，可能早于本轮发布。完整 ID、版本、场景、鉴权变量见[维护手册第二节](MAINTAINING_VENDORS.md)，逐字段示例和规则见[能力目录](../capabilities/README.md)。

## 1. 火山方舟 · 新增 3 项

- [模型清单](https://docs.volcengine.com/docs/ark/model-list?lang=zh)、[生图 API](https://docs.volcengine.com/docs/ark/image-generation-api?lang=zh)、[图片生成教程](https://docs.volcengine.com/docs/ark/image-generation-tutorial?lang=zh)。新增 `doubao-seedream-5-0-flash-260915`，与 `doubao-seedream-5-0-pro-260628` 同为 1K、1.5K、2K 或 921600–4624220 像素，最多 10 张普通参考图。快速优化仅 Pro，Flash 用 standard。两者透明输出要求单张带透明通道的图，拆层最多一张底图加 16 个图层。
- `doubao-seedream-5-5-261028` 仍为该系列旗舰。UHD 请求将 `size: "4K"` 迁移为 `size: "3840x2160"`，像素上限 8294400。拆层用档位或 auto，支持 2–100 张与文字识别设置。RGBA 可纯文本或 1–10 张参考图，输出 PNG。旧表单需区分两代透明图的必填项。
- [Seedance 指南](https://docs.volcengine.com/docs/ark/seedance-2-5-and-2-6?lang=zh)、[创建任务](https://docs.volcengine.com/docs/ark/create-video-generation-task-api?lang=zh)、[查询任务](https://docs.volcengine.com/docs/ark/get-video-generation-task-api?lang=zh)、[计价表](https://docs.volcengine.com/docs/ark/model-pricing?lang=zh)。新增 `doubao-seedance-2-6-261215` 和 `doubao-seedance-2-6-flash-261215`。Flash 的完整 ID 已同时出现在当前模型资料和计价表，按新版资料收录，账户能否提交待实测。
- 2.6 标准版为 720p、1080p、4k，Flash 为 480p、720p、1080p。2.5 标准版另有 480p，2.5 Flash 最高 720p。标准版和 Flash 的图片、视频、音频参考上限分别是 30/10/10 和 10/5/5。六个场景保留，时长 4–30 秒或 -1，编辑锁定 -1，帧模式、编辑及延长锁定 adaptive。未将 2.5 标准版的 Draft 选项推广到 2.6。

## 2. OpenAI · 更新 2 项

[发布说明](https://openai.com/index/introducing-images-2-6/)、[图像指南](https://developers.openai.com/api/docs/guides/image-generation/)、[生成](https://developers.openai.com/api/reference/resources/images/methods/generate/)和[编辑](https://developers.openai.com/api/reference/resources/images/methods/edit/)均以 `gpt-image-2.6-sunburst`、`gpt-image-2.6-flare` 为本轮依据。未确认更高版本的公开模型 ID。

两个 ID 均补入 xhigh、max 质量与独立 complexity、最长 128 字符的 safety_identifier。编辑图片与蒙版各自选用 image_url 或 file_id。标注编辑使用透明 PNG，和蒙版互斥。GIF 生成及编辑允许 2–16 帧、20–2000 毫秒，SVG 生成及编辑固定一份。新格式需要项目权限，GIF 总像素预算交给上游核验。未实现 multipart 上传、流式部分图。原实测不能证明新格式可用。

## 3. Google Gemini · 新增 2 项

[变更日志](https://ai.google.dev/gemini-api/docs/changelog)、[Nano Banana 3](https://ai.google.dev/gemini-api/docs/models/gemini-nano-banana-3)、[Flash Lite Image](https://ai.google.dev/gemini-api/docs/models/gemini-3.1-flash-lite-image)、[图像指南](https://ai.google.dev/gemini-api/docs/image-generation)、[generateContent](https://ai.google.dev/api/generate-content)。

- `gemini-nano-banana-3` 用 1K、2K、4K、8K 与 14 种画幅。8K 依据型号页。支持透明背景、底图与硬蒙版角色、推理强度、直接超分和分层 SVG。普通 PNG 拆层通过提示词描述。最多 14 张普通参考图、蒙版尺寸与超分组合由上游检查。
- `gemini-3.1-flash-lite-image` 仅 1K。型号页的画幅总数与枚举不一致，本包只开放列明的 10 种，其余待核实。
- 原 `gemini-3-pro-image`、`gemini-3.1-flash-image`、`gemini-nano-banana-2.1` 保留。内联图片移除 data URI 前缀，编码内容由上游检查。历史兼容端点的扩展画幅记录不能证明每个 Google 账号都能使用。

## 4. 阿里云百炼 · 新增 4 项

- [模型动态](https://help.aliyun.com/zh/model-studio/newly-released-models)、[Qwen Image](https://help.aliyun.com/zh/model-studio/qwen-image-generation-and-editing-api-reference)。新增 `qwen-image-3.0`，同步更新 `qwen-image-3.0-pro`。一段文字，最多 3 张图，1–6 张输出。补入 URL 或 Base64、direct/agent 改写和思考开关。引用顺序与改写组合仍由上游判定。
- [万相图像](https://help.aliyun.com/zh/model-studio/wan-image-generation-and-editing-api-reference)。新增 `wan2.7-image`，更新 `wan2.7-image-pro`。普通模式最多 9 张参考图、1–4 张输出，支持 3–10 色调色板。仅 Pro 非组图纯文生图开放 4K，编辑最高 2K。暂未拆出组图模式，未确认 Wan 3.0 图像型号。
- [2.7 文生视频](https://help.aliyun.com/zh/model-studio/text-to-video-api-reference)、[2.7 图生视频](https://help.aliyun.com/zh/model-studio/image-to-video-general-api-reference)。保留 `wan2.7-t2v`、`wan2.7-i2v`，镜头结构写入提示词。I2V 续写用 first_clip 和可选 last_frame，总时长含输入片段。
- [3.0 视频 API](https://help.aliyun.com/zh/model-studio/wan3-video-generation-api-reference)。新增 `wan3.0-video` 和 `wan3.0-video-prime`，未虚构分立 T2V / I2V 型号。五个场景支持 480P、720P、1080P，2–30 秒或 -1。帧模式不接受驱动音频。参考上限 10 图、5 视频、5 音频，视频和音频各累计最多 15 秒，视频输入加输出最多 30 秒。文档场景文件和网页二选一并开启改写。Prime 可能降级，核对 usage.served_model。地域和工作空间需与密钥匹配。

## 5. 可灵 · 新增 4 项

[更新日志](https://kling.ai/document-api/updates/api)、[鉴权](https://kling.ai/document-api/api/get-started/authentication)、[任务查询](https://kling.ai/document-api/api/video/4-5-preview/image-to-video/query-image-to-video-single)。旧 `kling-v3` 继续用 KLING_TOKEN 和 JWT。新接口用 KLING_API_KEY，模型在 URL，settings.duration 为整数，按 task_ids 查询数组。旧 JWT 表单的字符串时长和 URL 不可直接沿用。

- [kling-3.0-turbo](https://kling.ai/document-api/api/video/3-0-turbo/text-to-video) 支持 3–15 秒，720p、1080p。
- [kling-4.0](https://kling.ai/document-api/api/video/4-0) 支持 3–30 秒，720p、1080p、4k，图生走 omni-video 的首帧及可选尾帧。HDR 需 1080p 或 4k。全量 Omni 功能未纳入。
- [kling-4.0-flash](https://kling.ai/document-api/api/video/4-0-flash/image-to-video) 支持 3–20 秒、720p，图生使用单首帧。
- [kling-4.5-preview 文生](https://kling.ai/document-api/api/video/4-5-preview/text-to-video)与[图生](https://kling.ai/document-api/api/video/4-5-preview/image-to-video)支持 3–45 秒，480p 草稿、1080p，多图场景最多 9 张。预览权限待核实，未实现草稿转成片链路。

## 6. MiniMax · 新增 6 项

[模型发布说明](https://platform.minimax.io/docs/release-notes/models)、[视频 v2 创建接口](https://platform.minimax.io/docs/api-reference/video-generation-v2-create)。保留 MiniMax-H3 的 480P、768P、2K。系列补单尾帧与 generate_audio，参考最多 9 图、3 视频、3 音频，合计最多 12 个。

- `MiniMax-H3-Highspeed`、`MiniMax-H3-Lite`、`MiniMax-H3-NC` 支持 480P、768P，`MiniMax-H3-MG` 支持 768P、2K，均为 4–15 秒。Lite、NC 的参考场景使用具体画幅。
- `MiniMax-H3-Max`、`MiniMax-H3-Max-Turbo` 支持 480P、768P、1080P，5–15 秒。MG、NC 由合作方提供算力，调用仍走同一 MiniMax v2 API。未独立注册合作方。

## 7. ElevenLabs · 新增 1 项

[版本说明](https://elevenlabs.io/docs/changelog/2026/11/23)、[模型表](https://elevenlabs.io/docs/overview/models)、[时间戳合成](https://elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps)。新增 `eleven_v4_turbo`，与 `eleven_v4` 共用 JSON 时间戳接口，文本上限 100000 字符，可指定文字规范化。长文本建议分段。音色控制与输出编码受模型和订阅限制，旧表单中的 style、use_speaker_boost 不保证生效，Turbo 未开放这两个字段。

## 8. Tripo3D · 新增 1 项

[版本表](https://developers.tripo3d.com/en/docs/models-and-versions)、[变更日志](https://developers.tripo3d.com/en/docs/changelog)、[H 文生](https://developers.tripo3d.com/en/docs/generation-text-to-model/standard)、[H 图生](https://developers.tripo3d.com/en/docs/generation-image-to-model/standard)、[P 文生](https://developers.tripo3d.com/en/docs/generation-text-to-model/p)、[P 图生](https://developers.tripo3d.com/en/docs/generation-image-to-model/p)。

保留 `v3.5-20261108`，普通几何最多 200 万面，detailed 最多 500 万，支持 upscale。新增 `P2-20260801`，三角面 48–50000，四边面 48–25000。两者均可选贴图版本 `S-v1.0-20261209`，仅搭配 standard。面数与质量组合由上游判定。新增纹理去光照、真实尺寸、UV、朝向选项。贴图对齐和图片修复只在图生场景提供。

图生保留 `file.url`，值可以是 URL、上传令牌或图像任务 ID，发给 v3 的字段为字符串 `input`。原 `{file: {file_token: token}}` 需迁移为 `{file: {url: token}}`，旧结构会在本地被拒绝。保留能力 ID 不代表旧表单的每个字段都可原样重放。

## 9. SunoAPI.org · 新增 4 项

该服务是仓库已有的第三方提供商。依据其[生成接口](https://docs.sunoapi.org/suno-api/generate-music)和[任务查询](https://docs.sunoapi.org/suno-api/get-music-generation-details)，不据此推断 Suno 自营平台有同名公开接口。

保留 `V6`，增加 `V6_1`、`V6_1_WILD`、`V6_MINI`、`V6_WILD`。新型号 simple 至少提供一种附件，支持风格、歌词、图片、视频和音频，提示词最长 3000。仅原生支持 MIDI 的三个型号开放该字段，避免自动换模。合计 10 个附件由服务端校验。custom 采用要求 style 的子集，标题可选且最长 80，歌词最长 5000，时长 10–360 秒，variety 为 0–4。历史 V6 纯提示词成功记录与当前附件要求有差异，保留旧入口，建议新请求带附件。沿用必填回调地址，实际接入应使用自己控制的地址。未验证纯轮询免回调或额外计费模式。

## 离线证据与下游同步清单

- [包入口测试](../test/package.test.ts)核对 18 个历史具名能力及常量、工厂、全部定义与生成 JSON 一致性、可移植性和无注册警告。[变体回归](../test/vendor-refresh.test.ts)使用模拟响应验证新型号、场景、鉴权、参数边界、轮询与结果映射。提交 502 时单次请求进入 unknown，禁止盲目重发。所有新增项均待授权实测。
- 本轮 43 项在用定义和 1 项只读归档通过契约检查。132 组示例完成 dry-run 与 describe。扁平定义需将 capability.json 内的 x-example 显式作为 --input 传入。GitHub 快速通道以构建提交和 gitHead 区分版本。因新增能力和收紧旧输入，建议后续按 0.x 次版本发布。
- **下游同步步骤**。合入主线并生成 dist 后，先核对目标源码提交与构建包 gitHead，再更新消费端。完整步骤见[分发指南](ADDING_CAPABILITY_AND_DOWNSTREAM_SYNC.md)。
  1. sky-canvas 通过 pnpm aigc:update 更新 GitHub #dist 锁定，检查模型筛选、分辨率、编辑与多素材路由。
  2. dsh-sky-canvas 更新正式次版本或锁定的 #dist，核对参数面板、结果提取和旧流程重放。
  3. cindy-mivo-plugin 直接依赖 GitHub #dist，锁文件固定构建提交。保留 local-capabilities/byok/index.ts，从包根选取定义。forms/byok/ 始终由插件独立手写，更新已有表单需升 revision，不抽 aigc-forms。重点回归 Seedream 尺寸、Tripo 令牌迁移、可灵新旧鉴权、音频附件和超限零请求。
