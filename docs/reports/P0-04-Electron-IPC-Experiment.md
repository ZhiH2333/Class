# P0-04 Electron / IPC 隔离实验报告

- 日期/报告者：2026-12-31 / Implementation Agent（Grok Build）
- 基线与当前 commit / 工作树：审查基线 `21d5dfe2ee63ab936c38c812bfb0c2df7d81926b`。实施分支 `review/p0-04`。本报告写入前 HEAD 为 `77d689a9db69beddda9755a7fdfc88c5296516e9`。本报告随后提交。`main` 保持 `fd3a16223d471db83f1151ccb540349a114011e3`。
- 提交说明（如有新增 Commit）：
  - `77b59c329a279d5b1e8ac19751d5ba98d371b1b3` `:memo: record p0-04 brief approval`
  - `5a54183f0f44442f99d98f814bfbe788fa9c4dd1` `:alembic: add isolated p0-04 desktop experiment`
  - `7beeed9dfb5d8c21de41a20927738c9504e684b5` `:camera_flash: add p0-04 runtime window evidence`
  - `df8cc7507996bf96664268e9b885cc082224a1c7` `:construction_worker: add p0-04 windows experiment workflow`
  - `77d689a9db69beddda9755a7fdfc88c5296516e9` `:camera_flash: add p0-04 windows packaged evidence`
  - `3f0dcd92084a563ebb8e3863b64176165ffdeabb` `:memo: record p0-04 experiment review evidence`
- 环境、运行平台、工具版本：macOS 27.3 arm64；Node.js v24.11.0；pnpm 10.33.0；Electron 45.8.3。Windows 见 Actions run `52975113551`。
- 用户授权范围：按已批准 Task Brief 实施隔离工程实验。不实现正式业务功能，不锁定生产技术选型，不合并 `main`，不启动 P0-05。
- 总体状态：**READY_FOR_REVIEW**。P0-04 实验已执行，待独立审查与人工验收。Class Phase 0 **未完成**。

## 变更与实际成果

| 文件/模块 | 类型 | 需求 ID | 说明 |
|---|---|---|---|
| `experiments/p0-04-desktop/` | 实验 | Q-11 | 隔离 Electron / React / TypeScript 原型，不是正式骨架 |
| `experiments/p0-04-desktop/src/main/` | 实验 | ADR-003/009/010 | Main 校验、可信上下文、Worker 任务管理 |
| `experiments/p0-04-desktop/src/preload/` | 实验 | ADR-009 | 仅暴露 `classProbe.invoke` |
| `experiments/p0-04-desktop/src/renderer/` | 实验 | ADR-004 | 实验探测界面，无业务导航 |
| `experiments/p0-04-desktop/tests/` | 测试 | ADR-026 | IPC 负向与 Worker 生命周期测试 |
| `experiments/p0-04-desktop/evidence/` | 证据 | P0-04 | 开发、生产预览、macOS 打包、HMR、Windows 打包截图与 JSON |
| `.github/workflows/p0-04-windows.yml` | 实验 | ADR-002 | 仅服务本审查分支的 Windows 构建与运行取证 |
| `docs/TECH_STACK.md`、`docs/PHASE_0.md`、`docs/TRACEABILITY.md` | 文档 | Q-11 | 记录实验状态；REQ 仍 PLANNED |
| `docs/adr/*` | — | ADR-001–032 | **未改写** |

未实现组织、学生、分组、安排、求解、导入或持久化。

## 验收证据

