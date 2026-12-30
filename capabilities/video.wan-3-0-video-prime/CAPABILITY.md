<!-- 由 async-exec build 从能力定义生成，请勿手改；改定义后重新运行 async-exec build -->

# video.wan-3-0-video-prime

版本 `1` · 状态 `experimental` · 标签 `video` `wan` `dashscope` `aliyun`

wan3.0-video-prime 百炼异步视频生成，支持首尾帧、全能参考、按提示词编辑或延长视频。按秒计费，链接有效期 24 小时。

## 场景

| 地址 | 说明 | 何时用 | 必填 | 固定值 |
|---|---|---|---|---|
| `video.wan-3-0-video-prime#text` | 文生视频 | 仅有文字描述。 | `prompt` | — |
| `video.wan-3-0-video-prime#first_frame` | 首帧生视频 | 固定起始图。 | `media` | — |
| `video.wan-3-0-video-prime#first_last_frame` | 首尾帧生视频 | 固定起始图与结束图。 | `media` | — |
| `video.wan-3-0-video-prime#reference` | 图片、音频、视频参考，含视频编辑与延长 | 按提示词引用素材或修改、续写视频。 | `media` | — |
| `video.wan-3-0-video-prime#document` | 文件或公开网页参考 | 用一个文件或网页辅助生成，可以另加图、视频或音频参考。 | `media` | `prompt_extend: true` |

### text

文生视频

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `resolution` | enum: "480P" \| "720P" \| "1080P" |  | 分辨率，缺省 1080P。 |
| `ratio` | enum: "adaptive" \| "21:9" \| "16:9" \| "4:3" \| "1:1" \| "3:4" \| "9:16" |  | 画幅，缺省 adaptive。 |
| `duration` | enum: -1 \| 2 \| 3 \| 4 \| 5 \| 6 \| 7 \| 8 \| 9 \| 10 \| 11 \| 12 \| 13 \| 14 \| 15 \| 16 \| 17 \| 18 \| 19 \| 20 \| 21 \| 22 \| 23 \| 24 \| 25 \| 26 \| 27 \| 28 \| 29 \| 30 |  | 2–30 秒，缺省 5，-1 智能时长。输入视频与输出合计不超过 30 秒。 |
| `audio` | boolean |  | 是否输出音轨，缺省 true，关闭不减价。 |
| `prompt_extend` | boolean |  | 是否智能改写，缺省 true。 |
| `seed` | integer |  | 随机种子，-1 自动选择。 |
| `watermark` | boolean |  | 是否添加水印。 |
| `prompt` | string | 是 | 中英文提示词，可用图1、视频1、音频1按类别引用素材。 |

示例：

```json
{
  "prompt": "延时摄影，山间云雾消散",
  "duration": 5,
  "resolution": "720P"
}
```

### first_frame

首帧生视频

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `resolution` | enum: "480P" \| "720P" \| "1080P" |  | 分辨率，缺省 1080P。 |
| `ratio` | enum: "adaptive" \| "21:9" \| "16:9" \| "4:3" \| "1:1" \| "3:4" \| "9:16" |  | 画幅，缺省 adaptive。 |
| `duration` | enum: -1 \| 2 \| 3 \| 4 \| 5 \| 6 \| 7 \| 8 \| 9 \| 10 \| 11 \| 12 \| 13 \| 14 \| 15 \| 16 \| 17 \| 18 \| 19 \| 20 \| 21 \| 22 \| 23 \| 24 \| 25 \| 26 \| 27 \| 28 \| 29 \| 30 |  | 2–30 秒，缺省 5，-1 智能时长。输入视频与输出合计不超过 30 秒。 |
| `audio` | boolean |  | 是否输出音轨，缺省 true，关闭不减价。 |
| `prompt_extend` | boolean |  | 是否智能改写，缺省 true。 |
| `seed` | integer |  | 随机种子，-1 自动选择。 |
| `watermark` | boolean |  | 是否添加水印。 |
| `prompt` | string |  | 中英文提示词，可用图1、视频1、音频1按类别引用素材。 |
| `media` | array | 是 | 按引用顺序提供素材，帧与参考素材互斥。 |

示例：

