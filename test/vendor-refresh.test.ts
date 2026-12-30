import assert from "node:assert/strict";
import { it } from "node:test";
import { createExecutor, MemoryStore, type CapabilityDef } from "@miragari/async-exec";
import { capabilities } from "../src/index.js";

// Independent model expectations. These are synthetic protocol responses, never live fixtures.
const models: Record<string, string> = {
  "image.gemini-nano-banana-3": "gemini-nano-banana-3",
  "image.gemini-3-1-flash-lite-image": "gemini-3.1-flash-lite-image",
  "image.seedream-5-flash": "doubao-seedream-5-0-flash-260915",
  "video.seedance-2-6": "doubao-seedance-2-6-261215",
  "video.seedance-2-6-flash": "doubao-seedance-2-6-flash-261215",
  "image.qwen-image-3": "qwen-image-3.0",
  "image.wan-2-7-image": "wan2.7-image",
  "video.wan-3-0-video": "wan3.0-video",
  "video.wan-3-0-video-prime": "wan3.0-video-prime",
  "video.kling-v3-turbo": "kling-3.0-turbo",
  "video.kling-v4": "kling-4.0",
  "video.kling-v4-flash": "kling-4.0-flash",
  "video.kling-v4-5-preview": "kling-4.5-preview",
  "video.minimax-h3-highspeed": "MiniMax-H3-Highspeed",
  "video.minimax-h3-lite": "MiniMax-H3-Lite",
  "video.minimax-h3-max": "MiniMax-H3-Max",
  "video.minimax-h3-max-turbo": "MiniMax-H3-Max-Turbo",
  "video.minimax-h3-mg": "MiniMax-H3-MG",
  "video.minimax-h3-nc": "MiniMax-H3-NC",
  "audio.elevenlabs-v4-turbo": "eleven_v4_turbo",
  "audio.suno-v6-1": "V6_1",
  "audio.suno-v6-1-wild": "V6_1_WILD",
  "audio.suno-v6-mini": "V6_MINI",
  "audio.suno-v6-wild": "V6_WILD",
  "model3d.tripo-p2": "P2-20260801",
};
const out = "https://example.com/output";
const key = "offline-test";
const get = (id: string) => capabilities.find((v) => v.id === id)!;
const text = { type: "text", text: "sunrise" };
const img = { type: "reference_image", url: out };
const messages = [{ role: "user", content: [{ text: "spring" }] }];
const contents = [{ parts: [{ text: "spring" }] }];
const callback = "https://example.com/callback";
const clip = { type: "video_url", role: "reference_video", video_url: { url: out } };
const ref = { type: "image_url", role: "reference_image", image_url: { url: out } };

function responses(id: string): unknown[] {
  if (id.startsWith("image.gemini")) return [{ candidates: [{ content: { parts: [{ inlineData: { data: "YQ==" } }] } }] }];
  if (id.startsWith("image.qwen") || id.startsWith("image.wan")) return [{ output: { choices: [{ message: { content: [{ image: out }] } }] } }];
  if (id.startsWith("image.")) return [{ data: [{ b64_json: "YQ==" }] }];
  if (id.startsWith("audio.elevenlabs")) return [{ audio_base64: "YQ==" }];
  if (id.startsWith("audio.suno")) return [{ data: { taskId: "job" } }, { data: { status: "FIRST_SUCCESS" } },
    { data: { status: "SUCCESS", response: { sunoData: [{ audio_url: out }] } } }];
  if (id.startsWith("video.kling")) return [{ data: { id: "job" } }, { data: [{ status: "processing" }] },
    { data: [{ status: "succeeded", outputs: [{ type: "video", url: out }] }] }];
  if (id.startsWith("video.seedance")) return [{ id: "job" }, { status: "queued" },
    { status: "succeeded", content: { video_url: out } }];
  if (id.startsWith("video.wan")) return [{ output: { task_id: "job" } }, { output: { task_status: "PENDING" } },
    { output: { task_status: "SUCCEEDED", video_url: out }, usage: { served_model: "wan3.0-video" } }];
  if (id.startsWith("video.minimax")) return [{ task_id: "job" }, { task: { status: "running" } },
    { task: { status: "succeeded", content: { url: out } } }];
  if (id.startsWith("model3d.")) return [{ data: { task_id: "job" } }, { data: { status: "running", progress: 10 } },
    { data: { status: "success", output: { model_url: out } } }];
  throw Error(id);
}

