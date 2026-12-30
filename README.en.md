# aigc-capabilities

[![npm](https://img.shields.io/npm/v/@miragari/aigc-capabilities.svg)](https://www.npmjs.com/package/@miragari/aigc-capabilities)
[![license](https://img.shields.io/npm/l/@miragari/aigc-capabilities.svg)](https://github.com/xindong/aigc-capabilities/blob/main/LICENSE)

**AIGC capability definitions** for [@miragari/async-exec](https://github.com/maoxinxin-xd/async-exec), the schema-driven async task executor.
Every definition **calls the listed provider's API directly** and carries scenarios, rules (who enforces them, with evidence), an error catalog
and its verification status. Submit, get a taskId at once, and let the executor drive the task to completion.

[中文](https://github.com/xindong/aigc-capabilities/blob/main/README.md)

## Capabilities

[Named exports for all models](capabilities/README.md)

43 definitions across nine providers. [API sources, limits and migrations](https://github.com/xindong/aigc-capabilities/blob/main/docs/VENDOR_REFRESH_2026-12-29.md) cover the 25 additions and the changes to existing models. Live verification covers only the cases listed in each historical record. SunoAPI.org is an independent provider.

| Capability id | Provider and model | Scenarios | Status |
|---|---|---|---|
| `image.seedream-5-5` | Volcengine Ark `doubao-seedream-5-5-261028` | `generate` · `layers` · `rgba` | ✅ live-verified (`stable`) |
| `image.seedream-5-flash` | Volcengine Ark `doubao-seedream-5-0-flash-260915` | `generate` · `layers` · `rgba` | 🧪 not live-verified (`experimental`) |
| `image.seedream-5-pro` | Volcengine Ark `doubao-seedream-5-0-pro-260628` | `generate` · `layers` · `rgba` | ✅ live-verified (`stable`) |
| `video.seedance-2-5` | Volcengine Ark `doubao-seedance-2-5-260628` | `text` · `first_frame` · `first_last_frame` · `reference` · `edit` · `extend` | ✅ live-verified (`stable`) |
| `video.seedance-2-5-flash` | Volcengine Ark `doubao-seedance-2-5-flash-261115` | `text` · `first_frame` · `first_last_frame` · `reference` · `edit` · `extend` | ✅ live-verified (`stable`) |
| `video.seedance-2-6` | Volcengine Ark `doubao-seedance-2-6-261215` | `text` · `first_frame` · `first_last_frame` · `reference` · `edit` · `extend` | 🧪 not live-verified (`experimental`) |
| `video.seedance-2-6-flash` | Volcengine Ark `doubao-seedance-2-6-flash-261215` | `text` · `first_frame` · `first_last_frame` · `reference` · `edit` · `extend` | 🧪 not live-verified (`experimental`) |
| `image.gpt-image-2-6-flare` | OpenAI `gpt-image-2.6-flare` | `generate` · `edit` · `markup` · `gif` · `gif_edit` · `svg` · `svg_edit` | ✅ live-verified (`stable`) |
| `image.gpt-image-2-6-sunburst` | OpenAI `gpt-image-2.6-sunburst` | `generate` · `edit` · `markup` · `gif` · `gif_edit` · `svg` · `svg_edit` | ✅ live-verified (`stable`) |
| `image.gemini-3-1-flash-image` | Google `gemini-3.1-flash-image` | generateContent · 512 / 1K / 2K / 4K | ✅ live-verified (`stable`) |
| `image.gemini-3-1-flash-lite-image` | Google `gemini-3.1-flash-lite-image` | generateContent · 1K | 🧪 not live-verified (`experimental`) |
| `image.gemini-3-pro-image` | Google `gemini-3-pro-image` | generateContent · 1K / 2K / 4K | ✅ live-verified (`stable`) |
| `image.gemini-nano-banana-2-1` | Google `gemini-nano-banana-2.1` | generateContent · 1K / 2K / 4K | 🧪 not live-verified (`experimental`) |
| `image.gemini-nano-banana-3` | Google `gemini-nano-banana-3` | generateContent · 1K / 2K / 4K / 8K | 🧪 not live-verified (`experimental`) |
| `image.qwen-image-3` | DashScope `qwen-image-3.0` | messages · 1–6 images | 🧪 not live-verified (`experimental`) |
| `image.qwen-image-3-pro` | DashScope `qwen-image-3.0-pro` | messages · 1–6 images | ✅ live-verified (`stable`) |
| `image.wan-2-7-image` | DashScope `wan2.7-image` | messages · 1–4 images | 🧪 not live-verified (`experimental`) |
| `image.wan-2-7-image-pro` | DashScope `wan2.7-image-pro` | messages · 1–4 images | ✅ live-verified (`stable`) |
| `video.wan-2-7-i2v` | DashScope `wan2.7-i2v` | `first_frame` · `first_last_frame` · `extend` | ✅ live-verified (`stable`) |
| `video.wan-2-7-t2v` | DashScope `wan2.7-t2v` | `prompt` · 720P / 1080P · 2–15 s | ✅ live-verified (`stable`) |
| `video.wan-3-0-video` | DashScope `wan3.0-video` | `text` · `first_frame` · `first_last_frame` · `reference` · `document` | 🧪 not live-verified (`experimental`) |
| `video.wan-3-0-video-prime` | DashScope `wan3.0-video-prime` | `text` · `first_frame` · `first_last_frame` · `reference` · `document` | 🧪 not live-verified (`experimental`) |
| `video.kling-v3` | Kling `kling-v3` | `text` · `image` | ✅ live-verified (`stable`) |
| `video.kling-v3-turbo` | Kling `kling-3.0-turbo` | `text` · `image` | 🧪 not live-verified (`experimental`) |
| `video.kling-v4` | Kling `kling-4.0` | `text` · `image` | 🧪 not live-verified (`experimental`) |
| `video.kling-v4-5-preview` | Kling `kling-4.5-preview` | `text` · `image` · `reference` | 🧪 not live-verified (`experimental`) |
| `video.kling-v4-flash` | Kling `kling-4.0-flash` | `text` · `image` | 🧪 not live-verified (`experimental`) |
| `video.minimax-h3` | MiniMax `MiniMax-H3` | `text` · `first_frame` · `last_frame` · `first_last_frame` · `reference` | ✅ live-verified (`stable`) |
| `video.minimax-h3-highspeed` | MiniMax `MiniMax-H3-Highspeed` | `text` · `first_frame` · `last_frame` · `first_last_frame` · `reference` | 🧪 not live-verified (`experimental`) |
| `video.minimax-h3-lite` | MiniMax `MiniMax-H3-Lite` | `text` · `first_frame` · `last_frame` · `first_last_frame` · `reference` | 🧪 not live-verified (`experimental`) |
| `video.minimax-h3-max` | MiniMax `MiniMax-H3-Max` | `text` · `first_frame` · `last_frame` · `first_last_frame` · `reference` | 🧪 not live-verified (`experimental`) |
| `video.minimax-h3-max-turbo` | MiniMax `MiniMax-H3-Max-Turbo` | `text` · `first_frame` · `last_frame` · `first_last_frame` · `reference` | 🧪 not live-verified (`experimental`) |
| `video.minimax-h3-mg` | MiniMax `MiniMax-H3-MG` | `text` · `first_frame` · `last_frame` · `first_last_frame` · `reference` | 🧪 not live-verified (`experimental`) |
| `video.minimax-h3-nc` | MiniMax `MiniMax-H3-NC` | `text` · `first_frame` · `last_frame` · `first_last_frame` · `reference` | 🧪 not live-verified (`experimental`) |
| `audio.elevenlabs-v4` | ElevenLabs `eleven_v4` | TTS + timestamps | ✅ live-verified (`stable`) |
| `audio.elevenlabs-v4-turbo` | ElevenLabs `eleven_v4_turbo` | TTS + timestamps | 🧪 not live-verified (`experimental`) |
| `model3d.tripo-p2` | Tripo3D `P2-20260801` | `text` · `image` | 🧪 not live-verified (`experimental`) |
| `model3d.tripo-v3-5` | Tripo3D `v3.5-20261108` | `text` · `image` | ✅ live-verified (`stable`) |
| `audio.suno-v6` | SunoAPI.org `V6` | `simple` · `custom` | ✅ live-verified (`stable`) |
| `audio.suno-v6-1` | SunoAPI.org `V6_1` | `simple` · `custom` | 🧪 not live-verified (`experimental`) |
| `audio.suno-v6-1-wild` | SunoAPI.org `V6_1_WILD` | `simple` · `custom` | 🧪 not live-verified (`experimental`) |
| `audio.suno-v6-mini` | SunoAPI.org `V6_MINI` | `simple` · `custom` | 🧪 not live-verified (`experimental`) |
| `audio.suno-v6-wild` | SunoAPI.org `V6_WILD` | `simple` · `custom` | 🧪 not live-verified (`experimental`) |

Fields, rules and error catalogs are in each directory's generated `CAPABILITY.md`. 🧪 means `status: experimental`; it becomes `stable` with a `verified` record after real calls pass.

## Install and use

```bash
npm install @miragari/async-exec @miragari/aigc-capabilities
```

### GitHub builds

```bash
pnpm add "@miragari/aigc-capabilities@github:xindong/aigc-capabilities#dist"
```

After each push to `main`, GitHub Actions runs the release checks and publishes the compiled package to [`dist`](https://github.com/xindong/aigc-capabilities/tree/dist). Failed checks leave the previous build in place. Install peer dependencies as described above. Update the dependency explicitly and commit the lockfile to pick up a newer build. The package’s `gitHead` identifies its source commit. Stable npm releases remain independent.

```ts
import { createExecutor, envSecrets, MemoryStore } from "@miragari/async-exec";
import { capabilities } from "@miragari/aigc-capabilities";

// Secrets come from environment variables only (e.g. ARK_API_KEY), never from files
const executor = await createExecutor({ store: new MemoryStore(), secrets: envSecrets() }, capabilities);

const { taskId } = await executor.submit("image.seedream-5-pro#generate", { prompt: "an orange cat in a red scarf", size: "2K" });
const task = await executor.wait(taskId);
```

- Just one capability: `import { seedream5Pro } from "@miragari/aigc-capabilities"`.
- No TypeScript / another language: the JSON definitions ship with the package at `@miragari/aigc-capabilities/capabilities/<id>/capability.json` (register with `registerFile` in Node).
- Through a gateway or another region: override the `BASE_URL` deployment config, e.g. `createExecutor({ config: { BASE_URL: "https://…/api/v3" }, … })`.
- The entry depends only on `@miragari/async-exec/core`, so it works in browsers and plugin sandboxes.

## Principles

- **Direct to each vendor's official API.** Gateways, proxies and host channels are other ways to execute and get their own capability ids (the definition via the Cindy plugin host lives in [async-exec-cindy](https://github.com/maoxinxin-xd/async-exec-cindy)).
- **Model versions are different capability ids**; scenarios split one model's uses only when their field rules differ.
- **Rules need evidence**: official docs, tests in this repo, or sanitized real responses; `npm run validate` checks every evidence path exists.
- **Paid real calls need consent first**; secrets are passed via environment variables only.

`archive/` keeps retired definitions (such as the Seedream 5.0 pro definition used through the Cindy LLM gateway while validating the SDK) for their real-call fixtures; it is not published to npm.

## Development

```bash
npm test                     # tests (local mock upstream, no network)
npm run validate             # validate every definition: meta-schema, templates, scenarios, examples, evidence paths
npm run capabilities:build   # capability.ts → capability.json / CAPABILITY.md
npm run capabilities:check   # are generated files up to date?
npm run cap -- dry-run capabilities/image.seedream-5-pro --scenario layers   # show the exact request without sending it
ARK_API_KEY=… npm run live:seedream-pro   # real calls (costs money)
```

Agents working in this repository: start with [AGENTS.md](AGENTS.md).

## License

MIT
