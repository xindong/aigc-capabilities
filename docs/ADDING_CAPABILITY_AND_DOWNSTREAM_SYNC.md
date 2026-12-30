# 新增官方能力 SOP 与下游多端分发指南

本文档规定在 `@miragari/aigc-capabilities` 中**新增一项官方直连能力**的标准作业程序（SOP），以及上游变更完成后向**各下游受益项目同步分发**的确切操作步骤。

已有厂商协议特性、实测红线与更新规范请配合阅读 [《各厂商官方能力持续跟进手册》](./MAINTAINING_VENDORS.md) 及 `@miragari/async-exec` 内置的 `async-exec-capability` Skill。

---

## 一、上游新增一个官方能力的完整步骤清单

### 步骤 1：身份与场景（`scenarios`）设计

1. **确认准入边界**
   - 必须是**直连厂商官方接口**的标准 HTTP 协议能力；经宿主通道（如 Cindy 插件宿主、Mivo 平台）或自定义私有网关改写协议的能力，应放到对应宿主仓库，不得放入本包。
2. **能力 ID 命名规范：`<mediaType>.<model-version>`**
   - `<mediaType>` 按核心产出媒介归类：
     - `image.<model-version>`（如 `image.seedream-5-5`、`image.gpt-image-2-6-sunburst`、`image.gemini-3-1-flash-image`）
     - `video.<model-version>`（如 `video.seedance-2-5`、`video.wan-2-7-i2v`、`video.kling-v3`、`video.minimax-h3`）
     - `audio.<model-version>`（如 `audio.elevenlabs-v4`、`audio.suno-v6`）
     - `model3d.<model-version>`（如 `model3d.tripo-v3-5`）
   - `<model-version>` 使用全小写字母、数字与连字符 `-`（将版本号中的点号 `.` 转为 `-`，如 `2.7` → `2-7`、`v3.5` → `v3-5`）。
   - **一模型版本一 ID**：不同模型代际或限制不同的变体（如 `video.seedance-2-5` 与 `video.seedance-2-5-flash`）必须各自独立能力 ID，以便独立控制并发、超时、`version` 与 `status`。
3. **判断用「单扁平 Schema」还是拆「`scenarios`」**
   - 核心判据：**不写 `if / then / allOf`，能否用一份扁平 JSON Schema 把所有入参约束完整表达清楚？**
   - **不拆 `scenarios`（单扁平 Schema）**：只有一种用法，或不同用法（如文生图与图生图）走同一端点、同一套参数约束，仅靠可选字段或统一消息数组区分。
     - 仓内范例：`image.gemini-3-pro-image`（`contents[].parts`）、`image.qwen-image-3-pro`（`messages`）、`video.wan-2-7-t2v`、`audio.elevenlabs-v4`。
   - **拆 `scenarios`（每个场景一份无条件分支的扁平规则）**：当同一模型的不同用法存在以下任一差异时拆场景：
     - 必填字段不同（如 `audio.suno-v6` 的两个场景都需要回调地址，`#simple` 要求 `prompt`，`#custom` 要求 `style`）；
     - 字段取值范围或素材数量上限不同（如 `image.seedream-5-pro` 的 `#generate` 允许 0–10 张图，而 `#layers` / `#rgba` 要求恰好 1 张图）；
     - 某用法下禁止传特定公共字段（用场景 `omit: [...]` 剔除，如 `video.minimax-h3#first_frame` 剔除 `ratio`）；
     - 依赖固定模式开关或不同子路径（用场景 `fixed: { ... }` 注入，调用方无需也不可手动传，如 `fixed: { layer_decomposition: true }`、`fixed: { _endpoint: "edits" }`、`fixed: { customMode: true }`）。
   - **同系多变体抽提共享工厂**：若同一厂商同期有多个协议一致、仅模型名或档位上限不同的变体（如 `openai-image.ts`、`gemini-image.ts`、`seedance-2-5.ts`），优先在 `capabilities/_shared/<vendor>.ts` 中编写类型化变体工厂，`capabilities/<id>/capability.ts` 仅传入变体配置并导出结果。

---

### 步骤 2：脚手架与 `capability.ts` 实现

1. **脚手架创建目录**
   ```bash
   # 同步返回接口（默认 sync）
   npm run cap -- new <id> --ts

   # 提交 + 轮询的异步任务接口
   npm run cap -- new <id> --mode poll --ts
   ```
   该命令会初始化 `capabilities/<id>/capability.ts` 与 `capabilities/<id>/fixtures/` 目录。