function failedPoll(id: string, message: string): unknown {
  if (id.startsWith("audio.suno")) return { data: { status: "GENERATE_AUDIO_FAILED", errorMessage: message } };
  if (id.startsWith("video.kling")) return { data: [{ status: "failed", message }] };
  if (id.startsWith("video.seedance")) return { status: "failed", error: { message } };
  if (id.startsWith("video.wan")) return { output: { task_status: "FAILED", message } };
  if (id.startsWith("video.minimax")) return { task: { status: "failed", error: { message } } };
  if (id.startsWith("model3d.tripo")) return { data: { status: "failed" }, message };
  throw Error("Missing poll failure response for " + id);
}

async function run(address: string, input: unknown, status = 200, terminalPoll?: unknown) {
  const id = address.split("#")[0]!;
  const def = get(id);
  const execution = def.execution as any;
  const fast: CapabilityDef = execution.poll ? { ...def, execution: {
    ...execution, poll: { ...execution.poll, intervalMs: 1, maxIntervalMs: 1 },
  } } : def;
  const calls: Array<{ url: URL; method?: string; headers: Headers; body: any }> = [];
  const replies = responses(id);
  if (terminalPoll !== undefined) {
    assert.equal(replies.length, 3);
    replies[2] = terminalPoll;
  }
  const ex = await createExecutor({
    store: new MemoryStore(), secrets: () => key,
    fetch: async (url, init = {}) => {
      calls.push({ url: new URL(String(url)), method: init.method, headers: new Headers(init.headers),
        body: init.body ? JSON.parse(String(init.body)) : undefined });
      return Response.json(status === 200 ? replies.shift() : { message: "offline" }, { status });
    },
  }, [fast]);
  try {
    const { taskId } = await ex.submit(address, input);
    const task = (await ex.wait(taskId, { timeoutMs: 3000 }))!;
    return { task, calls };
  } finally { ex.stop(); }
}
async function valid(address: string, input: unknown) {
  const { task, calls } = await run(address, input);
  assert.equal(task.status, "succeeded", address + " " + JSON.stringify(task.error));
  assert.equal(calls[0]!.method, "POST");
  assert.equal(calls.length, get(task.capabilityId).completion.mode === "poll" ? 3 : 1);
  if (calls.length > 1) {
    assert.equal(task.remoteId, "job");
    for (const call of calls.slice(1)) {
      assert.equal(call.method, "GET");
      assert.equal(call.headers.get("authorization"), "Bearer " + key);
      assert.match(call.url.href, /job/);
    }
    assert.ok(JSON.stringify(task.result).includes(out));
  }
  return calls;
}
async function reject(address: string, input: unknown) {
  const { task, calls } = await run(address, input);
  assert.equal(calls.length, 0, address);
  assert.equal(task.status, "failed");
  assert.equal(task.error?.code, "VALIDATION");
}

