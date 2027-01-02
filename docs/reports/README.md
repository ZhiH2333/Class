# 阶段报告与证据

生成报告时按实际任务命名，用 templates/PHASE_REPORT.md；技术验证用 VALIDATION_RECORD，人工检查用 ACCEPTANCE_RECORD。报告不覆盖历史，不复制整套规范，不存真实学生数据或密钥。报告中的历史提交说明按当时实际记录保留；新增 Commit 使用 `:gitmoji: shortmessage`。

| 文件 | 说明 |
|---|---|
| [PHASE_0_INITIAL_STATUS.md](PHASE_0_INITIAL_STATUS.md) | 种子包生成时的初始状态快照，不代表当前进度 |
| [P0-01-Engineering-Baseline-Audit.md](P0-01-Engineering-Baseline-Audit.md) | P0-01 只读审计原报告归档 |
| [P0-01-ACCEPTANCE.md](P0-01-ACCEPTANCE.md) | P0-01 人工批准及同步授权记录 |
| [P0-02-Product-Baseline-Reconciliation.md](P0-02-Product-Baseline-Reconciliation.md) | P0-02 产品基线核对报告 |
| [P0-02-ACCEPTANCE.md](P0-02-ACCEPTANCE.md) | P0-02 人工批准及 P0-02-R1 审查通过记录 |
| [P0-03-Domain-Interaction-Modeling.md](P0-03-Domain-Interaction-Modeling.md) | P0-03 领域与交互建模报告 |
| [P0-03-R1-Domain-Model-Reconciliation.md](P0-03-R1-Domain-Model-Reconciliation.md) | P0-03-R1 领域模型修正报告 |
| [P0-03-Final-Wrap-up.md](P0-03-Final-Wrap-up.md) | P0-03 最终收尾及 Gitmoji 规范更新报告 |
| [P0-03-ACCEPTANCE.md](P0-03-ACCEPTANCE.md) | P0-03 人工批准、审查结论接受及合并授权记录 |
| [P0-04-BRIEF-APPROVAL.md](P0-04-BRIEF-APPROVAL.md) | P0-04 Task Brief 批准及隔离实验授权记录 |
| [P0-04-VALIDATION.md](P0-04-VALIDATION.md) | P0-04 Electron / IPC / Worker 技术验证记录 |
| [P0-04-Electron-IPC-Experiment.md](P0-04-Electron-IPC-Experiment.md) | P0-04 隔离实验阶段报告 |
| [P0-04-R1-VALIDATION.md](P0-04-R1-VALIDATION.md) | P0-04-R1 自检与 Worker 生命周期验证记录 |
| [P0-04-R1-Self-Test-and-Worker-Lifecycle.md](P0-04-R1-Self-Test-and-Worker-Lifecycle.md) | P0-04-R1 定向修正报告 |
| [P0-04-R2-VALIDATION.md](P0-04-R2-VALIDATION.md) | P0-04-R2 取消与完成消息竞态验证记录 |
| [P0-04-R2-Cancel-Done-Race.md](P0-04-R2-Cancel-Done-Race.md) | P0-04-R2 定向修正报告 |
| [P0-04-ACCEPTANCE.md](P0-04-ACCEPTANCE.md) | P0-04 人工批准、审查结论接受及合并授权记录 |
| [P0-05-BRIEF-APPROVAL.md](P0-05-BRIEF-APPROVAL.md) | P0-05 Task Brief 批准及隔离实验授权记录 |
| [P0-05-VALIDATION.md](P0-05-VALIDATION.md) | P0-05 SQLite / 加密 / 迁移技术验证记录 |
| [P0-05-Data-Layer-Experiment.md](P0-05-Data-Layer-Experiment.md) | P0-05 隔离实验阶段报告 |

截图、日志、测试产物如确需保存，明确是否可提交、是否已脱敏、对应 commit/环境及来源。大体积 CI 产物可以使用可靠链接与标识，不应猜测路径。状态值遵守 DEFINITION_OF_DONE；报告完成不能代替人工验收。