2. **模块导入红线（保持浏览器 / 插件沙箱可移植）**
   - 只从 `@miragari/async-exec/core` 导入类型与辅助函数（`CAPABILITY_SCHEMA_URL`、`defineCapability`、`type CapabilityDef`、`type JsonSchema`、`type CheckDef`、`type ErrorRule`）。
   - 相对导入仓库内共享模块时，**必须显式写 `.js` 后缀**（ESM / NodeNext 规范）：
     - `import { BASE_URL_PATTERN } from "../_shared/ark.js";`
     - `import { imageOutput, videoOutput, ... } from "../_shared/media-output.js";`
   - **严禁**导入任何 `node:*` 模块或跨仓文件，并且同时提供**具名导出**（如 `export const fooV1 = defineCapability(...)`）与 **`export default fooV1`**。

3. **各核心字段编写规范**
   - **顶层元数据**：
     - `$schema: CAPABILITY_SCHEMA_URL`、`schemaVersion: 1`、`id`、`version: "1"`；
     - 未经真实计费验证前一律设 `status: "experimental"`（不写 `verified`）；
     - `tags`（如 `["video", "kling", "kuaishou"]`）、`description`（写清做什么、同步还是异步、计费粒度、产物 URL 有效期）、`"x-model"`（上游真实模型标识）、`"x-billing"`（`{ paid: true, unit: "image" | "token" | "second" | "character" | "credit" | "unit", notes: [...] }`）。
   - **`config` 与 `secrets`**：
     - `config.BASE_URL`：提供官方默认根地址（不带末尾 `/`），`pattern` 统一使用 `BASE_URL_PATTERN`。
     - `secrets.<VENDOR>_API_KEY`：只写密钥环境变量名与获取/地域说明，**绝不写入任何真实密钥值**。
   - **`input` 与 `scenarios`**：
     - 只声明确认支持的入参；每个属性都必须写明单位、范围与语义的 `description`（`@miragari/aigc-router` 依赖它编译参数）。
     - 若使用 `anyOf` 描述多模态数组元素（如 `content[]`、`parts[]`、`messages[]`），**每个 `anyOf` 分支对象必须显式写 `additionalProperties: false`**。
     - 像素面积/比例检查用 `checks: [{ kind: "pixelArea", field: "size", min, max, ratio }]`；数组按条件计数用 `checks: [{ kind: "count", field: "content", where: { ... }, min, max, label }]`。
     - 若定义了 `scenarios`，每个场景都必须具备 `summary`、`when` 与能通过该场景自身校验的 `example`。
   - **`output`**：
     - 优先直接复用 `capabilities/_shared/media-output.ts` 中的导出（`imageOutput`、`geminiOutput`、`dashScopeImageOutput`、`videoOutput`、`klingOutput`、`speechOutput`、`musicOutput`、`modelOutput`）。
     - 如现有输出契约均不匹配，可在 `_shared/media-output.ts` 新增导出，遵循“只验证核心交付字段非空、其余 `additionalProperties: true`”原则。
   - **`execution` 与 `completion`**：
     - `driver: "http"`，`url` 基于 `{{config.BASE_URL}}` 拼接，鉴权头引用 `{{secret.XXX}}`；
     - `body`（及 `query`）中模型名由定义固定传入，所有可能缺省的可选入参必须加问号后缀 `{{input.field?}}`（缺省时自动省略该键）；
     - `poll` 模式下，`execution.poll`（以及可选的 `execution.cancel`）**同样必须携带鉴权头**；`completion.remoteId`、`completion.status.path`、`completion.status.map`（覆盖上游全部排队/运行/成功/失败/取消/过期状态）、`completion.result`、`completion.error`（及可选 `completion.progress`）与上游实际 JSON 结构严格对齐。
   - **`policy`**：
     - 计费接口统一设 **`idempotent: false`**（遇到 HTTP 5xx 或网络超时不确定上游是否已接单时，任务进入 `unknown` 熔断态，绝不自动重发导致双扣）；
     - 结合模型实际耗时设置 `submitTimeoutMs`、`pollTimeoutMs` 与 `deadlineMs`。
   - **`rules` 与 `errors`**：
     - 每条规则写清 `enforcedBy`（`"sdk"` / `"upstream"` / `"none"`）与 `evidence`（官方文档 URL、测试路径或脱敏固件路径）；
     - `errors` 具体错误码在前、通用 HTTP 状态码在后，包含参数/媒体下载错误（`nextAction: "fix_input"`）、安全审核拦截（`nextAction: "fix_input"`）、欠费/未开通（`nextAction: "ask_user", retryable: false`）、`429` 限流（`nextAction: "wait"`）、`401/403` 鉴权（`nextAction: "ask_user"`）以及 `[500, 502, 503, 504]` 的 `outcome-unknown` 核对指引。

