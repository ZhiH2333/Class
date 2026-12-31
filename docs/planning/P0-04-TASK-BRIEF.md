# Task Brief

- Task ID: P0-04
- 仓库/分支/基线 commit: `ZhiH2333/Class`；建议从已合并的 `main` 建立任务/审查分支。本 Brief 起草时 `main` 为 `fd3a16223d471db83f1151ccb540349a114011e3`（P0-03 已验收并合并）。实施前必须重新核查实际 HEAD、工作树与远程状态，不得把本段当作实时事实。
- 授权者与日期: 本 Brief 由 Implementation Agent 按 Product Owner 2026-12-31 指示起草，**待 Planning Agent 审查与 Product Owner 批准后才能实施**。起草不等于授权开工。
- 关联需求/ADR: Q-11、Q-18；ADR-001–010、ADR-026。REQ-001–018 保持 PLANNED。P0-04 不验收任何产品功能需求。

状态：起草时为 **READY_FOR_REVIEW**。Product Owner 已于 2026-12-31 批准按本文实施隔离实验，审查基线 `21d5dfe2ee63ab936c38c812bfb0c2df7d81926b`。批准记录见 [P0-04-BRIEF-APPROVAL.md](../reports/P0-04-BRIEF-APPROVAL.md)。本文仍不是实施报告，也不是已批准架构决策。补充验收要求以该批准记录为准。

## 目标

在隔离原型中取得真实证据，验证 Class 能否以 Electron 桌面窗口运行 React / TypeScript 开发环境，并守住 Main / Preload / Renderer 进程边界、安全 IPC、热更新和构建流程。

本任务只回答工程可行性，不交付正式应用骨架，不实现教师业务功能。

## 必读文件

- `AGENTS.md`
- `docs/INDEX.md`
- `docs/DEFINITION_OF_DONE.md`
- `docs/ROADMAP.md`
- `docs/PHASE_0.md`
- `docs/ARCHITECTURE.md`
- `docs/TECH_STACK.md`
- `docs/DATA_SECURITY.md`
- `docs/TEST_STRATEGY.md`
- `docs/OPEN_QUESTIONS.md`（重点 Q-05、Q-06、Q-11、Q-18）
- `docs/TRACEABILITY.md`
- `docs/DOMAIN_MODEL.md`（只读取已确认的工作空间与边界概念，不实现领域持久化）
- `docs/reports/P0-01-Engineering-Baseline-Audit.md`
- `docs/reports/P0-03-ACCEPTANCE.md`
- `docs/adr/ADR-001-desktop-first.md` 至 `docs/adr/ADR-010-workers.md`
- `docs/adr/ADR-026-risk-tests.md`
- `docs/templates/PHASE_REPORT.md`
- `docs/templates/VALIDATION_RECORD.md`

按任务需要再读其他主题文档。不要把全部 32 个 ADR 机械塞进一次实施上下文。

## 范围

### 允许

- 在隔离目录建立最小 Electron + React + TypeScript 实验原型，建议路径 `experiments/p0-04-desktop/`。该目录必须标明 experimental，不得当作 Phase 1 正式骨架。
- 安装完成本实验所需的**候选**依赖，并记录官方文档链接、查阅日期、版本、许可证、用途和风险。
- 启动真实 Electron 桌面窗口，而不是只跑浏览器页或纯 Node 脚本。
- 建立 Main / Preload / Renderer 三分进程，以及最小类型化 IPC。
- 验证开发期热更新、类型检查和生产构建。
- 用合成、无学生身份的探测消息验证 IPC。
- 按 PHASE_0 桌面边界，用 CPU 密集**模拟**任务验证 worker 不阻塞窗口、取消/过期结果可丢弃；worker 不得写入正式业务数据。
- 在 macOS 本机给出窗口、IPC、热更新和构建证据。
- 将 Windows 构建/启动标为 NOT_RUN 或 BLOCKED，除非已实际跑通 GitHub Actions 或 Windows 环境。
- 在已授权后本地 Commit、创建任务/审查分支并推送审查分支。提交说明必须使用 `:gitmoji: shortmessage`。

### 非目标与禁止

- 不实施 P0-05 及之后工作包，不进入 Phase 1。
- 不实现组织、学生、分组、任务、安排、规则、求解、导入导出、备份或任何正式业务功能。
- 不创建正式 SQLite schema、领域持久化、加密库或工作空间存储。
- 不把实验中的 Electron / React / 构建工具 / 测试库 / IPC schema / 目录结构 / 包管理器选择写成已批准正式架构或锁定版本。
- 不修改 32 项 ADR 的决策含义。
- 不关闭 Q-05、Q-06；二者不阻塞本实验，但必须在相关数据模型、分组成员关系及安排版本持久化实现之前关闭。
- 不把 REQ-001–018 标为已实现、已验证或已验收。
- 不使用真实学生资料、密钥、Token 或本机隐私路径写入仓库、日志或截图。
- 不合并 `main`，不正式发布，不强制推送，不重写历史。
- 不把浏览器预览、静态截图或开发者工具口头描述当作真实桌面窗口证据。
- 不为通过检查而删除、弱化或跳过负向 IPC 测试。