```json
{
  "media": [
    {
      "type": "first_frame",
      "url": "https://example.com/bud.png"
    }
  ],
  "prompt": "花苞缓缓开放"
}
```

### first_last_frame

首尾帧生视频

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `resolution` | enum: "480P" \| "720P" \| "1080P" |  | 分辨率，缺省 1080P。 |
| `ratio` | enum: "adaptive" \| "21:9" \| "16:9" \| "4:3" \| "1:1" \| "3:4" \| "9:16" |  | 画幅，缺省 adaptive。 |
| `duration` | enum: -1 \| 2 \| 3 \| 4 \| 5 \| 6 \| 7 \| 8 \| 9 \| 10 \| 11 \| 12 \| 13 \| 14 \| 15 \| 16 \| 17 \| 18 \| 19 \| 20 \| 21 \| 22 \| 23 \| 24 \| 25 \| 26 \| 27 \| 28 \| 29 \| 30 |  | 2–30 秒，缺省 5，-1 智能时长。输入视频与输出合计不超过 30 秒。 |
| `audio` | boolean |  | 是否输出音轨，缺省 true，关闭不减价。 |
| `prompt_extend` | boolean |  | 是否智能改写，缺省 true。 |
| `seed` | integer |  | 随机种子，-1 自动选择。 |
| `watermark` | boolean |  | 是否添加水印。 |
| `prompt` | string |  | 中英文提示词，可用图1、视频1、音频1按类别引用素材。 |
| `media` | array | 是 | 按引用顺序提供素材，帧与参考素材互斥。 |

检查：

- `count` `media`：first_frame 1–1 个
- `count` `media`：last_frame 1–1 个

示例：

```json
{
  "media": [
    {
      "type": "first_frame",
      "url": "https://example.com/bud.png"
    },
    {
      "type": "last_frame",
      "url": "https://example.com/bloom.png"
    }
  ]
}
```

### reference

图片、音频、视频参考，含视频编辑与延长

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `resolution` | enum: "480P" \| "720P" \| "1080P" |  | 分辨率，缺省 1080P。 |
| `ratio` | enum: "adaptive" \| "21:9" \| "16:9" \| "4:3" \| "1:1" \| "3:4" \| "9:16" |  | 画幅，缺省 adaptive。 |
| `duration` | enum: -1 \| 2 \| 3 \| 4 \| 5 \| 6 \| 7 \| 8 \| 9 \| 10 \| 11 \| 12 \| 13 \| 14 \| 15 \| 16 \| 17 \| 18 \| 19 \| 20 \| 21 \| 22 \| 23 \| 24 \| 25 \| 26 \| 27 \| 28 \| 29 \| 30 |  | 2–30 秒，缺省 5，-1 智能时长。输入视频与输出合计不超过 30 秒。 |
| `audio` | boolean |  | 是否输出音轨，缺省 true，关闭不减价。 |
| `prompt_extend` | boolean |  | 是否智能改写，缺省 true。 |
| `seed` | integer |  | 随机种子，-1 自动选择。 |
| `watermark` | boolean |  | 是否添加水印。 |
| `prompt` | string |  | 中英文提示词，可用图1、视频1、音频1按类别引用素材。 |
| `media` | array | 是 | 按引用顺序提供素材，帧与参考素材互斥。 |

检查：

- `count` `media`：reference_image 0–10 个
- `count` `media`：reference_video 0–5 个
- `count` `media`：reference_audio 0–5 个

示例：

```json
{
  "prompt": "延长视频1，镜头拉远",
  "media": [
    {
      "type": "reference_video",
      "url": "https://example.com/hill.mp4"
    }
  ],
  "duration": -1
}
```

### document