---

### 步骤 3：注册包入口导出与编写本地 Mock 单测

1. **注册到 `src/index.ts`**
   - 导入新能力的具名定义（及常用常量如 `<MODEL>_MODEL`、`<_BASE_URL>`），加入具名 `export { ... }`，并**追加到 `export const capabilities: readonly CapabilityDef[] = [...]` 数组**。
   - `test/package.test.ts` 会自动扫描 `capabilities/` 下所有含 `capability.ts` 的子目录并与 `src/index.ts` 的 `capabilities` 数组比对，漏加会直接导致单测失败。
2. **核对 `test/media-output.test.ts`**
   - 检查 `test/media-output.test.ts` 中的 `payload(id)` 分支是否覆盖新能力的 `id` 前缀及其 `output` 结构；若引入了全新输出结构或新 `audio.*` / `image.*` 子结构，同步在 `example` 与 `payload(id)` 中补齐样例。
3. **在 `test/` 下编写离线模拟测试（`test/<vendor>.test.ts`）**
   - 使用 `createExecutor({ store: new MemoryStore(), fetch: fakeFetch, secrets: ... })` 完全在本地内存模拟上游，**严禁在 `npm test` 中发起真实网络请求**。
   - 至少覆盖以下 4 类断言（可参照 `test/seedream-pro.test.ts`、`test/kling.test.ts`）：
     1. **注册与元数据**：`Executor.register()` 返回 `warnings: []`、`portable: true`，`secrets` / `config` / `scenarios` 符合预期；
     2. **请求报文渲染与终态提取**：验证实际发给 `fakeFetch` 的 URL、Headers、Query、Body（确认固定模型名正确、未传可选字段已省略、`poll` 模式能从中间态推进到 `succeeded` 并提取 `result`）；
     3. **`enforcedBy: "sdk"` 本地校验拦截**：针对枚举越界、必填缺失、`omit` 禁用字段、`pixelArea` / `count` 越界及未知额外字段，断言 `task.status === "failed"`、`task.error.code === "VALIDATION"` 且 **`calls.length === 0`**（未发出任何 HTTP 请求）；
     4. **错误目录映射与 `5xx` 防重发熔断**：模拟上游返回典型业务错误码断言命中 `error.rule` 与 `nextAction`；模拟提交返回 `HTTP 500/502` 断言 `task.status === "unknown"` 且 `calls.length === 1`（不自动重发）。

---

### 步骤 4：生成产物、更新清单与全套质检

```bash
# 1. 生成 capabilities/<id>/capability.json 与 CAPABILITY.md
npm run capabilities:build

# 2. 预演请求报文与说明卡，逐字段核对无误
npm run cap -- dry-run capabilities/<id> [--scenario <场景名>]
npm run cap -- describe capabilities/<id> [--scenario <场景名>]

# 3. 执行全套静态检查、证据校验、单测与构建验证
npm run typecheck && npm run capabilities:check && npm run validate && npm test && npm run build
```

- **同步仓库文档**：在 `capabilities/README.md`、`README.md`、**`README.en.md`** 的能力表格中补上新能力行，并在准备发版时更新 `CHANGELOG.md`。
- **真实验证衔接**：如需做线上计费实测以从 `experimental` 升为 `stable`，必须严格遵守 [《各厂商官方能力持续跟进手册》第四节 Step 4](./MAINTAINING_VENDORS.md) 的**先请示用户、最小参数调用、响应彻底脱敏入 `fixtures/`** 流程。

---

## 二、下游受益项目的标准同步与分发流程

上游 `aigc-capabilities` 完成新增或更新并合入推送后，按以下标准路径分发至三个下游消费端（注：`../mivo-capabilities` 已归档，无需也禁止向其同步）：

| 下游项目 | 形态与定位 | 依赖消费策略 | 核心同步方式 |
|---|---|---|---|
| `sky-canvas` | 无界画布（Cindy 本地/市场插件版） | GitHub `dist` 分支预编译包快速通道 | `pnpm aigc:update` → 构建插件 → `ghost_forge_install` |
| `dsh-sky-canvas` | 无界画布（DSH Web 版） | npm 正式版或 GitHub `#dist` 依赖包 | 升级依赖版本 → `bun run check && bun run host:refresh` |
| `cindy-mivo-plugin` | Mivo 插件的 BYOK 直连 | 直接依赖 GitHub `#dist`，锁文件固定构建提交 | 核对 `gitHead` → 更新依赖与锁文件 → 核对 `local-capabilities/byok/index.ts` 注册及 `forms/byok/` 手写表单 → 共享层测试 |

