<!-- 由 async-exec build 从能力定义生成，请勿手改；改定义后重新运行 async-exec build -->

# image.gpt-image-2-6-sunburst

版本 `4` · 状态 `stable` · 标签 `image` `openai` `gpt-image`

GPT Image 2.6 Sunburst（OpenAI 官方直连，高精度旗舰版本，适合复杂细节与精细编辑）：文生图（/images/generations）与图生图/编辑（/images/edits，JSON 传图，最多 16 张参考图，可选蒙版）。支持标注编辑，以及需项目权限的 GIF 和 SVG。同步返回 data[].b64_json，不支持 response_format=url。

## 场景

| 地址 | 说明 | 何时用 | 必填 | 固定值 |
|---|---|---|---|---|
| `image.gpt-image-2-6-sunburst#generate` | 文生图：通过 POST /images/generations 凭提示词生成图片。 | 没有参考图、纯文字生图时用。需要参考已有图片或局部重绘时用 edit。 | `prompt` | `_endpoint: "generations"` |
| `image.gpt-image-2-6-sunburst#edit` | 图生图 / 编辑：通过 POST /images/edits（JSON）基于 1–16 张参考图编辑或融合。 | 需要修改已有图片、融合多张参考图，或配合透明 PNG mask 局部重绘时用。 | `prompt` `images` | `_endpoint: "edits"` |
| `image.gpt-image-2-6-sunburst#markup` | 用透明 PNG 标注引导编辑 | 在第一张参考图上叠加标注指示修改位置，不能与 mask 混用。 | `prompt` `images` `markup` | `_endpoint: "edits"` |
| `image.gpt-image-2-6-sunburst#gif` | 文生动态 GIF（需要项目权限）。 | 需要循环动图，参考图须为静态图。 | `prompt` | `_endpoint: "generations"` `output_format: "gif"` |
| `image.gpt-image-2-6-sunburst#gif_edit` | 参考图生成动态 GIF（需要项目权限）。 | 需要循环动图，参考图须为静态图。 | `prompt` `images` | `_endpoint: "edits"` `output_format: "gif"` |
| `image.gpt-image-2-6-sunburst#svg` | 文生矢量 SVG（需要项目权限）。 | 需要可编辑矢量图，输入为栅格图。 | `prompt` | `_endpoint: "generations"` `output_format: "svg"` `n: 1` |
| `image.gpt-image-2-6-sunburst#svg_edit` | 参考图生成矢量 SVG（需要项目权限）。 | 需要可编辑矢量图，输入为栅格图。 | `prompt` `images` | `_endpoint: "edits"` `output_format: "svg"` `n: 1` |

### generate

文生图：通过 POST /images/generations 凭提示词生成图片。

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `prompt` | string | 是 | 图片生成或编辑的文字描述（必填，最多 32000 字符）。 |
| `size` | string (pattern) |  | 输出尺寸：`auto`（缺省）或自定义 `宽x高`（如 `1024x1024`、`1536x1024`）。自定义宽高必须均为 16 的倍数、单边 ≤ 3840、长短边比 ≤ 3:1、总像素 655360–8294400。 |
| `quality` | enum: "low" \| "medium" \| "high" \| "xhigh" \| "max" \| "auto" |  | 生成质量，缺省 auto。质量越高耗时与 token 费用越高。 |
| `complexity` | enum: "low" \| "medium" \| "high" |  | 构图规划的计算量，与渲染质量 quality 独立。 |
| `background` | enum: "auto" \| "opaque" \| "transparent" |  | 背景透明度，缺省 auto。设 transparent 时 output_format 不能是 jpeg（需 png 或 webp）。 |
| `output_format` | enum: "png" \| "jpeg" \| "webp" |  | 输出图片格式，缺省 png。 |
| `output_compression` | integer |  | 压缩率 0–100，仅 output_format 为 jpeg 或 webp 时有效。 |
| `n` | integer |  | 单次生成图片张数 1–10，缺省 1。 |
| `moderation` | enum: "auto" \| "low" |  | 内容审查严格度，缺省 auto。 |
| `user` | string |  | 终端用户标识（兼容字段），建议传哈希后的用户 ID。 |
| `safety_identifier` | string |  | 终端用户固定安全标识（≤128 字符，建议哈希值）。 |