## 实施步骤及预算

实施前先输出短计划，并重新采集本机 Node、包管理器、GUI 会话和网络状态。P0-01 的环境记录只作历史基线，不能代替本次实测。

1. **基线复核**：确认 P0-03 已在 `main` 验收；工作树无未提交用户修改；Q-05 / Q-06 仍为 PARTIAL。失败则停止并报告。
2. **候选工具记录**：查阅当前 Electron、React、TypeScript 与拟用构建工具的官方文档，记录版本与许可证。Q-18 的包管理器偏好仍未最终确认；实验可暂用本机已有的 npm 或 pnpm，但必须标明这是实验选择。
3. **隔离原型**：只在实验目录创建 Main、Preload、Renderer 与最小共享契约。Renderer 使用 React + TypeScript。窗口只显示实验探测界面，不出现正式业务导航或学生数据。
4. **安全基线**：启用 context isolation，关闭 Renderer Node integration，评估 sandbox；禁止任意 IPC、任意文件、SQL 或 shell 桥接。具体开关以当时官方文档和实测为准，并记录未能启用的项。
5. **安全 IPC**：Preload 只暴露白名单方法。Main 对 payload 做运行时校验。至少覆盖合法请求、非法参数、未知通道、越权/伪造工作空间上下文、错误返回和取消。静态 TypeScript 类型不能代替运行时验证。
6. **真实窗口与热更新**：实际打开桌面窗口；修改 Renderer 源码后，记录窗口是否在不整应用重启的情况下更新。Main / Preload 变更若需重启，必须如实记录，不得把整应用重启写成热更新成功。
7. **构建**：执行类型检查和生产构建；启动构建产物或等价的已构建桌面应用，复查窗口、Preload 加载和 IPC 仍可用。只通过 `dev` 模式不算构建验收完成。
8. **Worker 边界**：用模拟 CPU 任务验证窗口仍可响应；取消或过期结果不得覆盖更新结果。打包后 worker 路径必须实测，失败则记 FAIL 或 BLOCKED。
9. **平台**：macOS 本机必须给出窗口与构建证据。Windows 未实跑则保持 NOT_RUN，并写明复现步骤。不得用 macOS 成功代替 Windows。
10. **报告与回滚准备**：按模板写验证记录和阶段报告，更新 RTM 时仍保持 REQ 为 PLANNED。实验失败时按下方回滚方案处理。

失败停止规则：同一根因连续 3 次无实质进展即停止并报告。关键前置失败（无法启动真实 Electron 窗口、无法关闭 Node integration、无法阻止 Renderer 直接获得特权 API）视为本任务阻塞，不得改用纯网页原型冒充通过。

预计交付物：隔离实验代码、锁文件或等价依赖记录、自动化测试、验证记录、阶段报告、复现步骤。全部先进入审查分支，待审阅。

## 验收

| ID | 验收条件 | 验证方法 | 必要证据 |
|---|---|---|---|
| P0-04-AC01 | 存在可启动的真实 Electron 桌面窗口，Renderer 由 React / TypeScript 渲染 | 本机启动开发模式应用，人工确认窗口；记录命令、退出码或进程证据 | 启动命令、窗口证据、环境版本 |
| P0-04-AC02 | Main / Preload / Renderer 职责分离；Renderer 不能直接使用 Node、文件系统、SQL 或任意 IPC | 代码检视 + 负向探测：在 Renderer 中尝试访问特权 API 必须失败 | 配置摘录、负向测试输出 |
| P0-04-AC03 | Preload 只暴露白名单接口；Main 对 IPC 做运行时校验 | 契约测试：合法请求成功；非法参数、未知通道、越权上下文失败并返回结构化错误 | 测试命令、退出码、用例列表 |
| P0-04-AC04 | TypeScript 类型检查通过，且类型检查不被当作运行时安全证据 | 实际运行类型检查；对照 AC03 的运行时负向测试 | `tsc` 或项目等价命令结果 |
| P0-04-AC05 | 开发期 Renderer 热更新可观察；Main / Preload 变更行为被如实记录 | 修改 Renderer 文案或组件后观察已打开窗口；必要时单独记录 Main / Preload 是否需重启 | 热更新前后窗口证据与说明 |
| P0-04-AC06 | 生产构建成功，构建后的桌面应用仍能开窗并完成至少一条合法 IPC 与一条非法 IPC | 实际执行构建并启动构建产物 | 构建命令、产物启动证据、IPC 复测 |
| P0-04-AC07 | Worker 模拟任务不阻塞窗口；取消或过期结果不会覆盖更新结果；打包后路径可用或明确失败 | 运行模拟任务并操作窗口；构建后再测加载路径 | 命令输出、失败分类 |
| P0-04-AC08 | 实验保持隔离，无正式业务功能，无真实学生数据 | 检视目录、界面和夹具；扫描敏感信息 | 文件清单、扫描结果 |
| P0-04-AC09 | 候选依赖与工具选择被记录为实验结果，未改写 ADR，未把版本写成正式锁定 | 对照 TECH_STACK、ADR-003/004/009/010 与实验记录 | 验证记录、`git diff` 中的 ADR 无决策改写 |
| P0-04-AC10 | REQ-001–018 仍为 PLANNED；Q-05、Q-06 仍未关闭 | 检查 TRACEABILITY 与 OPEN_QUESTIONS | 文档状态摘录 |
| P0-04-AC11 | Windows 验证有真实结果，或明确标为 NOT_RUN / BLOCKED | 实跑 Windows / Actions，或记录未跑原因与复现步骤 | 平台矩阵 |
| P0-04-AC12 | 回滚方案可执行：实验可从审查分支撤回，且不破坏已验收的 P0-03 `main` | 记录分支策略；必要时演示丢弃实验分支后 `main` 仍指向验收基线 | 分支与 `main` SHA |

