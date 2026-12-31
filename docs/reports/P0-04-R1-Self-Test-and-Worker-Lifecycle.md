# P0-04-R1 自检可靠性与 Worker 生命周期修正报告

- 日期/报告者：2027-01-01 / Implementation Agent（Grok Build）
- 基线与当前 commit / 工作树：审查基线 `b5412c16367f1b828e29ce5e68395699ef37b242`。实施分支 `review/p0-04`。Windows 证据文件来自 `48fbd4b94de285e6186a0e28ac3f3d8fc03371a3` 的 run `52998736125`。本报告更新随后提交；最终审查 commit 以推送后的分支 HEAD 及其对应 Actions 为准。`main` 保持 `fd3a16223d471db83f1151ccb540349a114011e3`。
- 提交说明（如有新增 Commit）：
  - `0b33e74` `:bug: fix p0-04 worker lifecycle races`
  - `0ead75a` `:white_check_mark: assert p0-04 self-test failures`
  - `0c535eb` `:camera_flash: refresh p0-04 r1 runtime evidence`
  - `48fbd4b` `:memo: record p0-04 r1 review evidence`
- 环境、运行平台、工具版本：macOS 27.3 arm64；Node.js v24.11.0；pnpm 10.33.0；Electron 45.8.3。
- 用户授权范围：P0-04-R1 定向修正 R-01、R-02。不扩大实验范围，不引入正式业务代码，不修改 ADR 决策含义，不关闭 Q-05、Q-06。
- 总体状态：**READY_FOR_REVIEW**。Class Phase 0 **未完成**。

原 P0-04 报告保持历史记录，不改写。

## 变更与实际成果

| 文件/模块 | 类型 | 需求 ID | 说明 |
|---|---|---|---|
| `src/main/job-manager.ts` | 实验修正 | R-02 | 串行化 start/cancel/dispose；按 worker+generation 过滤旧事件；等待实际 exit |
| `src/main/self-test-assert.ts` | 实验修正 | R-01 | 自检与 HMR 断言 |
| `src/main/index.ts` | 实验修正 | R-01 | 断言失败非零退出；注入失败开关 |
| `tests/job-manager.test.ts` | 测试 | R-02 | 并发、交错、崩溃、超时、过期消息、释放 |
| `tests/self-test-assert.test.ts` | 测试 | R-01 | 错误结果必须导致断言失败 |
| `scripts/run-self-test-negative.mjs` | 测试 | R-01 | 真实 Electron 负向自检 |
| `scripts/run-dev-hmr-check.mjs` | 测试 | R-01 | HMR 失败返回非零 |
| `.github/workflows/p0-04-windows.yml` | 实验 | R-01 | Windows 自检必须 `assertion.passed=true` |
| `docs/adr/*` | — | ADR | **未改写** |

## 验收证据

| 验收 ID | 命令/检查 | 环境 | 退出码/观察结果 | 状态 | 证据路径 |
|---|---|---|---|---|---|
| R-01-AC01 | 开发/构建/打包自检断言 | macOS | 三种模式 `assertion.passed=true`，退出码 0 | PASS | `evidence/self-test-*.json` |
| R-01-AC02 | 负向自检 | macOS | 注入失败后断言失败并保留诊断 | PASS | `evidence/negative/` |
| R-01-AC03 | HMR 失败即失败 | macOS | `pnpm hmr-check` 退出码 0；断言检查 JSON 与截图 | PASS | `evidence/hmr-check.json`、`hmr-after.png` |
| R-02-AC01 | 并发与生命周期回归 | macOS | 19 测试通过 | PASS | `pnpm test` |
| R-02-AC02 | 打包后 Worker 复测 | macOS | `.app` 自检通过 | PASS | `evidence/self-test-packaged.*` |
| 回归 | 原 P0-04 窗口/IPC/打包 | macOS | 开发、构建、`.app` 复测通过 | PASS | evidence |
| Windows | Actions run `52998736125` | windows-latest | 对应 `48fbd4b`；19 测试通过；打包自检 assertion.passed=true | PASS | `evidence/windows/`；[run 52998736125](https://github.com/ZhiH2333/Class/actions/runs/52998736125) |
| 治理 | REQ / Q-05 / Q-06 / ADR | 仓库 | REQ 仍 PLANNED；Q-05/Q-06 仍 PARTIAL；ADR 未改 | PASS | 文档核对 |

## 自审与修复

- 架构边界：仍为隔离实验，无正式业务代码。
- 业务行为：N/A
- 安全/数据：自检继续验证 Renderer 权限与可信上下文。
- UI/真实旅程：仅实验窗口。HMR 截图曾捕获到未刷新帧，已改为 invalidate 后二次 capturePage。
- 失败根因及重跑证据：Worker 完成后未退出导致 liveWorkerCount 残留，已在 done/cancel/error 后等待实际 terminate。测试在结果已接受但 Worker 尚未 exit 时可能抢先断言，已改为同时等待 liveWorkerCount=0。连续 3 次 `pnpm test` 通过。

## 依赖和规范变化

无新依赖。未锁定候选版本。未改 ADR。

## 阻塞、未验证项、限制及风险

| 项 | 状态 | 说明 |
|---|---|---|
| 签名公证 | N/A | 本次不要求 |
| Q-05 / Q-06 | PARTIAL | 保持未关闭 |
| P0-05 | 未授权 | 不得启动 |

## 是否达到阶段门禁

R-01、R-02 的 macOS 修正与回归已完成，Windows Actions 已按 `48fbd4b` 重跑并通过。最终状态只能为 **READY_FOR_REVIEW**。不合并 `main`，不进入 P0-05。

人工批准：待确认。
