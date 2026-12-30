# capabilities/

一个能力一个目录。字段含义、场景、规则与错误目录的写法见 SDK 的 [能力定义规范](https://github.com/maoxinxin-xd/async-exec/blob/main/docs/SCHEMA.md)。

共 9 家服务商、43 项能力。[本轮 API 依据、参数差异和迁移清单](https://github.com/xindong/aigc-capabilities/blob/main/docs/VENDOR_REFRESH_2026-12-29.md) 覆盖 25 个新增型号及旧版变更。已有实测仅覆盖各定义历史记录列明的场景。SunoAPI.org 为第三方服务商。

从 `@miragari/aigc-capabilities` 包根按名称导入单个能力，也可导入 `capabilities` 获取全部定义。

| 目录 | 包根具名导出 | 接口与模型 | 状态 |
|---|---|---|---|
| [`image.seedream-5-5/`](image.seedream-5-5/) | `seedream55` | 火山方舟 `doubao-seedream-5-5-261028` | ✅ 已有实测（`stable` v3） |
| [`image.seedream-5-flash/`](image.seedream-5-flash/) | `seedream5Flash` | 火山方舟 `doubao-seedream-5-0-flash-260915` | 🧪 未实测（`experimental` v1） |
| [`image.seedream-5-pro/`](image.seedream-5-pro/) | `seedream5Pro` | 火山方舟 `doubao-seedream-5-0-pro-260628` | ✅ 已有实测（`stable` v4） |
| [`video.seedance-2-5/`](video.seedance-2-5/) | `seedance25Standard` | 火山方舟 `doubao-seedance-2-5-260628` | ✅ 已有实测（`stable` v4） |
| [`video.seedance-2-5-flash/`](video.seedance-2-5-flash/) | `seedance25Flash` | 火山方舟 `doubao-seedance-2-5-flash-261115` | ✅ 已有实测（`stable` v4） |
| [`video.seedance-2-6/`](video.seedance-2-6/) | `seedance26Standard` | 火山方舟 `doubao-seedance-2-6-261215` | 🧪 未实测（`experimental` v1） |
| [`video.seedance-2-6-flash/`](video.seedance-2-6-flash/) | `seedance26Flash` | 火山方舟 `doubao-seedance-2-6-flash-261215` | 🧪 未实测（`experimental` v1） |
| [`image.gpt-image-2-6-flare/`](image.gpt-image-2-6-flare/) | `gptImage26Flare` | OpenAI `gpt-image-2.6-flare` | ✅ 已有实测（`stable` v4） |
| [`image.gpt-image-2-6-sunburst/`](image.gpt-image-2-6-sunburst/) | `gptImage26Sunburst` | OpenAI `gpt-image-2.6-sunburst` | ✅ 已有实测（`stable` v4） |
| [`image.gemini-3-1-flash-image/`](image.gemini-3-1-flash-image/) | `gemini31FlashImage` | Google `gemini-3.1-flash-image` | ✅ 已有实测（`stable` v3） |
| [`image.gemini-3-1-flash-lite-image/`](image.gemini-3-1-flash-lite-image/) | `gemini31FlashLiteImage` | Google `gemini-3.1-flash-lite-image` | 🧪 未实测（`experimental` v1） |
| [`image.gemini-3-pro-image/`](image.gemini-3-pro-image/) | `gemini3ProImage` | Google `gemini-3-pro-image` | ✅ 已有实测（`stable` v3） |
| [`image.gemini-nano-banana-2-1/`](image.gemini-nano-banana-2-1/) | `geminiNanoBanana21` | Google `gemini-nano-banana-2.1` | 🧪 未实测（`experimental` v3） |
| [`image.gemini-nano-banana-3/`](image.gemini-nano-banana-3/) | `geminiNanoBanana3` | Google `gemini-nano-banana-3` | 🧪 未实测（`experimental` v1） |
| [`image.qwen-image-3/`](image.qwen-image-3/) | `qwenImage3` | DashScope `qwen-image-3.0` | 🧪 未实测（`experimental` v1） |
| [`image.qwen-image-3-pro/`](image.qwen-image-3-pro/) | `qwenImage3Pro` | DashScope `qwen-image-3.0-pro` | ✅ 已有实测（`stable` v3） |
| [`image.wan-2-7-image/`](image.wan-2-7-image/) | `wan27Image` | DashScope `wan2.7-image` | 🧪 未实测（`experimental` v1） |
| [`image.wan-2-7-image-pro/`](image.wan-2-7-image-pro/) | `wan27ImagePro` | DashScope `wan2.7-image-pro` | ✅ 已有实测（`stable` v3） |
| [`video.wan-2-7-i2v/`](video.wan-2-7-i2v/) | `wan27I2v` | DashScope `wan2.7-i2v` | ✅ 已有实测（`stable` v3） |
| [`video.wan-2-7-t2v/`](video.wan-2-7-t2v/) | `wan27T2v` | DashScope `wan2.7-t2v` | ✅ 已有实测（`stable` v3） |
| [`video.wan-3-0-video/`](video.wan-3-0-video/) | `wan30Video` | DashScope `wan3.0-video` | 🧪 未实测（`experimental` v1） |
| [`video.wan-3-0-video-prime/`](video.wan-3-0-video-prime/) | `wan30VideoPrime` | DashScope `wan3.0-video-prime` | 🧪 未实测（`experimental` v1） |
| [`video.kling-v3/`](video.kling-v3/) | `klingV3` | Kling `kling-v3` | ✅ 已有实测（`stable` v2） |
| [`video.kling-v3-turbo/`](video.kling-v3-turbo/) | `klingV3Turbo` | Kling `kling-3.0-turbo` | 🧪 未实测（`experimental` v1） |
| [`video.kling-v4/`](video.kling-v4/) | `klingV4` | Kling `kling-4.0` | 🧪 未实测（`experimental` v1） |
| [`video.kling-v4-5-preview/`](video.kling-v4-5-preview/) | `klingV45Preview` | Kling `kling-4.5-preview` | 🧪 未实测（`experimental` v1） |
| [`video.kling-v4-flash/`](video.kling-v4-flash/) | `klingV4Flash` | Kling `kling-4.0-flash` | 🧪 未实测（`experimental` v1） |
| [`video.minimax-h3/`](video.minimax-h3/) | `minimaxH3` | MiniMax `MiniMax-H3` | ✅ 已有实测（`stable` v3） |
| [`video.minimax-h3-highspeed/`](video.minimax-h3-highspeed/) | `minimaxH3Highspeed` | MiniMax `MiniMax-H3-Highspeed` | 🧪 未实测（`experimental` v1） |
| [`video.minimax-h3-lite/`](video.minimax-h3-lite/) | `minimaxH3Lite` | MiniMax `MiniMax-H3-Lite` | 🧪 未实测（`experimental` v1） |
| [`video.minimax-h3-max/`](video.minimax-h3-max/) | `minimaxH3Max` | MiniMax `MiniMax-H3-Max` | 🧪 未实测（`experimental` v1） |
| [`video.minimax-h3-max-turbo/`](video.minimax-h3-max-turbo/) | `minimaxH3MaxTurbo` | MiniMax `MiniMax-H3-Max-Turbo` | 🧪 未实测（`experimental` v1） |
| [`video.minimax-h3-mg/`](video.minimax-h3-mg/) | `minimaxH3MG` | MiniMax `MiniMax-H3-MG` | 🧪 未实测（`experimental` v1） |
| [`video.minimax-h3-nc/`](video.minimax-h3-nc/) | `minimaxH3NC` | MiniMax `MiniMax-H3-NC` | 🧪 未实测（`experimental` v1） |
| [`audio.elevenlabs-v4/`](audio.elevenlabs-v4/) | `elevenlabsV4` | ElevenLabs `eleven_v4` | ✅ 已有实测（`stable` v3） |
| [`audio.elevenlabs-v4-turbo/`](audio.elevenlabs-v4-turbo/) | `elevenlabsV4Turbo` | ElevenLabs `eleven_v4_turbo` | 🧪 未实测（`experimental` v1） |
| [`model3d.tripo-p2/`](model3d.tripo-p2/) | `tripoP2` | Tripo3D `P2-20260801` | 🧪 未实测（`experimental` v1） |
| [`model3d.tripo-v3-5/`](model3d.tripo-v3-5/) | `tripoV35` | Tripo3D `v3.5-20261108` | ✅ 已有实测（`stable` v3） |
| [`audio.suno-v6/`](audio.suno-v6/) | `sunoV6` | SunoAPI.org `V6` | ✅ 已有实测（`stable` v3） |
| [`audio.suno-v6-1/`](audio.suno-v6-1/) | `sunoV61` | SunoAPI.org `V6_1` | 🧪 未实测（`experimental` v1） |
| [`audio.suno-v6-1-wild/`](audio.suno-v6-1-wild/) | `sunoV61Wild` | SunoAPI.org `V6_1_WILD` | 🧪 未实测（`experimental` v1） |
| [`audio.suno-v6-mini/`](audio.suno-v6-mini/) | `sunoV6Mini` | SunoAPI.org `V6_MINI` | 🧪 未实测（`experimental` v1） |
| [`audio.suno-v6-wild/`](audio.suno-v6-wild/) | `sunoV6Wild` | SunoAPI.org `V6_WILD` | 🧪 未实测（`experimental` v1） |

`_shared/` 放共享代码（各服务商的公共常量与定义工厂），不是能力目录。
不再维护的定义归档在 [`../archive/`](../archive/)。经 Cindy 插件宿主调用的定义在 [async-exec-cindy](https://github.com/maoxinxin-xd/async-exec-cindy)。

## 一个能力目录里有什么

| 文件 | 说明 |
|---|---|
| `capability.ts` | 源：用 TS 复用常量、写注释，默认导出定义 |
| `capability.json` | 由 `capability.ts` 生成的**权威定义**（纯数据），随 npm 包发布 |
| `CAPABILITY.md` | 由定义生成的说明（场景、字段、规则、错误目录、验证状态），请勿手改 |
| `README.md` | 手写的叙述：依据、怎么复跑、已知的坑 |
| `fixtures/` | 真实响应固件（已脱敏），既是测试数据，也是规则的证据 |

## 新增一个能力

按 SDK 自带的 skill（`npx async-exec skill install`）做，本仓库的约定：

1. `npm run cap -- new <id> --ts` 新建目录；`capability.ts` 从 `@miragari/async-exec/core` 导入（与现有能力一致）。
2. 写定义，`npm run validate`、`npm run cap -- dry-run capabilities/<id> --scenario <名称>` 检查。
3. 在 `test/` 里为 `enforcedBy: "sdk"` 的规则写测试（参照 `test/seedream-pro.test.ts`），上游用本地模拟。
4. 把它加进 `src/index.ts` 的 `capabilities`（`test/package.test.ts` 会检查）。
5. 真实验证（**先问用户**，会产生费用）后，把脱敏响应放进 `fixtures/`，补 `rules` / `errors` / `verified`。
6. `npm run capabilities:build`，提交生成物。

各厂商协议细节、日常巡检更新 SOP 与下游多端同步指南见 [`../docs/MAINTAINING_VENDORS.md`](https://github.com/xindong/aigc-capabilities/blob/main/docs/MAINTAINING_VENDORS.md) 与 [`../docs/ADDING_CAPABILITY_AND_DOWNSTREAM_SYNC.md`](https://github.com/xindong/aigc-capabilities/blob/main/docs/ADDING_CAPABILITY_AND_DOWNSTREAM_SYNC.md)。