状态只使用 PASS / FAIL / NOT_RUN / BLOCKED / N/A。未跑的检查就是 NOT_RUN。N/A 必须说明原因。

## 测试方法

- **静态**：TypeScript 类型检查；必要时加最小 lint。不把 lint 通过写成架构已固化。
- **契约 / 负向**：IPC 合法、非法、未知通道、越权上下文、错误与取消。优先自动化。
- **进程边界**：Renderer 特权 API 负向探测；确认 Preload 未暴露原始 `ipcRenderer` 或 Node 模块。
- **真实窗口**：开发模式与构建产物都要实际开窗。截图只能证明所见画面，必须同时保留启动命令和环境。
- **热更新**：在已打开窗口中修改 Renderer 源码，记录是否无需整应用重启即可看到变化。
- **构建**：记录完整构建命令、退出码和产物启动方式。
- **Worker**：模拟 CPU 任务期间操作窗口；测试取消与过期结果。
- **回归**：确认仓库仍无正式业务模块；REQ 仍为 PLANNED。
- **平台**：macOS 必测。Windows 未跑不得标 PASS。

测试夹具只用合成探测数据，例如 `workspaceId: "ws-demo"`、`ping` payload。禁止使用真实学生姓名、学号或班级名单。

## 回滚方案

1. P0-04 只在任务分支和审查分支进行，不直接在 `main` 上堆积实验代码。
2. 若 Brief 未获批准：不创建实验代码，不安装依赖；删除或关闭本审查分支即可，`main` 保持 P0-03 验收基线。
3. 若实施失败或审查不通过：停止合并；保留失败证据于审查分支或报告；不把失败原型合入 `main`。
4. 若误装依赖或误生成构建产物：删除实验目录中的 `node_modules`、构建输出和本地缓存；这些路径必须被忽略，不得提交。
5. 若实验提交已推送到审查分支但需撤回：关闭对应 PR，保留分支作为失败记录，或在未合并前提下废弃该审查分支。禁止对 `main` 强制推送或重写历史。
6. 回滚成功的判定：`main` 仍包含已验收的 P0-03 文档基线，REQ-001–018 仍为 PLANNED，32 项 ADR 决策含义未被改写。

## 交付

- `experiments/p0-04-desktop/` 隔离原型（仅在本 Brief 获批准并授权实施后创建）
- `docs/reports/` 中的 P0-04 验证记录与阶段报告
- 更新后的 `docs/TECH_STACK.md` 实验记录：只登记候选与证据，不锁定正式选型
- `docs/TRACEABILITY.md`：可注明 P0-04 工程实验状态，但 REQ-001–018 保持 PLANNED
- 复现步骤：安装、开发启动、热更新、类型检查、测试、构建、构建后启动、回滚

任务结束时，每条验收必须给出 PASS / FAIL / NOT_RUN / BLOCKED / N/A。即使全部自动检查通过，未经人工批准也只能标 READY_FOR_REVIEW。

如本任务随后获得提交授权，Commit 说明必须使用 `:gitmoji: shortmessage`，禁止 `docs:`、`feat:`、`fix:` 等 Conventional Commits 格式。

如遇规范冲突、未批准重大选择或缺失能力，停止受影响工作并报告。禁止伪造完成。

## 审阅时需要确认的事项

1. 是否批准按本 Brief 实施 P0-04 隔离实验。
2. 实验目录使用 `experiments/p0-04-desktop/` 是否可接受。
3. 包管理器在 Q-18 未最终确认前，是否允许实验暂用 npm 或 pnpm，并仅记录为候选。
4. Windows 证据是否允许继续留到实际 Actions / Windows 环境，未跑则保持 NOT_RUN。
5. Worker 与打包后路径是否纳入本次 P0-04，还是拆到后续实验。本 Brief 按 PHASE_0 原文将其列入，但若审阅决定缩小范围，须书面改验收表，不得实施时自行删减。
