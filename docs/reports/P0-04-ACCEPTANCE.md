# P0-04 人工验收记录

- 验收范围、版本/commit、环境：P0-04 Electron / React / TypeScript / IPC 隔离实验，以及 P0-04-R1、P0-04-R2 定向修正；审查对象 `c9c002d36808903323d3dc7daf949fa67fde69c0`；分支 `review/p0-04`；仓库 `$HOME/Coding/Class`；macOS 27.3。公开仓库脱敏：本机用户主目录记为 `$HOME`，验收结论未改。
- 关联需求：REQ-001–018 保持 PLANNED；Q-05、Q-06、Q-11、Q-12、Q-13、Q-18；ADR-001–010、ADR-026
- 验收者、日期：Product Owner（用户），2027-01-01

本记录只保存用户在本次任务交接中给出的批准结论，以及合并前对审查对象的复核结果。不补写未经执行的审查命令，也不改写既有历史报告。原 P0-04 / P0-04-R1 / P0-04-R2 报告结束状态仍为 `READY_FOR_REVIEW`，这是各任务当时的真实记录；后续批准以本文件为准。

| 检查场景 | 预期 | 实际 | 状态 | 证据 |
|---|---|---|---|---|
| 接受 `c9c002d` 审查结论 | 以该提交为 P0-04 最终审查对象 | 用户确认最终审查对象为该提交，独立审查已通过 | ACCEPTED | 用户 2027-01-01 任务交接：「最终审查对象：`c9c002d36808903323d3dc7daf949fa67fde69c0`。」 |
| R-01、R-02 与 R2 竞态 | 阻塞项关闭后才能验收 | 用户确认 R-01、R-02 及 R2 竞态问题均关闭；取消与完成消息交错的独立复现测试已通过 | ACCEPTED | 同上交接 |
| Windows Actions | 最终提交对应证据须核实 | 用户确认最终提交对应的 Windows Actions 已核实成功 | ACCEPTED | 同上交接；本记录第 2 节复核 run `53001022233` |
| P0-04 状态 | 人工批准后更新为 ACCEPTED | 用户批准 P0-04 正式验收，并要求按现行治理规范完成验收记录及合并 `main` | ACCEPTED | 同上交接 |
| 历史证据 | 审查、失败与修正记录不得覆盖 | 用户要求保留全部历史审查、失败与修正证据 | ACCEPTED | 同上交接；原实验与修正报告未改写 |
| 候选依赖 | 实验通过不得升格为正式选型 | 用户要求实验依赖及工具继续作为已验证候选，不自动锁定为正式技术选型 | ACCEPTED | 同上交接 |
| REQ-001–018 | 工程实验验收不得写成功能完成 | 用户要求全部保持 PLANNED | ACCEPTED | 同上交接；TRACEABILITY 仍全部 PLANNED |
| 审查对象复核 | 合并前确认工作树仍对应已审查提交 | 任务开始时 HEAD 为 `c9c002d36808903323d3dc7daf949fa67fde69c0`，工作树干净，与 `origin/review/p0-04` 一致 | PASS | 本记录第 2 节 |

## 1. 用户批准原文要点

来源：Product Owner 2027-01-01 任务说明。

1. 按现行治理规范完成 P0-04 验收记录及合并 `main`。
2. 更新相关治理文档，将 P0-04 标记为 ACCEPTED。
3. 保留全部历史审查、失败与修正证据。
4. 实验依赖及工具继续作为已验证候选，不自动锁定为正式技术选型。
5. REQ-001–018 保持 PLANNED。
6. 起草 P0-05 SQLite / 加密 / 迁移实验 Task Brief，重点明确候选驱动、事务、加密、密钥管理、迁移、备份恢复及跨平台兼容性。
7. 明确 Q-05、Q-06 的关闭时机，禁止在相关业务持久化语义未批准时擅自实现。

同日还要求：P0-05 Task Brief 提交审阅后暂停，未经批准不得开始实验。该 Brief 的生成不等于授权实施 P0-05，也不等于把 SQLite 驱动、加密方案或 ORM 升格为正式架构决策。

## 2. 合并前复核（针对已审查提交）

复核时间：2027-01-01。对象：`c9c002d36808903323d3dc7daf949fa67fde69c0`。

