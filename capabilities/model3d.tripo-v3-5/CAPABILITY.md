<!-- 由 async-exec build 从能力定义生成，请勿手改；改定义后重新运行 async-exec build -->

# model3d.tripo-v3-5

版本 `3` · 状态 `stable` · 标签 `model3d` `3d` `tripo3d`

Tripo3D v3.5-20261108（OpenAPI v3 官方直连）：支持文生 3D（text）与图生 3D（image），生成带 PBR 材质的 GLB 模型及渲染预览图。异步任务（带 0–100 进度）；模型下载链接通常 5 分钟内有效（服务端保留 7 天），请及时转存。

## 场景

| 地址 | 说明 | 何时用 | 必填 | 固定值 |
|---|---|---|---|---|
| `model3d.tripo-v3-5#text` | 文生 3D（POST /generation/text-to-model）。 | 没有参考图、凭文字描述生成 3D 模型时用；有参考图时用 image 场景。 | `prompt` | `_endpoint: "text-to-model"` |
| `model3d.tripo-v3-5#image` | 图生 3D（POST /generation/image-to-model）。 | 基于单张参考图片（PNG/JPG/WebP）重建 3D 模型时用。 | `file` | `_endpoint: "image-to-model"` |

### text

文生 3D（POST /generation/text-to-model）。

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `auto_size` | boolean |  | 按真实世界尺寸自动缩放，单位为米。 |
| `export_uv` | boolean |  | 生成时展开 UV。 |
| `export_orientation` | enum: "+x" \| "-x" \| "-y" \| "+y" |  | 导出朝向，后续还有模型处理时建议省略。 |
| `texture` | boolean |  | 是否生成贴图，缺省 true。 |
| `pbr` | boolean |  | 是否生成 PBR 材质（金属度/粗糙度/法线），缺省 true。 |
| `texture_quality` | enum: "fast" \| "standard" \| "detailed" \| "extreme" |  | 贴图质量档位：fast / standard / detailed / extreme。 |
| `texture_version` | enum: "v3.5-20260815" \| "S-v1.0-20261209" |  | 独立贴图版本。S 版本只支持 standard。 |
| `delight` | boolean |  | 是否去除参考图的烘焙光照。 |
| `upscale` | boolean |  | H3.5 在建模前放大低分辨率输入。 |
| `geometry_quality` | enum: "standard" \| "detailed" |  | 几何质量，detailed 提升面数上限并额外计费。 |
| `face_limit` | integer |  | 标准最多 200 万三角面，detailed 最多 500 万。 |
| `model_seed` | integer |  | 几何生成随机种子（可选）。 |
| `texture_seed` | integer |  | 贴图生成随机种子（可选）。 |
| `negative_prompt` | string |  | 负向提示词，最多 255 字符。 |
| `image_seed` | integer |  | 内部文生图阶段的随机种子。 |
| `prompt` | string | 是 | 3D 模型文字描述（必填，≤1024 字符）。 |

示例：

```json
{
  "prompt": "A minimalist wooden cube stool",
  "texture": true,
  "pbr": true,
  "texture_quality": "standard"
}
```

### image

图生 3D（POST /generation/image-to-model）。

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `auto_size` | boolean |  | 按真实世界尺寸自动缩放，单位为米。 |
| `export_uv` | boolean |  | 生成时展开 UV。 |
| `export_orientation` | enum: "+x" \| "-x" \| "-y" \| "+y" |  | 导出朝向，后续还有模型处理时建议省略。 |
| `texture` | boolean |  | 是否生成贴图，缺省 true。 |
| `pbr` | boolean |  | 是否生成 PBR 材质（金属度/粗糙度/法线），缺省 true。 |
| `texture_quality` | enum: "fast" \| "standard" \| "detailed" \| "extreme" |  | 贴图质量档位：fast / standard / detailed / extreme。 |
| `texture_version` | enum: "v3.5-20260815" \| "S-v1.0-20261209" |  | 独立贴图版本。S 版本只支持 standard。 |
| `delight` | boolean |  | 是否去除参考图的烘焙光照。 |
| `upscale` | boolean |  | H3.5 在建模前放大低分辨率输入。 |
| `geometry_quality` | enum: "standard" \| "detailed" |  | 几何质量，detailed 提升面数上限并额外计费。 |
| `face_limit` | integer |  | 标准最多 200 万三角面，detailed 最多 500 万。 |
| `model_seed` | integer |  | 几何生成随机种子（可选）。 |
| `texture_seed` | integer |  | 贴图生成随机种子（可选）。 |
| `enable_image_autofix` | boolean |  | 生成前尝试修复输入图片。 |
| `orientation` | enum: "default" \| "align_image" |  | 自动定向或对齐输入视角，开启贴图时生效。 |
| `texture_alignment` | enum: "original_image" \| "geometry" |  | 贴图对齐方式：original_image（优先贴合原图）或 geometry（优先贴合几何结构）。 |
| `file` | object | 是 | 保留 file.url 入口。v3 会将该字符串发到 input，可填 URL、上传令牌或同站点图像任务 ID。 |