for (const [id, model] of Object.entries(models)) {
  if (get(id).completion.mode === "poll") {
    it(id + " · accepted job fails after a running poll without resubmission", async () => {
      const [scenario, spec] = Object.entries(get(id).scenarios!)[0]!;
      const message = "offline processing failure for " + model;
      const { task, calls } = await run(id + "#" + scenario, spec.example, 200, failedPoll(id, message));
      assert.deepEqual(calls.map((call) => call.method), ["POST", "GET", "GET"]);
      assert.equal(task.remoteId, "job");
      assert.equal(task.status, "failed");
      assert.ok(task.error?.message.includes(message), JSON.stringify(task.error));
    });
  }
  it(id + " · examples, wire model, auth, terminal output, local rejection and no double submit", async () => {
    const def = get(id);
    assert.equal(def.status, "experimental");
    assert.equal(def.verified, undefined);
    assert.equal(def.version, "1");
    assert.equal(def["x-model"], model);
    assert.equal(def.policy?.idempotent, false);
    for (const rule of def.rules ?? []) {
      assert.equal(typeof rule, "object");
      if (typeof rule !== "string") {
        assert.ok(rule.evidence?.length);
        assert.equal(rule.verified, undefined);
      }
    }
    const examples = def.scenarios
      ? Object.entries(def.scenarios).map(([name, scenario]) => [id + "#" + name, scenario.example] as const)
      : [[id, def["x-example"]] as const];
    for (const [address, input] of examples) {
      assert.ok(input);
      const calls = await valid(address, input);
      const { url, headers, body } = calls[0]!;
      assert.equal(url.search, "");
      if (id.startsWith("image.gemini")) {
        assert.equal(headers.get("x-goog-api-key"), key);
        assert.equal(url.pathname, "/v1beta/models/" + model + ":generateContent");
      } else if (id.startsWith("audio.elevenlabs")) {
        assert.equal(headers.get("xi-api-key"), key);
        assert.equal(body.model_id, model);
        assert.match(url.pathname, /with-timestamps$/);
      } else {
        assert.equal(headers.get("authorization"), "Bearer " + key);
        if (id.startsWith("video.kling")) {
          const endpoint = address.endsWith("#text") ? "text-to-video" : model === "kling-4.0" ? "omni-video" : "image-to-video";
          assert.equal(url.pathname, "/" + endpoint + "/" + model);
          assert.equal(calls[1]!.url.pathname, "/tasks");
          assert.equal(calls[1]!.url.search, "?task_ids=job");
          assert.ok(!("model_name" in body));
        } else assert.equal(body.model, model);
      }
      if (id.startsWith("video.wan")) {
        assert.equal(headers.get("x-dashscope-async"), "enable");
        assert.equal(calls[1]!.url.pathname, "/api/v1/tasks/job");
        if (address.endsWith("#document")) assert.equal(body.parameters.prompt_extend, true);
        if (address.endsWith("#text")) assert.ok(!("media" in body.input));
      }
    }
    const [address, example] = examples[0]!;
    await reject(address, { ...(example as object), unsupported: true });
    const unknown = await run(address, example, 502);
    assert.equal(unknown.task.status, "unknown");
    assert.equal(unknown.calls.length, 1);
    const auth = await run(address, example, 401);
    assert.equal(auth.task.error?.rule, "auth");
    assert.equal(auth.task.error?.nextAction, "ask_user");
  });
}

it("Seedance 2.6 / Flash · different resolutions and media ceilings, fixed editing fields", async () => {
  for (const [id, images, videos, allowed, denied] of [
    ["video.seedance-2-6", 30, 10, "4k", "480p"], ["video.seedance-2-6-flash", 10, 5, "1080p", "4k"],
  ] as const) {
    const audio = { type: "audio_url", role: "reference_audio", audio_url: { url: out } };
    for (const [item, limit] of [[ref, images], [clip, videos], [audio, videos]] as const) {
      await valid(id + "#reference", { content: Array(limit).fill(item), resolution: allowed, duration: 30 });
      await reject(id + "#reference", { content: Array(limit + 1).fill(item) });
    }
    await reject(id + "#text", { content: [text], resolution: denied });
    await reject(id + "#text", { content: [text], duration: 31 });
    const [post] = await valid(id + "#edit", { content: [text, clip] });
    assert.equal(post!.body.omni_reference_task_type, "edit");
    assert.equal(post!.body.duration, -1);
    assert.equal(post!.body.ratio, "adaptive");
    await reject(id + "#edit", { content: [text, clip], duration: 9 });
  }
});