检查：

- `pixelArea` `size`：像素 655360–8294400，宽高比 0.3333333333333333–3

示例：

```json
{
  "prompt": "一只极简风格的红色陶瓷马克杯放在白色桌面上，棚拍柔光",
  "size": "1024x1024",
  "quality": "xhigh",
  "complexity": "medium",
  "output_format": "png"
}
```

### edit

图生图 / 编辑：通过 POST /images/edits（JSON）基于 1–16 张参考图编辑或融合。

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `prompt` | string | 是 | 图片生成或编辑的文字描述（必填，最多 32000 字符）。 |
| `size` | string (pattern) |  | 输出尺寸：`auto`（缺省）或自定义 `宽x高`（如 `1024x1024`、`1536x1024`）。自定义宽高必须均为 16 的倍数、单边 ≤ 3840、长短边比 ≤ 3:1、总像素 655360–8294400。 |
| `quality` | enum: "low" \| "medium" \| "high" \| "xhigh" \| "max" \| "auto" |  | 生成质量，缺省 auto。质量越高耗时与 token 费用越高。 |
| `complexity` | enum: "low" \| "medium" \| "high" |  | 构图规划的计算量，与渲染质量 quality 独立。 |
| `background` | enum: "auto" \| "opaque" \| "transparent" |  | 背景透明度，缺省 auto。设 transparent 时 output_format 不能是 jpeg（需 png 或 webp）。 |
| `output_format` | enum: "png" \| "jpeg" \| "webp" |  | 输出图片格式，缺省 png。 |
| `output_compression` | integer |  | 压缩率 0–100，仅 output_format 为 jpeg 或 webp 时有效。 |
| `n` | integer |  | 单次生成图片张数 1–10，缺省 1。 |
| `moderation` | enum: "auto" \| "low" |  | 内容审查严格度，缺省 auto。 |
| `user` | string |  | 终端用户标识（兼容字段），建议传哈希后的用户 ID。 |
| `safety_identifier` | string |  | 终端用户固定安全标识（≤128 字符，建议哈希值）。 |
| `images` | array | 是 | 1–16 张参考图，每项提供 image_url（公网 URL 或 data URL）或 file_id。 |
| `mask` |  |  | 可选蒙版图片（image_url 或 file_id，带透明通道的 PNG，透明区域表示重绘区域，尺寸须与主图一致）。 |

检查：

- `pixelArea` `size`：像素 655360–8294400，宽高比 0.3333333333333333–3

示例：

```json
{
  "prompt": "把汽车车身颜色改成哑光黑，保持背景和光影不变",
  "images": [
    {
      "image_url": "https://example.com/car.png"
    }
  ],
  "size": "1024x1024",
  "quality": "medium"
}
```

### markup

用透明 PNG 标注引导编辑

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `prompt` | string | 是 | 图片生成或编辑的文字描述（必填，最多 32000 字符）。 |
| `size` | string (pattern) |  | 输出尺寸：`auto`（缺省）或自定义 `宽x高`（如 `1024x1024`、`1536x1024`）。自定义宽高必须均为 16 的倍数、单边 ≤ 3840、长短边比 ≤ 3:1、总像素 655360–8294400。 |
| `quality` | enum: "low" \| "medium" \| "high" \| "xhigh" \| "max" \| "auto" |  | 生成质量，缺省 auto。质量越高耗时与 token 费用越高。 |
| `complexity` | enum: "low" \| "medium" \| "high" |  | 构图规划的计算量，与渲染质量 quality 独立。 |
| `background` | enum: "auto" \| "opaque" \| "transparent" |  | 背景透明度，缺省 auto。设 transparent 时 output_format 不能是 jpeg（需 png 或 webp）。 |
| `output_format` | enum: "png" \| "jpeg" \| "webp" |  | 输出图片格式，缺省 png。 |
| `output_compression` | integer |  | 压缩率 0–100，仅 output_format 为 jpeg 或 webp 时有效。 |
| `n` | integer |  | 单次生成图片张数 1–10，缺省 1。 |
| `moderation` | enum: "auto" \| "low" |  | 内容审查严格度，缺省 auto。 |
| `user` | string |  | 终端用户标识（兼容字段），建议传哈希后的用户 ID。 |
| `safety_identifier` | string |  | 终端用户固定安全标识（≤128 字符，建议哈希值）。 |
| `images` | array | 是 | 1–16 张参考图，每项提供 image_url（公网 URL 或 data URL）或 file_id。 |
| `markup` |  | 是 | 与第一张图方向校正后尺寸相同、包含透明像素的 PNG。 |

