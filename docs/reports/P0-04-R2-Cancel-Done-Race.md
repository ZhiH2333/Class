# P0-04-R2 取消与完成消息竞态修正报告

- 日期/报告者：2027-01-01 / Implementation Agent（Grok Build）
- 基线与当前 commit / 工作树：审查基线 `a746bbb1d626f30d31f641d56aa8da325dbc51d6`。分支 `review/p0-04`。`main` 保持 `fd3a16223d471db83f1151ccb540349a114011e3`。
- 提交说明（如有新增 Commit）：
  - `df42fe7` `:bug: ignore late done after p0-04 cancel`
  - `ea454c3` `:white_check_mark: cover p0-04 cancel done race`
  - `4747902` `:camera_flash: refresh p0-04 r2 packaged screenshot`
  - `47c9b2a` `:memo: record p0-04 r2 review evidence`
- 环境、运行平台、工具版本：macOS 27.3 arm64；Node.js v24.11.0；pnpm 10.33.0。
- 用户授权范围：P0-04-R2 最小定向修正。R-01 已通过，不重做自检框架。不扩大实验范围，不合并 `main`，不启动 P0-05。
- 总体状态：**READY_FOR_REVIEW**。Class Phase 0 **未完成**。

原 P0-04 / P0-04-R1 报告保持历史记录，不改写。

## 变更与实际成果

| 文件/模块 | 类型 | 需求 ID | 说明 |
|---|---|---|---|
| `src/main/job-manager.ts` | 实验修正 | R2 | Main 接受取消后记录该 generation；其后 `done` 只丢弃，不接受 |
| `tests/job-manager.test.ts` | 测试 | R2 | 模拟 Worker 在 cancel 后返回原任务 `done` |
| `src/main/self-test-assert.ts` | 断言 | R2 | 取消后不得接受 `job-slow` 的完成结果 |
| `tests/self-test-assert.test.ts` | 测试 | R2 | 若取消任务结果被接受，自检断言失败 |
| `docs/adr/*` | — | ADR | **未改写** |

语义：取消在 Main 接受该次取消请求时生效。生效后，同一 generation 的迟到完成结果不得写入 `lastAccepted*`。Worker 仍须实际退出，`liveWorkerCount` 归零。

## 验收证据

| 验收 ID | 命令/检查 | 环境 | 退出码/观察结果 | 状态 | 证据路径 |
|---|---|---|---|---|---|
| R2-AC01 | 取消后迟到 done 回归 | macOS | 修正前可复现；修正后 `lastAcceptedJobId` 保持 null | PASS | `tests/job-manager.test.ts` |
| R2-AC02 | Worker 实际退出 | macOS | 取消后 `liveWorkerCount=0` | PASS | 同上；打包自检 JSON |
| R2-AC03 | 自检断言 | macOS | 取消后不得接受 `job-slow` | PASS | `self-test-assert.ts` |
| R2-AC04 | macOS `.app` 自检 | macOS | `assertion.passed=true`；取消后未接受被取消任务 | PASS | `evidence/self-test-packaged.json` |
| R2-AC05 | Windows 打包自检 | Actions run `53000660586` | 对应 `47c9b2a`；断言通过；取消后未接受被取消任务 | PASS | `evidence/windows/`；[run 53000660586](https://github.com/ZhiH2333/Class/actions/runs/53000660586) |
| 治理 | REQ / Q-05 / Q-06 / ADR | 仓库 | 不扩大范围，不改 ADR | PASS | 文档核对 |

## 自审与修复

- 根因：`cancelExclusive` 将 `lastStatus` 设为 cancelled，但 `done` 处理仍把当前 generation 当作可接受完成；结束时又把 `lastStatus` 写回 cancelled，造成“已取消但仍接受结果”。
- 修复：取消一生效即标记 generation，后续 `done` 丢弃。
- 未重做 R-01 自检框架。

## 依赖和规范变化

无新依赖。未改 ADR。REQ 仍 PLANNED。Q-05、Q-06 仍 PARTIAL。

## 阻塞、未验证项、限制及风险

签名公证 N/A。最终审查 commit 以推送后的分支 HEAD 及其对应 Actions 为准。

## 是否达到阶段门禁

macOS 最小修正与回归已完成，Windows 打包自检已按 `47c9b2a` 通过。最终状态只能为 **READY_FOR_REVIEW**。不合并 `main`，不启动 P0-05。

人工批准：待确认。