it("Gemini · 8K, masks, transparent background and thinking are scoped to Nano Banana 3", async () => {
  const id = "image.gemini-nano-banana-3";
  const generationConfig = { imageConfig: { imageSize: "8K", background: "TRANSPARENT" }, thinkingConfig: { thinkingLevel: "HIGH" } };
  const [call] = await valid(id, { contents, generationConfig });
  assert.deepEqual(call!.body.generationConfig.imageConfig, generationConfig.imageConfig);
  const parts = ["BASE_IMAGE", "MASK"].map((referenceType) => ({
    inlineData: { mimeType: "image/png", data: "YQ==" }, imageMetadata: { referenceType },
  }));
  await valid(id, { contents: [{ parts: [...parts, { text: "paint" }] }] });
  await reject(id, { contents: [{ parts: [{ inlineData: { mimeType: "image/png", data: "data:image/png;base64,YQ==" } }] }] });
  await reject(id, { contents, generationConfig: { imageConfig: { imageSize: "512" } } });
  await reject("image.gemini-nano-banana-2-1", { contents, generationConfig });
  await reject("image.gemini-3-1-flash-lite-image", { contents, generationConfig: { imageConfig: { imageSize: "2K" } } });
});

it("Seedream · 5.5 UHD pixel budget, RGBA from text and Flash-specific options", async () => {
  const address = "image.seedream-5-5#generate";
  await valid(address, { prompt: "sky", size: "3840x2160" });
  for (const size of ["4K", "4096x4096"]) await reject(address, { prompt: "sky", size });
  await reject("image.seedream-5-5#layers", { image: out, size: "4K" });
  for (const image of [undefined, Array(10).fill(out)]) {
    const [call] = await valid("image.seedream-5-5#rgba", { prompt: "badge", ...(image ? { image } : {}) });
    assert.equal(call!.body.background, "transparent");
    assert.equal(call!.body.output_format, "png");
  }
  await reject("image.seedream-5-flash#generate", { prompt: "sky", optimize_prompt_options: { mode: "fast" } });
  await reject("image.seedream-5-flash#rgba", { prompt: "badge" });
});

it("GPT Image · both endpoints accept quality and complexity, File IDs are exclusive with URLs", async () => {
  for (const name of ["sunburst", "flare"]) {
    const id = "image.gpt-image-2-6-" + name;
    const [call] = await valid(id + "#edit", { prompt: "blue", images: [{ file_id: "file-a" }], mask: { file_id: "file-b" }, quality: "max", complexity: "low" });
    assert.equal(call!.body.complexity, "low");
    assert.equal(call!.body.images[0].file_id, "file-a");
    await valid(id + "#generate", { prompt: "sky", quality: "xhigh", safety_identifier: "s".repeat(128) });
    await reject(id + "#edit", { prompt: "sky", images: [{ file_id: "file-a", image_url: out }] });
    await reject(id + "#generate", { prompt: "sky", complexity: "max" });
  }
});

it("GPT Image · gated formats have independent fields and fixed endpoints", async () => {
  for (const name of ["sunburst", "flare"]) {
    const id = "image.gpt-image-2-6-" + name;
    for (const scenario of ["gif", "gif_edit", "svg", "svg_edit", "markup"]) {
      const input = get(id).scenarios![scenario]!.example!;
      const address = id + "#" + scenario;
      const [call] = await valid(address, input);
      assert.equal(call!.url.pathname, "/v1/images/" + (scenario === "markup" || scenario.endsWith("_edit") ? "edits" : "generations"));
      if (scenario === "markup") {
        assert.equal(call!.body.markup.file_id, "file-annotation");
        await reject(address, { ...input, mask: { file_id: "file-mask" } });
      } else {
        assert.equal(call!.body.output_format, scenario.split("_")[0]);
        assert.ok(!("output_compression" in call!.body));
        if (scenario.startsWith("svg")) assert.equal(call!.body.n, 1);
        else assert.equal(call!.body.frame_count, 9);
        await reject(address, { ...input, output_compression: 80 });
      }
    }
    await reject(id + "#gif", { prompt: "sky", frame_count: 17 });
    await reject(id + "#svg", { prompt: "sky", n: 2 });
  }
});