检查：

- `pixelArea` `size`：像素 655360–8294400，宽高比 0.3333333333333333–3

示例：

```json
{
  "prompt": "把圈选的椅子改成蓝色",
  "images": [
    {
      "file_id": "file-chair"
    }
  ],
  "markup": {
    "file_id": "file-annotation"
  }
}
```

### gif

文生动态 GIF（需要项目权限）。

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `prompt` | string | 是 | 图片生成或编辑的文字描述（必填，最多 32000 字符）。 |
| `size` | string (pattern) |  | 输出尺寸：`auto`（缺省）或自定义 `宽x高`（如 `1024x1024`、`1536x1024`）。自定义宽高必须均为 16 的倍数、单边 ≤ 3840、长短边比 ≤ 3:1、总像素 655360–8294400。 |
| `quality` | enum: "low" \| "medium" \| "high" \| "xhigh" \| "max" \| "auto" |  | 生成质量，缺省 auto。质量越高耗时与 token 费用越高。 |
| `complexity` | enum: "low" \| "medium" \| "high" |  | 构图规划的计算量，与渲染质量 quality 独立。 |
| `n` | integer |  | 单次生成图片张数 1–10，缺省 1。 |
| `moderation` | enum: "auto" \| "low" |  | 内容审查严格度，缺省 auto。 |
| `user` | string |  | 终端用户标识（兼容字段），建议传哈希后的用户 ID。 |
| `safety_identifier` | string |  | 终端用户固定安全标识（≤128 字符，建议哈希值）。 |
| `frame_count` | integer |  | 帧数，缺省 9。 |
| `frame_duration_ms` | integer |  | 单帧毫秒数，缺省 200，按 10 毫秒取整。 |

示例：

```json
{
  "prompt": "一颗星星循环闪烁",
  "frame_count": 9,
  "frame_duration_ms": 200
}
```

### gif_edit

参考图生成动态 GIF（需要项目权限）。

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `prompt` | string | 是 | 图片生成或编辑的文字描述（必填，最多 32000 字符）。 |
| `size` | string (pattern) |  | 输出尺寸：`auto`（缺省）或自定义 `宽x高`（如 `1024x1024`、`1536x1024`）。自定义宽高必须均为 16 的倍数、单边 ≤ 3840、长短边比 ≤ 3:1、总像素 655360–8294400。 |
| `quality` | enum: "low" \| "medium" \| "high" \| "xhigh" \| "max" \| "auto" |  | 生成质量，缺省 auto。质量越高耗时与 token 费用越高。 |
| `complexity` | enum: "low" \| "medium" \| "high" |  | 构图规划的计算量，与渲染质量 quality 独立。 |
| `n` | integer |  | 单次生成图片张数 1–10，缺省 1。 |
| `moderation` | enum: "auto" \| "low" |  | 内容审查严格度，缺省 auto。 |
| `user` | string |  | 终端用户标识（兼容字段），建议传哈希后的用户 ID。 |
| `safety_identifier` | string |  | 终端用户固定安全标识（≤128 字符，建议哈希值）。 |
| `images` | array | 是 | 1–16 张参考图，每项提供 image_url（公网 URL 或 data URL）或 file_id。 |
| `frame_count` | integer |  | 帧数，缺省 9。 |
| `frame_duration_ms` | integer |  | 单帧毫秒数，缺省 200，按 10 毫秒取整。 |

