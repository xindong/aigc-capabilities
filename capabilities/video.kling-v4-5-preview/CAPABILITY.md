<!-- 由 async-exec build 从能力定义生成，请勿手改；改定义后重新运行 async-exec build -->

# video.kling-v4-5-preview

版本 `1` · 状态 `experimental` · 标签 `video` `kling` `kuaishou`

kling-4.5-preview 文生、图生视频，3–45 秒，480p/1080p。异步按输出时长计费，链接请及时保存。预览版需确认账户权限。

## 场景

| 地址 | 说明 | 何时用 | 必填 | 固定值 |
|---|---|---|---|---|
| `video.kling-v4-5-preview#text` | 文生视频 | 无输入图片。 | `prompt` | `_endpoint: "text-to-video"` |
| `video.kling-v4-5-preview#image` | 首帧或首尾帧生视频 | 从指定图片开始。 | `contents` | `_endpoint: "image-to-video"` |
| `video.kling-v4-5-preview#reference` | 多图参考生视频 | 按参考图组合画面，不固定首尾帧。 | `contents` | `_endpoint: "image-to-video"` |

### text

文生视频

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `prompt` | string | 是 | 按顺序描述镜头、动作与声音。 |
| `settings` | object |  | 输出设置。请显式指定时长以控制费用。 |

示例：

```json
{
  "prompt": "阳光下的露珠从叶尖滑落",
  "settings": {
    "duration": 5,
    "aspect_ratio": "16:9"
  }
}
```

### image

首帧或首尾帧生视频

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `contents` | array | 是 | 1 段提示词与图片。首帧在尾帧之前，参考模式用 @id 引用图片。 |
| `settings` | object |  | 输出设置。请显式指定时长以控制费用。 |

检查：

- `count` `contents`：prompt 1–1 个
- `count` `contents`：first_frame 1–1 个

示例：

```json
{
  "contents": [
    {
      "type": "prompt",
      "text": "杯中升起蒸汽"
    },
    {
      "type": "first_frame",
      "url": "https://example.com/tea.jpg"
    }
  ],
  "settings": {
    "duration": 5
  }
}
```

### reference

多图参考生视频

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `contents` | array | 是 | 1 段提示词与图片。首帧在尾帧之前，参考模式用 @id 引用图片。 |
| `settings` | object |  | 输出设置。请显式指定时长以控制费用。 |

检查：

- `count` `contents`：prompt 1–1 个
- `count` `contents`：refer_image 1–9 个

示例：

```json
{
  "contents": [
    {
      "type": "prompt",
      "text": "@cup 放在窗台上"
    },
    {
      "type": "refer_image",
      "id": "cup",
      "url": "https://example.com/tea.jpg"
    }
  ],
  "settings": {
    "duration": 5
  }
}
```

## 密钥

值永远不在定义里，只在发请求时从 SecretProvider 取。

| 名称 | 必填 | 说明 |
|---|---|---|
| `KLING_API_KEY` | 是 | 新版可灵开放平台 API Key，经 Authorization Bearer 传入。 |

## 部署配置

| 名称 | 类型 | 缺省 | 说明 |
|---|---|---|---|
| `BASE_URL` | string | `https://api-singapore.klingai.com` | 可灵 API 根地址，不含 /v1。 |

## 规则

| 规则 | 范围 | 谁保证 | 验证 |
|---|---|---|---|
| 新版 API 将模型写入 URL，以整数秒指定时长。查询使用 task_ids，响应为任务数组。 | 全部 | SDK（提交时校验） |  |
| 使用新版 API Key。模型权限、图片内容、素材顺序和输出设置组合由可灵判定。 | 全部 | 上游（可能计费） |  |

## 错误目录

错误目录只做说明，不改变错误码、状态与重试逻辑。按声明顺序匹配，第一个命中的生效。

| id | 匹配 | 范围 | 建议动作 | 说明 |
|---|---|---|---|---|
| `content-safety` | regex /1301\|content.*policy\|sensitive\|risk/ | 全部 | `fix_input` | 修改提示词或参考素材。 |
| `insufficient-balance` | regex /1102\|insufficient balance/ | 全部 | `ask_user` 不要重提 | 检查资源包余额。 |
| `invalid-input` | status 400 | 全部 | `fix_input` | 检查视频设置、输入图片与提示词。 |
| `auth` | status 401/403 | 全部 | `ask_user` | 检查 API Key 和模型权限。 |
| `rate-limited` | status 429 | 全部 | `wait` | 触发限流，请等待。 |
| `outcome-unknown` | status 500/502/503/504 | 全部 |  | 任务可能已创建，请核对账户任务记录，勿重发。 |

## 自定义字段（`x-`）

由开发者自行定义，SDK 原样保留、不解释。

- `x-model`：`"kling-4.5-preview"`
- `x-billing`：`{"paid":true,"unit":"unit","notes":["按模型和计费时长扣点，详见 usage。"]}`