it("DashScope · Qwen and Wan keep separate image and video parameters", async () => {
  for (const id of ["image.qwen-image-3", "image.qwen-image-3-pro"]) {
    const [post] = await valid(id, { messages, n: 6, enable_thinking: false, prompt_extend_mode: "direct", response_format: "b64_json" });
    assert.equal(post!.body.parameters.enable_thinking, false);
    assert.equal(post!.body.parameters.response_format, "b64_json");
    await reject(id, { messages: [{ role: "user", content: [...Array(4).fill({ image: out }), { text: "combine" }] }] });
  }
  await reject("image.wan-2-7-image", { messages, size: "4K" });
  await valid("image.wan-2-7-image-pro", { messages, size: "4K", color_palette: [
    { hex: "#FFFFFF", ratio: "50.00%" }, { hex: "#333333", ratio: "30.00%" }, { hex: "#777777", ratio: "20.00%" },
  ] });
  await valid("video.wan-2-7-i2v#extend", { media: [{ type: "first_clip", url: out }] });
  await reject("video.wan-2-7-i2v#extend", { media: [{ type: "first_frame", url: out }] });
  for (const id of ["video.wan-3-0-video", "video.wan-3-0-video-prime"]) {
    const file = { type: "file", url: out };
    const audio = { type: "reference_audio", url: out };
    const video = { type: "reference_video", url: out };
    await valid(id + "#text", { prompt: "sky", duration: 30, seed: -1, resolution: "480P", ratio: "21:9" });
    for (const duration of [0, 1, 31]) await reject(id + "#text", { prompt: "x", duration });
    for (const [item, max] of [[img, 10], [audio, 5], [video, 5]] as const) {
      await valid(id + "#reference", { media: Array(max).fill(item) });
      await reject(id + "#reference", { media: Array(max + 1).fill(item) });
    }
    await reject(id + "#reference", { media: [img, { type: "first_frame", url: out }] });
    await reject(id + "#document", { media: [file, { type: "link", url: out }] });
    await reject(id + "#document", { media: [file], prompt_extend: false });
    await reject(id + "#first_last_frame", { media: Array(2).fill({ type: "first_frame", url: out }) });
  }
});

it("Kling · version-specific settings and reference role isolation", async () => {
  for (const [name, duration, resolution] of [
    ["v3-turbo", 15, "1080p"], ["v4", 30, "4k"], ["v4-flash", 20, "720p"], ["v4-5-preview", 45, "1080p"],
  ] as const) {
    const address = "video.kling-" + name + "#text";
    await valid(address, { prompt: "spring", settings: { duration, resolution } });
    await reject(address, { prompt: "spring", settings: { duration: duration + 1 } });
    await reject(address, { prompt: "spring", settings: { duration: "5" } });
  }
  const input = Array.from({ length: 9 }, (_, i) => ({ type: "refer_image", id: "img" + i, url: out }));
  const p = { type: "prompt", text: "@img0" };
  await valid("video.kling-v4-5-preview#reference", { contents: [p, ...input] });
  await reject("video.kling-v4-5-preview#reference", { contents: [p, ...input, { type: "first_frame", url: out }] });
  await reject("video.kling-v4-flash#text", { prompt: "spring", settings: { resolution: "1080p" } });
});

it("MiniMax · frame roles, 12-file combined limit, variant ratios and resolutions", async () => {
  await valid("video.minimax-h3#last_frame", { content: [text, { ...ref, role: "last_frame" }], generate_audio: false });
  const audio = { type: "audio_url", role: "reference_audio", audio_url: { url: out } };
  const content = [text, ...Array(9).fill(ref), ...Array(3).fill(clip)];
  await valid("video.minimax-h3#reference", { content });
  await reject("video.minimax-h3#reference", { content: [...content, audio] });
  for (const variant of ["lite", "nc"]) {
    await reject("video.minimax-h3-" + variant + "#reference", { content: [text, ref], ratio: "adaptive" });
  }
  await reject("video.minimax-h3-highspeed#text", { content: [text], resolution: "2K", ratio: "16:9" });
  await reject("video.minimax-h3-mg#text", { content: [text], resolution: "480P", ratio: "16:9" });
  for (const variant of ["max", "max-turbo"]) {
    await reject("video.minimax-h3-" + variant + "#text", { content: [text], ratio: "1:1", duration: 4 });
    await valid("video.minimax-h3-" + variant + "#text", { content: [text], ratio: "1:1", resolution: "1080P", duration: 5 });
  }
});