文件或公开网页参考

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `resolution` | enum: "480P" \| "720P" \| "1080P" |  | 分辨率，缺省 1080P。 |
| `ratio` | enum: "adaptive" \| "21:9" \| "16:9" \| "4:3" \| "1:1" \| "3:4" \| "9:16" |  | 画幅，缺省 adaptive。 |
| `duration` | enum: -1 \| 2 \| 3 \| 4 \| 5 \| 6 \| 7 \| 8 \| 9 \| 10 \| 11 \| 12 \| 13 \| 14 \| 15 \| 16 \| 17 \| 18 \| 19 \| 20 \| 21 \| 22 \| 23 \| 24 \| 25 \| 26 \| 27 \| 28 \| 29 \| 30 |  | 2–30 秒，缺省 5，-1 智能时长。输入视频与输出合计不超过 30 秒。 |
| `audio` | boolean |  | 是否输出音轨，缺省 true，关闭不减价。 |
| `seed` | integer |  | 随机种子，-1 自动选择。 |
| `watermark` | boolean |  | 是否添加水印。 |
| `prompt` | string |  | 中英文提示词，可用图1、视频1、音频1按类别引用素材。 |
| `media` | array | 是 | 按引用顺序提供素材，帧与参考素材互斥。 |

检查：

- `count` `media`：reference_image 0–10 个
- `count` `media`：reference_video 0–5 个
- `count` `media`：reference_audio 0–5 个
- `count` `media`：file,link 1–1 个

示例：

```json
{
  "media": [
    {
      "type": "file",
      "url": "https://example.com/story.pdf"
    }
  ],
  "prompt": "改编为短片"
}
```

## 密钥

值永远不在定义里，只在发请求时从 SecretProvider 取。

| 名称 | 必填 | 说明 |
|---|---|---|
| `DASHSCOPE_API_KEY` | 是 | 与业务空间及地域匹配的百炼密钥。 |

## 部署配置

| 名称 | 类型 | 缺省 | 说明 |
|---|---|---|---|
| `BASE_URL` | string | `https://dashscope.aliyuncs.com/api/v1` | 百炼根地址含 /api/v1，可覆盖为同地域业务空间专属域名。 |

## 规则

| 规则 | 范围 | 谁保证 | 验证 |
|---|---|---|---|
| 参考图、视频、音频上限依次为 10、5、5。文件和网页二选一并强制改写，不能与首尾帧混用。 | 全部 | SDK（提交时校验） |  |
| 参考视频和音频各自总时长最多 15 秒，输入视频和生成视频合计最多 30 秒。 | 全部 | 上游（可能计费） |  |

## 错误目录

错误目录只做说明，不改变错误码、状态与重试逻辑。按声明顺序匹配，第一个命中的生效。

| id | 匹配 | 范围 | 建议动作 | 说明 |
|---|---|---|---|---|
| `invalid-image` | regex /URL hostname cannot be resolved\|Failed to download image\|Failed to establish a new connection\|InvalidURL/ | 全部 | `fix_input` | 参考图片或媒体 URL 无法下载：检查链接是否公网可访问、是否过期或域名拼写错误。 |
| `content-safety` | regex /DataInspectionFailed\|InputDataInspectionFailed\|OutputDataInspectionFailed/ | 全部 | `fix_input` | 输入或输出未通过阿里云内容安全审核。修改提示词或参考素材后再试。 |
| `invalid-parameter` | contains "InvalidParameter" | 全部 | `fix_input` | 请求参数不合法：检查 size（使用星号 width*height）、duration、n 或图片格式限制。 |
| `account-overdue` | regex /Arrearage\|AllocationQuota\.FreeTierOnly/ | 全部 | `ask_user` 不要重提 | 阿里云百炼账户欠费或免费额度已用尽：请到控制台充值或开通按量付费。 |
| `rate-limited` | status 429 | 全部 | `wait` | 触发百炼限流（Throttling）。SDK 已退避重试，仍失败请稍后再试或提高配额。 |
| `auth` | status 401/403 | 全部 | `ask_user` | DASHSCOPE_API_KEY 无效、过期或无权访问该模型：检查百炼控制台 API Key 与地域（北京/新加坡密钥不通用）。 |
| `outcome-unknown` | status 500/502/503/504 | 全部 |  | 结果不明：任务可能已受理并计费。不要自动重发，请到百炼控制台核对任务状态后再用 resolve() 结单。 |

## 自定义字段（`x-`）

由开发者自行定义，SDK 原样保留、不解释。

- `x-model`：`"wan3.0-video-prime"`
- `x-billing`：`{"paid":true,"unit":"second","notes":["按输入视频和输出视频合计时长计费，Prime 可能降级，按 usage.served_model 核对。"]}`
