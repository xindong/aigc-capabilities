# aigc-capabilities

[![npm](https://img.shields.io/npm/v/@miragari/aigc-capabilities.svg)](https://www.npmjs.com/package/@miragari/aigc-capabilities)
[![license](https://img.shields.io/npm/l/@miragari/aigc-capabilities.svg)](https://github.com/xindong/aigc-capabilities/blob/main/LICENSE)

**AIGC 方向的能力定义**，配合 [@miragari/async-exec](https://github.com/maoxinxin-xd/async-exec)（Schema 驱动的统一异步执行器）使用。
每个定义**直连所列服务商的 API**，带场景、规则（谁保证、证据）、错误目录与验证状态；提交即得 taskId，由执行器在后台推进到终态。

[English](https://github.com/xindong/aigc-capabilities/blob/main/README.en.md)

## 能力

[全部型号的包根具名导出](capabilities/README.md)

共 9 家服务商、43 项能力。[本轮 API 依据、参数差异和迁移清单](https://github.com/xindong/aigc-capabilities/blob/main/docs/VENDOR_REFRESH_2026-12-29.md) 覆盖 25 个新增型号及旧版变更。已有实测仅覆盖各定义历史记录列明的场景。SunoAPI.org 为第三方服务商。

| 能力 id | 服务商与模型 | 场景 | 状态 |
|---|---|---|---|
| `image.seedream-5-5` | 火山方舟 `doubao-seedream-5-5-261028` | `generate` · `layers` · `rgba` | ✅ 已有实测（`stable`） |
| `image.seedream-5-flash` | 火山方舟 `doubao-seedream-5-0-flash-260915` | `generate` · `layers` · `rgba` | 🧪 未实测（`experimental`） |
| `image.seedream-5-pro` | 火山方舟 `doubao-seedream-5-0-pro-260628` | `generate` · `layers` · `rgba` | ✅ 已有实测（`stable`） |
| `video.seedance-2-5` | 火山方舟 `doubao-seedance-2-5-260628` | `text` · `first_frame` · `first_last_frame` · `reference` · `edit` · `extend` | ✅ 已有实测（`stable`） |
| `video.seedance-2-5-flash` | 火山方舟 `doubao-seedance-2-5-flash-261115` | `text` · `first_frame` · `first_last_frame` · `reference` · `edit` · `extend` | ✅ 已有实测（`stable`） |
| `video.seedance-2-6` | 火山方舟 `doubao-seedance-2-6-261215` | `text` · `first_frame` · `first_last_frame` · `reference` · `edit` · `extend` | 🧪 未实测（`experimental`） |
| `video.seedance-2-6-flash` | 火山方舟 `doubao-seedance-2-6-flash-261215` | `text` · `first_frame` · `first_last_frame` · `reference` · `edit` · `extend` | 🧪 未实测（`experimental`） |
| `image.gpt-image-2-6-flare` | OpenAI `gpt-image-2.6-flare` | `generate` · `edit` · `markup` · `gif` · `gif_edit` · `svg` · `svg_edit` | ✅ 已有实测（`stable`） |
| `image.gpt-image-2-6-sunburst` | OpenAI `gpt-image-2.6-sunburst` | `generate` · `edit` · `markup` · `gif` · `gif_edit` · `svg` · `svg_edit` | ✅ 已有实测（`stable`） |
| `image.gemini-3-1-flash-image` | Google `gemini-3.1-flash-image` | generateContent · 512 / 1K / 2K / 4K | ✅ 已有实测（`stable`） |
| `image.gemini-3-1-flash-lite-image` | Google `gemini-3.1-flash-lite-image` | generateContent · 1K | 🧪 未实测（`experimental`） |
| `image.gemini-3-pro-image` | Google `gemini-3-pro-image` | generateContent · 1K / 2K / 4K | ✅ 已有实测（`stable`） |
| `image.gemini-nano-banana-2-1` | Google `gemini-nano-banana-2.1` | generateContent · 1K / 2K / 4K | 🧪 未实测（`experimental`） |
| `image.gemini-nano-banana-3` | Google `gemini-nano-banana-3` | generateContent · 1K / 2K / 4K / 8K | 🧪 未实测（`experimental`） |
| `image.qwen-image-3` | DashScope `qwen-image-3.0` | messages · 1–6 张 | 🧪 未实测（`experimental`） |
| `image.qwen-image-3-pro` | DashScope `qwen-image-3.0-pro` | messages · 1–6 张 | ✅ 已有实测（`stable`） |
| `image.wan-2-7-image` | DashScope `wan2.7-image` | messages · 1–4 张 | 🧪 未实测（`experimental`） |
| `image.wan-2-7-image-pro` | DashScope `wan2.7-image-pro` | messages · 1–4 张 | ✅ 已有实测（`stable`） |
| `video.wan-2-7-i2v` | DashScope `wan2.7-i2v` | `first_frame` · `first_last_frame` · `extend` | ✅ 已有实测（`stable`） |
| `video.wan-2-7-t2v` | DashScope `wan2.7-t2v` | `prompt` · 720P / 1080P · 2–15 s | ✅ 已有实测（`stable`） |
| `video.wan-3-0-video` | DashScope `wan3.0-video` | `text` · `first_frame` · `first_last_frame` · `reference` · `document` | 🧪 未实测（`experimental`） |
| `video.wan-3-0-video-prime` | DashScope `wan3.0-video-prime` | `text` · `first_frame` · `first_last_frame` · `reference` · `document` | 🧪 未实测（`experimental`） |
| `video.kling-v3` | Kling `kling-v3` | `text` · `image` | ✅ 已有实测（`stable`） |
| `video.kling-v3-turbo` | Kling `kling-3.0-turbo` | `text` · `image` | 🧪 未实测（`experimental`） |
| `video.kling-v4` | Kling `kling-4.0` | `text` · `image` | 🧪 未实测（`experimental`） |
| `video.kling-v4-5-preview` | Kling `kling-4.5-preview` | `text` · `image` · `reference` | 🧪 未实测（`experimental`） |
| `video.kling-v4-flash` | Kling `kling-4.0-flash` | `text` · `image` | 🧪 未实测（`experimental`） |
| `video.minimax-h3` | MiniMax `MiniMax-H3` | `text` · `first_frame` · `last_frame` · `first_last_frame` · `reference` | ✅ 已有实测（`stable`） |
| `video.minimax-h3-highspeed` | MiniMax `MiniMax-H3-Highspeed` | `text` · `first_frame` · `last_frame` · `first_last_frame` · `reference` | 🧪 未实测（`experimental`） |
| `video.minimax-h3-lite` | MiniMax `MiniMax-H3-Lite` | `text` · `first_frame` · `last_frame` · `first_last_frame` · `reference` | 🧪 未实测（`experimental`） |
| `video.minimax-h3-max` | MiniMax `MiniMax-H3-Max` | `text` · `first_frame` · `last_frame` · `first_last_frame` · `reference` | 🧪 未实测（`experimental`） |
| `video.minimax-h3-max-turbo` | MiniMax `MiniMax-H3-Max-Turbo` | `text` · `first_frame` · `last_frame` · `first_last_frame` · `reference` | 🧪 未实测（`experimental`） |
| `video.minimax-h3-mg` | MiniMax `MiniMax-H3-MG` | `text` · `first_frame` · `last_frame` · `first_last_frame` · `reference` | 🧪 未实测（`experimental`） |
| `video.minimax-h3-nc` | MiniMax `MiniMax-H3-NC` | `text` · `first_frame` · `last_frame` · `first_last_frame` · `reference` | 🧪 未实测（`experimental`） |
| `audio.elevenlabs-v4` | ElevenLabs `eleven_v4` | 语音合成 + 时间戳 | ✅ 已有实测（`stable`） |
| `audio.elevenlabs-v4-turbo` | ElevenLabs `eleven_v4_turbo` | 语音合成 + 时间戳 | 🧪 未实测（`experimental`） |
| `model3d.tripo-p2` | Tripo3D `P2-20260801` | `text` · `image` | 🧪 未实测（`experimental`） |
| `model3d.tripo-v3-5` | Tripo3D `v3.5-20261108` | `text` · `image` | ✅ 已有实测（`stable`） |
| `audio.suno-v6` | SunoAPI.org `V6` | `simple` · `custom` | ✅ 已有实测（`stable`） |
| `audio.suno-v6-1` | SunoAPI.org `V6_1` | `simple` · `custom` | 🧪 未实测（`experimental`） |
| `audio.suno-v6-1-wild` | SunoAPI.org `V6_1_WILD` | `simple` · `custom` | 🧪 未实测（`experimental`） |
| `audio.suno-v6-mini` | SunoAPI.org `V6_MINI` | `simple` · `custom` | 🧪 未实测（`experimental`） |
| `audio.suno-v6-wild` | SunoAPI.org `V6_WILD` | `simple` · `custom` | 🧪 未实测（`experimental`） |

每个能力的字段、规则与错误目录见各自目录下的 `CAPABILITY.md`（由定义生成）。🧪 表示 `status: experimental`：真实调用验证通过后改为 `stable` 并补上 `verified`。

## 安装与使用

```bash
npm install @miragari/async-exec @miragari/aigc-capabilities
```

### GitHub 快速通道

```bash
pnpm add "@miragari/aigc-capabilities@github:xindong/aigc-capabilities#dist"
```

每次推送到 `main` 后，GitHub Actions 会跑完发布前检查，把编译好的包推到 [`dist`](https://github.com/xindong/aigc-capabilities/tree/dist)。检查失败时保留上次成功的构建。依赖仍按上方说明安装。锁文件会固定构建提交，如需升级请显式更新依赖并提交锁文件。包内 `package.json` 的 `gitHead` 标明源码提交。npm 正式版独立发布。

```ts
import { createExecutor, envSecrets, MemoryStore } from "@miragari/async-exec";
import { capabilities } from "@miragari/aigc-capabilities";

// 密钥只从环境变量读取（如 ARK_API_KEY），不写进任何文件
const executor = await createExecutor({ store: new MemoryStore(), secrets: envSecrets() }, capabilities);

const { taskId } = await executor.submit("image.seedream-5-pro#generate", { prompt: "一只戴红围巾的橘猫", size: "2K" });
const task = await executor.wait(taskId);
```

- 只想要其中一个：`import { seedream5Pro } from "@miragari/aigc-capabilities"`。
- 不用 TS / 其他语言：JSON 定义随包发布，路径是 `@miragari/aigc-capabilities/capabilities/<id>/capability.json`（Node 里可用 `registerFile` 注册）。
- 走网关或其他地域：用部署配置覆盖 `BASE_URL`，如 `createExecutor({ config: { BASE_URL: "https://…/api/v3" }, … })`。
- 本包入口只依赖 `@miragari/async-exec/core`，可在浏览器 / 插件沙箱里使用。

## 维护原则

- **直连各家官方接口**。网关、代理、宿主通道是另一种执行方式，写成另外的能力 id（例如经 Cindy 插件宿主的定义在 [async-exec-cindy](https://github.com/maoxinxin-xd/async-exec-cindy)）。
- **模型版本是不同的能力 id**（`image.seedream-5-pro` 与 `image.seedream-5-5`），同一模型的不同用法只有字段规则不同时才拆场景。
- **规则要有证据**：官方文档链接、本仓库的测试，或脱敏后的真实响应；`npm run validate` 会检查证据路径都存在。
- **会产生费用的真实调用先征得同意**；密钥只经环境变量传入。

`archive/` 里是不再维护的定义（如早期经 Cindy LLM 网关验证 SDK 时的 Seedream 5.0 pro），保留它们的真实调用固件作为回归样本，不随 npm 包发布。

## 开发

```bash
npm test                     # 测试（上游用本地模拟，不联网）
npm run validate             # 校验全部定义：元 Schema、模板、场景、示例、证据路径
npm run capabilities:build   # capability.ts → capability.json / CAPABILITY.md
npm run capabilities:check   # 生成物是否过期
npm run cap -- dry-run capabilities/image.seedream-5-pro --scenario layers   # 看实际会发出的请求，不发送
ARK_API_KEY=… npm run live:seedream-pro   # 真实调用（会产生费用）
```

在本仓库工作的 Agent 先看 [AGENTS.md](AGENTS.md)。

## 许可证

MIT