| 验收 ID | 命令/检查 | 环境 | 退出码/观察结果 | 状态 | 证据路径 |
|---|---|---|---|---|---|
| P0-04-AC01 | 开发模式启动真实窗口 | macOS | 窗口标题 `Class P0-04 Experiment`；React 界面可见 | PASS | `evidence/self-test-development.png` |
| P0-04-AC02 | Renderer 特权探测 | macOS / Windows | `require` / Node `process` / `ipcRenderer` 均不可用；Preload 仅 `invoke` | PASS | `evidence/self-test-*.json` |
| P0-04-AC03 | 合法、非法、伪造工作空间、未知命令 | macOS / Windows | ping 成功；其余分别为 INVALID_ARGUMENT / UNAUTHORIZED / UNKNOWN_COMMAND | PASS | 同上；`tests/validate.test.ts` |
| P0-04-AC04 | `pnpm typecheck` 且对照运行时负向测试 | macOS | 类型检查退出码 0；运行时仍拒绝非法 payload | PASS | 验证记录 |
| P0-04-AC05 | `pnpm hmr-check`；Main/Preload 变更观察 | macOS | Renderer 标题热更新成功；Main/Preload 变更触发重启 | PASS | `evidence/hmr-check.json`、`hmr-after.png` |
| P0-04-AC06 | 生产构建并运行构建产物 | macOS | `pnpm build` 退出码 0；production-preview 自检通过 | PASS | `evidence/self-test-production-preview.*` |
| P0-04-AC07 | Worker 响应、取消、过期结果、释放、打包路径 | macOS / Windows | 计数变为 2；取消与 stale 丢弃成立；worker 结束后计数为 0；打包路径在 unpacked | PASS | self-test JSON；`tests/job-manager.test.ts` |
| P0-04-AC08 | 隔离与无业务功能 | 仓库 | 仅实验目录；无学生数据 | PASS | 目录与界面截图 |
| P0-04-AC09 | 候选依赖未锁定，ADR 未改 | 仓库 | TECH_STACK 标明候选；`docs/adr` 无决策改写 | PASS | TECH_STACK；git diff |
| P0-04-AC10 | REQ 与 Q-05/Q-06 | 文档 | REQ-001–018 仍 PLANNED；Q-05/Q-06 仍 PARTIAL | PASS | TRACEABILITY；OPEN_QUESTIONS |
| P0-04-AC11 | Windows 构建与运行分开记录 | Actions | 构建步骤成功；打包 exe 自检成功 | PASS | run `52975113551`；`evidence/windows/` |
| P0-04-AC12 | 回滚边界 | Git | 实施仅在 `review/p0-04`；`main` 仍为 `fd3a162` | PASS | `git rev-parse origin/main` |
| 补充 | macOS 实际启动打包 `.app` 并复测 | macOS | `run-packaged-self-test.mjs` 启动 `.app` 二进制，Preload/IPC/Worker 通过 | PASS | `evidence/self-test-packaged.*` |
| 补充 | 签名、公证、正式发布 | — | 本次不要求 | N/A | 批准记录 |

## 自审与修复

- 架构边界：实验保持 Main / Preload / Renderer 分离；Renderer 不能直接 IPC。
- 业务行为：无正式业务功能。N/A
- 安全/数据：context isolation、sandbox、关闭 Node integration；Main 校验发送窗口与自持有工作空间。仅合成探测数据。
- UI/真实旅程：只有实验探测界面。已提供开发、生产预览、打包窗口截图。
- 失败根因及重跑证据：首次 `pnpm install` 未下载 Electron 二进制，补跑 `install.js` 后恢复。自检最初用 `click()` 未能更新 React 计数，改为 `MouseEvent` 后开发/构建/打包均得到“计数 2”。`pnpm pack` 会触发 pnpm 自身打包命令，已改为文档要求的 `pnpm run pack`，并删除误生成 tarball。

## 依赖和规范变化

候选依赖及版本见验证记录。全部标记为实验候选，未写入 ADR，未锁定。pnpm 为本实验优先包管理器，不是 Q-18 的最终决定。

RTM：REQ-001–018 保持 PLANNED。可记录 P0-04 工程实验待审查，但不得写成产品功能完成。

## 阻塞、未验证项、限制及风险

| 项 | 状态 | 说明 |
|---|---|---|
| Developer ID 签名与公证 | N/A | 本次不要求 |
| 正式安装包 / DMG / NSIS | NOT_RUN | 本次只验证 dir 目标的 `.app` / unpacked exe |
| 候选版本锁定 | 未批准 | 需后续人工决策 |
| Q-05 / Q-06 | PARTIAL | 不阻塞本实验，持久化前仍须关闭 |
| P0-05 | 未授权 | 不得启动 |

风险：asar 内直接加载 Worker 会失败，本实验通过 `asarUnpack` 验证了打包路径。该处理是实验观察，不是已批准生产打包策略。pnpm 默认忽略依赖 build script，复现时需确认 Electron 二进制已下载。

## 是否达到阶段门禁

对照本任务验收：真实窗口、进程边界、安全 IPC、热更新、生产构建、macOS `.app` 启动复测、Worker 全项、Windows 构建与运行均已给出命令或 CI 证据。P0-04 只能处于 **READY_FOR_REVIEW**。

**Class Phase 0 未完成。** 不合并 `main`，不启动 P0-05。

人工批准：待确认。