示例：

```json
{
  "file": {
    "url": "https://example.com/chair.png"
  },
  "texture": true,
  "pbr": true,
  "texture_quality": "standard"
}
```

## 密钥

值永远不在定义里，只在发请求时从 SecretProvider 取。

| 名称 | 必填 | 说明 |
|---|---|---|
| `TRIPO_API_KEY` | 是 | Tripo3D API Key（Bearer token，tsk_ 开头）。 |

## 部署配置

| 名称 | 类型 | 缺省 | 说明 |
|---|---|---|---|
| `BASE_URL` | string | `https://openapi.tripo3d.com/v3` | Tripo OpenAPI v3 的 base URL（含 /v3，不带结尾斜杠；中国站默认 https://openapi.tripo3d.com/v3，国际站可覆盖为 https://openapi.tripo3d.ai/v3）。 |

## 规则

| 规则 | 范围 | 谁保证 | 验证 |
|---|---|---|---|
| 图生模型使用 v3 的字符串 input。上传令牌或已有任务 ID 也放在 file.url，不能单独传 file.file_token。 | 场景 image；字段 file | SDK（提交时校验） |  |
| 标准几何上限 200 万面，detailed 上限 500 万面。S 贴图仅支持 standard。 | 全部 | 上游（可能计费） |  |

## 错误目录

错误目录只做说明，不改变错误码、状态与重试逻辑。按声明顺序匹配，第一个命中的生效。

| id | 匹配 | 范围 | 建议动作 | 说明 |
|---|---|---|---|---|
| `invalid-image` | contains "input image URL is not accessible" | 全部 | `fix_input` | 参考图片无法访问：确认 file.url 公网可达，或改用 Tripo 上传接口取得 file_token。 |
| `invalid-parameter` | status 400 · contains "1004" | 全部 | `fix_input` | 请求参数不合法（code 1004）：检查 prompt、file、texture_quality 或 face_limit。 |
| `insufficient-credits` | regex /2010\|insufficient.*credit\|balance/ | 全部 | `ask_user` 不要重提 | Tripo3D 账户积分不足，请先充值。 |
| `content-policy` | regex /banned\|moderation\|content.*policy/ | 全部 | `fix_input` | 输入内容未通过安全审核，请修改提示词或参考图。 |
| `rate-limited` | status 429 | 全部 | `wait` | 触发 Tripo3D 限流或并发上限。SDK 已退避重试，仍失败请稍后再试。 |
| `auth` | status 401/403 | 全部 | `ask_user` | TRIPO_API_KEY 无效或与站点（.com / .ai）不匹配。 |
| `outcome-unknown` | status 500/502/503/504 | 全部 |  | 结果不明：任务可能已冻结积分并排队执行，请核对后再用 resolve() 结单。 |

## 验证状态

最近验证：**2026-12-03**

直连 Tripo OpenAPI v3（openapi.tripo3d.com/v3）实测通过：text 场景（v3.5-20261108、texture=true、pbr=true、texture_quality=fast，约 183s 完成，credits_consumed=20），轮询返回 progress 0–100 及 output.model_url / rendered_image_url / generated_image_url；零费用探测确认 texture_quality 允许 fast/standard/detailed/extreme、image 场景不可访问 URL 返回 HTTP 400 code=1004。未实测：image 场景付费生成、face_limit、geometry_quality、standard/detailed/extreme 贴图档位。

证据：

- `capabilities/model3d.tripo-v3-5/fixtures/poll-succeeded.json`
- `test/tripo.test.ts`

## 自定义字段（`x-`）

由开发者自行定义，SDK 原样保留、不解释。

- `x-billing`：`{"paid":true,"unit":"credit","notes":["按模型版本与贴图档位消耗积分，失败任务冻结积分自动退回"]}`
- `x-model`：`"v3.5-20261108"`
