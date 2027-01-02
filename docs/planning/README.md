# 策划与执行交接

固定协作模式：用户批准 → GPT 策划 → Grok Build 实施 → GPT 根据实际证据审查 → 用户批准阶段门禁。仓库记录事实，Prompt 仅指定当次任务。已授权任务范围内，Implementation Agent 可本地 Commit 并推送审查分支；合并至 `main` 与正式发布仍须人工批准。提交说明必须使用 `:gitmoji: shortmessage`，详见 [AGENTS.md](../../AGENTS.md) 第 8 节。

1. 用户把种子包放入新仓库，分享授权访问方式或仓库快照；不分享密码、真实学生资料或发布 Token。
2. 在新 GPT 对话粘贴 [PHASE_0_PROMPT](PHASE_0_PROMPT.md) 的正文，提供仓库地址或上传压缩包。策划 GPT 先审查，不重新生成或覆盖整套文档。
3. 策划 GPT 输出精确的小批次任务（使用 [TASK_BRIEF](../templates/TASK_BRIEF.md)）；用户决定何时交给 Grok Build。
4. 第一次交接可用 [GROK_BUILD_BOOTSTRAP](GROK_BUILD_BOOTSTRAP.md)；之后使用当前阶段 Task Brief，不重复复制全部长期规则，Agent 通过仓库读取。
5. Grok Build 输出实际修改、命令结果、待解决问题与报告；GPT 必须结合可用仓库/证据核查，不能仅凭报告批准。
6. [REVIEW_PROMPT](REVIEW_PROMPT.md) 用于下一轮审查（简体中文）。通过阶段门禁后，才制订下一阶段 Prompt。

新模型或新对话也遵守相同工作流；长期规范的变更通过仓库更新，不依赖某个模型的聊天记忆。

## P0-03 建模材料

以下文件记录 P0-03 的合成案例、业务语义和概念旅程。案例与旅程仍是示例；D-03-01 至 D-03-10 已由 Product Owner 批准：

- [P0-03-SCENARIO-CASES.md](P0-03-SCENARIO-CASES.md)：四大场景合成业务案例与 REQ-018 候选验收
- [P0-03-SEMANTIC-PROPOSALS.md](P0-03-SEMANTIC-PROPOSALS.md)：已批准业务语义及原选项追溯
- [P0-03-INTERACTION-JOURNEYS.md](P0-03-INTERACTION-JOURNEYS.md)：最小交互旅程与低保真线框

## P0-04 任务说明

- [P0-04-TASK-BRIEF.md](P0-04-TASK-BRIEF.md)：Electron / React / TypeScript / IPC 隔离实验 Task Brief。Product Owner 已于 2026-12-31 批准按该 Brief 实施；批准记录见 [P0-04-BRIEF-APPROVAL.md](../reports/P0-04-BRIEF-APPROVAL.md)。P0-04 已于 2027-01-01 验收。Brief 本身仍不是实施证据，也不是正式架构决策。

## P0-05 任务说明

- [P0-05-TASK-BRIEF.md](P0-05-TASK-BRIEF.md)：SQLite / 加密 / 迁移隔离实验 Task Brief。Product Owner 已于 2027-01-02 批准按该 Brief 实施；批准记录见 [P0-05-BRIEF-APPROVAL.md](../reports/P0-05-BRIEF-APPROVAL.md)。Brief 本身仍不是实施证据，也不是正式架构决策。Q-05、Q-06 的关闭时机见该 Brief；在相关业务持久化语义批准前，禁止擅自实现。实施证据见 [P0-05-VALIDATION.md](../reports/P0-05-VALIDATION.md) 与 [P0-05-Data-Layer-Experiment.md](../reports/P0-05-Data-Layer-Experiment.md)。