示例：

```json
{
  "prompt": "一颗星星循环闪烁",
  "images": [
    {
      "image_url": "https://example.com/icon.png"
    }
  ],
  "frame_count": 9,
  "frame_duration_ms": 200
}
```

### svg

文生矢量 SVG（需要项目权限）。

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `prompt` | string | 是 | 图片生成或编辑的文字描述（必填，最多 32000 字符）。 |
| `size` | string (pattern) |  | 输出尺寸：`auto`（缺省）或自定义 `宽x高`（如 `1024x1024`、`1536x1024`）。自定义宽高必须均为 16 的倍数、单边 ≤ 3840、长短边比 ≤ 3:1、总像素 655360–8294400。 |
| `quality` | enum: "low" \| "medium" \| "high" \| "xhigh" \| "max" \| "auto" |  | 生成质量，缺省 auto。质量越高耗时与 token 费用越高。 |
| `complexity` | enum: "low" \| "medium" \| "high" |  | 构图规划的计算量，与渲染质量 quality 独立。 |
| `moderation` | enum: "auto" \| "low" |  | 内容审查严格度，缺省 auto。 |
| `user` | string |  | 终端用户标识（兼容字段），建议传哈希后的用户 ID。 |
| `safety_identifier` | string |  | 终端用户固定安全标识（≤128 字符，建议哈希值）。 |
| `svg` | object |  | 仅项目开启 SVG 作者模型选择时提供。 |

示例：

```json
{
  "prompt": "双色山峰图标，轮廓清晰"
}
```

### svg_edit

参考图生成矢量 SVG（需要项目权限）。

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `prompt` | string | 是 | 图片生成或编辑的文字描述（必填，最多 32000 字符）。 |
| `size` | string (pattern) |  | 输出尺寸：`auto`（缺省）或自定义 `宽x高`（如 `1024x1024`、`1536x1024`）。自定义宽高必须均为 16 的倍数、单边 ≤ 3840、长短边比 ≤ 3:1、总像素 655360–8294400。 |
| `quality` | enum: "low" \| "medium" \| "high" \| "xhigh" \| "max" \| "auto" |  | 生成质量，缺省 auto。质量越高耗时与 token 费用越高。 |
| `complexity` | enum: "low" \| "medium" \| "high" |  | 构图规划的计算量，与渲染质量 quality 独立。 |
| `moderation` | enum: "auto" \| "low" |  | 内容审查严格度，缺省 auto。 |
| `user` | string |  | 终端用户标识（兼容字段），建议传哈希后的用户 ID。 |
| `safety_identifier` | string |  | 终端用户固定安全标识（≤128 字符，建议哈希值）。 |
| `images` | array | 是 | 1–16 张参考图，每项提供 image_url（公网 URL 或 data URL）或 file_id。 |
| `svg` | object |  | 仅项目开启 SVG 作者模型选择时提供。 |

示例：

```json
{
  "prompt": "双色山峰图标，轮廓清晰",
  "images": [
    {
      "image_url": "https://example.com/icon.png"
    }
  ]
}
```

## 密钥

值永远不在定义里，只在发请求时从 SecretProvider 取。

| 名称 | 必填 | 说明 |
|---|---|---|
| `OPENAI_API_KEY` | 是 | OpenAI API Key（Bearer token），需开通对应 GPT Image 2.6 模型权限。 |

## 部署配置

| 名称 | 类型 | 缺省 | 说明 |
|---|---|---|---|
| `BASE_URL` | string | `https://api.openai.com/v1` | OpenAI API 的 base URL（含 /v1，不带结尾斜杠）。走自建代理时覆盖。 |

## 规则