---

### 2.1 `sky-canvas`（无界画布 Cindy 版）

`sky-canvas` 默认通过 GitHub 快速通道（`@miragari/aigc-capabilities@github:xindong/aigc-capabilities#dist`）消费上游最新构建，无需等待 npm 正式发版：

1. **确认上游 `dist` 分支已就绪**：`aigc-capabilities` 推送至 `main` 后，等待 GitHub Actions（`.github/workflows/dist.yml`）执行通过并将最新预编译产物快进到 `dist` 分支（可核对 `dist` 分支 `package.json` 中的 `gitHead` 是否等于 `main` 最新提交 SHA）。
2. **拉取最新 `#dist` 依赖**：在 `sky-canvas` 仓库根目录运行：
   ```bash
   pnpm aigc:update
   ```
   更新 `@miragari/aigc-capabilities` 锁定的 `#dist` 提交并写入锁文件。
3. **构建插件产物**：
   ```bash
   node scripts/build-plugin.mjs
   ```
4. **原位热更新本地开发版插件**：调用 Cindy 宿主工具 `ghost_forge_install` 将构建后的插件源码目录重新校验、打包并原位更新到本机 `local` 命名空间的无界画布实例，在画布或对话中验证新能力的路由与参数生成。

---

### 2.2 `dsh-sky-canvas`（无界画布 DSH 版）

1. **升级包版本**：在 `dsh-sky-canvas` 中将 `@miragari/aigc-capabilities` 升级至最新发布的 npm 正式版（快速联调阶段亦可更新至最新 `github:xindong/aigc-capabilities#dist` 提交）。
2. **执行静态检查与宿主刷新**：
   ```bash
   bun run check && bun run host:refresh
   ```
3. **页面回归验证**：在 DSH 页面确认新增或更新后的官方能力已正常加载，核对参数面板渲染与任务提交链路。

---

### 2.3 `cindy-mivo-plugin`（Mivo 插件的 BYOK 直连）

官方能力由 `@miragari/aigc-capabilities` 提供。插件负责选择并注册支持的能力、维护交互和表单。Mivo 平台自己的执行通道单独维护，归档的 `mivo-capabilities` 不参与同步。

1. **依赖和提交核对**。插件直接声明以下 GitHub 依赖，使用插件已有的包管理器显式更新锁文件。锁文件固定 `dist` 的具体构建提交。另核对该构建的 `package.json.gitHead` 等于目标 `main` 源码提交，两者的 SHA 含义不同。检查 `@miragari/async-exec` 满足包声明的 peer 范围。构建尚未更新时保留上一次可用锁定版本，不改用本地目录。

   ```json
   {
     "dependencies": {
       "@miragari/aigc-capabilities": "github:xindong/aigc-capabilities#dist"
     }
   }
   ```

2. **保留注册入口**。在 `modules/shared/src/aigc/local-capabilities/byok/index.ts` 从包根导入 `capabilities` 或能力具名导出，延续插件原有导出、筛选及注册方式。核对每个 ID 只注册一次，并显式决定新实验型号是否开放。只用公开 API，不依赖包内私有路径。协议、模型常量、规则及证据统一在上游维护，插件不另存定义副本。

   ```ts
   import { geminiNanoBanana3, seedance26Standard, wan30Video } from "@miragari/aigc-capabilities";
   ```

3. **表单始终在插件内独立手写**。在 `modules/shared/src/aigc/forms/byok/<id>.ts` 维护布局、默认值、素材映射与 `compile()`，登记到插件表单入口。修改已有表单时递增 `revision`。不抽 `aigc-forms`，不在本包分发表单。更新依赖不会自动新增或修改表单。
4. **离线验收**。将表单各模式的 `compile()` 输出交给注册入口实际引用的包定义，核查 ID、场景、必填项、枚举、素材计数、`omit` 与 `fixed`。覆盖历史配置迁移、未知字段和超限请求的零提交。确认依赖锁定与表单兼容后再交付。插件内对应检查如下。

   ```bash
   node --test modules/shared/test/byok-forms.test.mjs
   mise run test:shared
   ```

回退时同时恢复已验证的依赖锁定、注册选择和匹配的手写表单。插件的安装、发布和真实调用需另行授权。