it("Tripo · v3 input and separate mesh options", async () => {
  for (const id of ["model3d.tripo-v3-5", "model3d.tripo-p2"]) {
    const [post] = await valid(id + "#image", { file: { url: out }, texture_version: "S-v1.0-20261209", delight: false });
    assert.equal(post!.body.input, out);
    assert.ok(!("file" in post!.body));
    await reject(id + "#image", { file: {} });
    await reject(id + "#image", { file: { file_token: "file-example" } });
    const [token] = await valid(id + "#image", { file: { url: "file-example" }, enable_image_autofix: true, orientation: "align_image", export_uv: false });
    assert.equal(token!.body.input, "file-example");
    assert.equal(token!.body.export_uv, false);
    await reject(id + "#text", { prompt: "chair", orientation: "align_image" });
    await reject(id + "#text", { prompt: "chair", negative_prompt: "x".repeat(256) });
  }
  await valid("model3d.tripo-v3-5#text", { prompt: "pot", face_limit: 5_000_000, geometry_quality: "detailed", upscale: true });
  await reject("model3d.tripo-v3-5#text", { prompt: "pot", quad: true });
  await valid("model3d.tripo-p2#text", { prompt: "pot", quad: true, face_limit: 25000 });
  await reject("model3d.tripo-p2#text", { prompt: "pot", face_limit: 50001 });
});

it("ElevenLabs and SunoAPI.org · length, path, mode and control boundaries", async () => {
  for (const id of ["audio.elevenlabs-v4", "audio.elevenlabs-v4-turbo"]) {
    await reject(id, { voice_id: "v", text: "x".repeat(100001) });
    await reject(id, { voice_id: "../v", text: "short" });
    const [call] = await valid(id, { voice_id: "v", text: "short", apply_text_normalization: "on", output_format: "pcm_16000" });
    assert.equal(call!.body.apply_text_normalization, "on");
    assert.equal(call!.url.search, "?output_format=pcm_16000");
  }
  for (const id of ["audio.suno-v6", ...Object.keys(models).filter((n) => n.startsWith("audio.suno"))]) {
    const input = { style: "acoustic", instrumental: true, callBackUrl: callback };
    await valid(id + "#custom", { ...input, duration: 360, variety: 4 });
    await reject(id + "#custom", { ...input, title: "x".repeat(81) });
    await reject(id + "#simple", { ...input, prompt: "rain", duration: 30 });
    await reject(id + "#simple", { ...input, prompt: "x".repeat(3001) });
  }
});

it("SunoAPI.org · require attachments on new variants and avoid implicit MIDI model switching", async () => {
  for (const [id, model] of Object.entries(models).filter(([name]) => name.startsWith("audio.suno"))) {
    const base = { callBackUrl: callback };
    await reject(id + "#simple", { ...base, prompt: "rain" });
    const [post] = await valid(id + "#simple", { ...base, imageUrls: [out] });
    assert.deepEqual(post!.body.imageUrls, [out]);
    assert.ok(!("prompt" in post!.body));
    await reject(id + "#simple", { ...base, imageUrls: Array(6).fill(out) });
    await reject(id + "#custom", { ...base, style: "jazz", imageUrls: [out] });
    const midi = { ...base, midiUrls: [out] };
    if (model === "V6_MINI") await reject(id + "#simple", midi);
    else await valid(id + "#simple", midi);
  }
});