| 规则 | 范围 | 谁保证 | 验证 |
|---|---|---|---|
| GIF 和 SVG 需要相应项目权限。GIF 帧数、尺寸和份数共享像素预算。SVG 仅单份。标注和硬蒙版互斥。 | 全部 | 上游（可能计费） |  |
| 2.6 两款均支持 xhigh、max 质量和独立的 complexity。编辑输入和蒙版各选 image_url 或 file_id。 | 全部 | SDK（提交时校验） |  |
| 自定义 size 的总像素在 655360–8294400 之间、长短边比不超过 3:1（SDK 通过 pixelArea 预检）；此外宽和高必须都是 16 的倍数且单边 ≤ 3840（由上游检查）。 | 场景 generate、edit、markup；字段 size | SDK（提交时校验） | 2026-12-03 |
| background=transparent 时 output_format 不能是 jpeg（上游会报错 invalid_transparent_background_output_format），请用 png 或 webp。 | 场景 generate、edit、markup；字段 background、output_format | 上游（可能计费） | 2026-12-03 |
| GPT Image 2.6 固定返回 b64_json，不支持 response_format（传了报 unknown_parameter），也不支持 input_fidelity（传了报 invalid_input_fidelity_model）；这两个字段不在 Schema 中，传了会被本地拒绝。 | 全部 | SDK（提交时校验） | 2026-12-03 |
| 本地二进制上传（multipart/form-data）与流式部分图（stream / partial_images）暂未纳入本定义；edit 场景使用 JSON 方式传入公网 URL、data URL 或 file_id。 | 全部 | 仅说明 |  |

## 错误目录

错误目录只做说明，不改变错误码、状态与重试逻辑。按声明顺序匹配，第一个命中的生效。

| id | 匹配 | 范围 | 建议动作 | 说明 |
|---|---|---|---|---|
| `transparent-jpeg` | contains "invalid_transparent_background_output_format" | 全部 | `fix_input` | 透明背景不支持 jpeg 输出：把 output_format 改为 png 或 webp（或不传使用默认 png）。 |
| `invalid-image` | regex /Failed to download file\|invalid_image/ | 全部 | `fix_input` | 参考图或蒙版无法下载/解析：确认 URL 公网可访问，或改用 data:image/png;base64,... 格式。 |
| `content-policy` | regex /moderation_blocked\|content_policy_violation\|safety_system/ | 全部 | `fix_input` | 提示词或参考图触发 OpenAI 内容安全审核。调整提示词或素材后再试。 |
| `insufficient-quota` | status 429 · contains "insufficient_quota" | 全部 | `ask_user` 不要重提 | OpenAI 账户余额或配额不足，重试不会成功。请先充值或调整额度上限。 |
| `rate-limited` | status 429 | 全部 | `wait` | 触发 OpenAI 限流（RPM / IPM）。SDK 已按 Retry-After 退避，仍失败请稍后再试。 |
| `auth` | status 401/403 | 全部 | `ask_user` | OPENAI_API_KEY 无效、过期，或当前组织未通过验证/无权访问该模型。 |
| `outcome-unknown` | status 500/502/503/504 | 全部 |  | 结果不明：上游可能已经出图并计费。不要自动重发，请先在 OpenAI 控制台核对用量后再用 resolve() 结单。 |

## 验证状态

最近验证：**2026-12-03**

直连 OpenAI 官方接口实测通过：generate（1024x1024、quality=low、png，约 14.3s）；零费用探测确认 /images/edits JSON 路径、quality/background/moderation/n 枚举、size 边界（16px 对齐、单边 ≤3840、长短边比 ≤3:1、最小像素预算）以及 input_fidelity/response_format 均被上游拒绝。未实测：edit 付费出图（同系 2.6-flare 已实测）、mask 局部重绘、transparent 背景、jpeg/webp 压缩、多图输入与 n>1。

证据：

- `capabilities/image.gpt-image-2-6-sunburst/fixtures/generate.json`
- `capabilities/image.gpt-image-2-6-sunburst/fixtures/error-download.json`
- `test/openai-image.test.ts`

## 自定义字段（`x-`）

由开发者自行定义，SDK 原样保留、不解释。

- `x-billing`：`{"paid":true,"unit":"token","notes":["按输入文本/图像 token 与输出图像 token 计费，详见 usage 字段"]}`
- `x-model`：`"gpt-image-2.6-sunburst"`