| 检查 | 结果 | 状态 |
|---|---|---|
| 当前分支 / HEAD | `review/p0-04` / `c9c002d36808903323d3dc7daf949fa67fde69c0` | PASS |
| 工作树 | `git status --porcelain` 为空 | PASS |
| `origin/review/p0-04` | 同为 `c9c002d36808903323d3dc7daf949fa67fde69c0` | PASS |
| 合并前 `main` / `origin/main` | 仍为 `fd3a16223d471db83f1151ccb540349a114011e3` | PASS |
| `main` 是否为审查分支祖先 | `git merge-base --is-ancestor fd3a162 c9c002d` 成立 | PASS |
| 审查分支提交格式 | `fd3a162..c9c002d` 共 20 条，均为 `:gitmoji: shortmessage` | PASS |
| 最终提交 Windows Actions | run `53001022233`，`headSha` 为 `c9c002d36808903323d3dc7daf949fa67fde69c0`，`conclusion=success`；含 Typecheck、Unit and contract tests、Production build、Package Windows dir target、Run packaged Windows self-test | PASS |
| 仓库内 Windows 打包自检 JSON | `experiments/p0-04-desktop/evidence/windows/self-test-packaged.json`：`assertion.passed=true`，`mode=packaged`；取消后 `lastAcceptedJobId=null`，`liveWorkerCount=0` | PASS |
| ADR | `git diff main HEAD -- docs/adr` 为空；ADR 正文 32 个 | PASS |
| RTM | `REQ_ROWS 18`，全部 PLANNED | PASS |
| 历史报告 | 原 P0-04 / R1 / R2 报告保持当时 `READY_FOR_REVIEW` 记录，本任务不改写 | PASS |
| 产品功能测试 | 本阶段无正式业务实现 | N/A |
| P0-05 实验 | 当时未授权实施 | NOT_RUN |

历史报告中的 Windows 记录按当时回填对象保留：P0-04-R2 报告写明对应 `47c9b2a` 的 run `53000660586`。最终审查提交 `c9c002d` 另有成功的 run `53001022233`。本记录不改写上述历史报告。

已接受的审查结论要点（不代替用户批准）：

- 独立审查已通过，R-01、R-02 及 R2 竞态问题均关闭。
- 取消生效后，被取消任务迟到的完成结果不得写入 `lastAcceptedJobId`；Worker 仍须实际退出。
- 实验依赖及工具仍是已验证候选，不是正式锁定。
- Q-05、Q-06 不因 P0-04 验收而关闭。

## 3. 同步确认、但尚未在本记录中验证的事项

- 本记录不表示任何产品功能已实现、测试已通过，或 Phase 0 已退出。
- P0-05 仍须单独 Task Brief 审阅和授权后才能实施。
- Q-05 的多发生实例生效策略、Q-06 的快照保留期限与草稿数量细节仍未关闭。
- SQLite 驱动、加密方案、ORM / SQL builder、系统密钥库与备份格式仍待 P0-05 实验。
- Developer ID 签名、公证与正式发布仍为 N/A / 未授权。

## 4. 仍未关闭的事项

以下问题不因 P0-04 验收而关闭：

- Q-01：各场景布局和字段
- Q-02：默认存储路径、备份格式、跨设备迁移实现、恢复失败体验
- Q-03 / Q-04 剩余实现细节
- Q-05：多发生实例时当前正式成员关系的有效版本选择策略；跳过日期界面与职责完成展示。须在分组成员关系持久化实现前关闭生效策略
- Q-06：快照保留期限；同一发生实例是否最多一个可编辑草稿。须在安排版本持久化实现前确认
- Q-07–Q-10、Q-14–Q-18 中仍为 PARTIAL / OPEN / EXPERIMENT 的产品细节与技术实验项
- Q-11：P0-04 已形成候选实验证据，具体版本与工具仍未锁定
- Q-12 / Q-13：SQLite 驱动、加密、ORM、系统密钥保护与换机恢复，待 P0-05

阶段批准/拒绝：P0-04 **ACCEPTED**（用户明确批准）。Class Phase 0 整体仍未完成，不得据此进入 Phase 1，也不得将 REQ-001–018 标为已实现。
