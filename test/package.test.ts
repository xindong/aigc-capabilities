/**
 * 包入口：每个能力目录都从入口导出；JSON 与 TS 定义一致；注册零警告、可移植。
 * （生成物是否过期由 npm run capabilities:check 检查，证据路径由 npm run validate 检查。）
 */
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";
import { Executor, exportCapability, loadCapability, MemoryStore } from "@miragari/async-exec";
import * as api from "../src/index.js";

const { capabilities } = api;

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const dirs = readdirSync(join(ROOT, "capabilities")).filter(
  (n) => statSync(join(ROOT, "capabilities", n)).isDirectory() && existsSync(join(ROOT, "capabilities", n, "capability.ts")),
);

describe("包入口", () => {
  it("capabilities 列出了 capabilities/ 下的每一个能力（新增能力别忘了加进 src/index.ts）", () => {
    assert.deepEqual(capabilities.map((c) => c.id).sort(), [...dirs].sort());
  });
  it("包根保留既有具名能力、常量和工厂，全部定义都可按名称注册", () => {
    const legacy = {
      seedream5Pro: "image.seedream-5-pro",
      seedream55: "image.seedream-5-5",
      seedance25Standard: "video.seedance-2-5",
      seedance25Flash: "video.seedance-2-5-flash",
      gptImage26Sunburst: "image.gpt-image-2-6-sunburst",
      gptImage26Flare: "image.gpt-image-2-6-flare",
      gemini3ProImage: "image.gemini-3-pro-image",
      gemini31FlashImage: "image.gemini-3-1-flash-image",
      geminiNanoBanana21: "image.gemini-nano-banana-2-1",
      qwenImage3Pro: "image.qwen-image-3-pro",
      wan27ImagePro: "image.wan-2-7-image-pro",
      wan27T2v: "video.wan-2-7-t2v",
      wan27I2v: "video.wan-2-7-i2v",
      klingV3: "video.kling-v3",
      minimaxH3: "video.minimax-h3",
      elevenlabsV4: "audio.elevenlabs-v4",
      tripoV35: "model3d.tripo-v3-5",
      sunoV6: "audio.suno-v6",
    };
    for (const [name, id] of Object.entries(legacy)) {
      assert.equal(api[name as keyof typeof legacy].id, id);
    }
    for (const name of [
      "SEEDREAM_5_PRO_MODEL", "IMAGES_PATH",
      "SEEDREAM_5_5_MODEL",
      "seedance25", "SEEDANCE_2_5", "SEEDANCE_2_5_FLASH", "TASKS_PATH",
      "openaiImage26", "GPT_IMAGE_2_6_SUNBURST", "GPT_IMAGE_2_6_FLARE", "OPENAI_BASE_URL",
      "geminiImage", "GEMINI_3_PRO_IMAGE", "GEMINI_3_1_FLASH_IMAGE", "GEMINI_NANO_BANANA_2_1", "GEMINI_BASE_URL",
      "DASHSCOPE_BASE_URL", "DASHSCOPE_DOCS",
      "QWEN_IMAGE_3_PRO_MODEL", "DASHSCOPE_MULTIMODAL_PATH",
      "WAN_2_7_IMAGE_PRO_MODEL",
      "WAN_2_7_T2V_MODEL", "DASHSCOPE_VIDEO_PATH",
      "WAN_2_7_I2V_MODEL",
      "KLING_BASE_URL", "KLING_V3_MODEL",
      "MINIMAX_BASE_URL", "MINIMAX_H3_MODEL",
      "ELEVENLABS_BASE_URL", "ELEVENLABS_V4_MODEL",
      "TRIPO_BASE_URL", "TRIPO_V3_5_MODEL",
      "SUNO_BASE_URL", "SUNO_V6_MODEL",
      "ARK_BASE_URL", "ARK_ERRORS_DOC",
    ]) assert.ok(Object.hasOwn(api, name), name);

    const index = readFileSync(join(ROOT, "capabilities", "README.md"), "utf8");
    for (const def of capabilities) {
      const entry = Object.entries(api).find(([, value]) => value === def);
      assert.ok(entry, def.id);
      assert.ok(index.includes("](" + def.id + "/) | `" + entry[0] + "` |"), def.id);
    }
    assert.equal(api.geminiNanoBanana3["x-model"], api.GEMINI_NANO_BANANA_3.model);
    assert.equal(api.seedance26Standard["x-model"], api.SEEDANCE_2_6.model);
    assert.equal(api.wan30Video["x-model"], api.WAN_3_0_VIDEO_MODEL);
  });
  for (const def of capabilities) {
    it(`${def.id}：capability.json 与 TS 定义一致；注册零警告、可移植`, () => {
      const file = join(ROOT, "capabilities", def.id, "capability.json");
      assert.equal(readFileSync(file, "utf8"), exportCapability(def).json);
      const r = new Executor({ store: new MemoryStore() }).register(loadCapability(file));
      assert.deepEqual(r.warnings, []);
      assert.equal(r.portable, true);
    });
  }
});
