# 策划与执行交接

固定协作模式：用户批准 → GPT 策划 → Grok Build 实施 → GPT 根据实际证据审查 → 用户批准阶段门禁。仓库记录事实，Prompt 仅指定当次任务。

1. 用户把种子包放入新仓库，分享授权访问方式或仓库快照；不分享密码、真实学生资料或发布 Token。
2. 在新 GPT 对话粘贴 [PHASE_0_PROMPT](PHASE_0_PROMPT.md) 的正文，提供仓库地址或上传压缩包。策划 GPT 先审查，不重新生成或覆盖整套文档。
3. 策划 GPT 输出精确的小批次任务（使用 [TASK_BRIEF](../templates/TASK_BRIEF.md)）；用户决定何时交给 Grok Build。
4. 第一次交接可用 [GROK_BUILD_BOOTSTRAP](GROK_BUILD_BOOTSTRAP.md)；之后使用当前阶段 Task Brief，不重复复制全部长期规则，Agent 通过仓库读取。
5. Grok Build 输出实际修改、命令结果、待解决问题与报告；GPT 必须结合可用仓库/证据核查，不能仅凭报告批准。
6. [REVIEW_PROMPT](REVIEW_PROMPT.md) 用于下一轮审查（简体中文）。通过阶段门禁后，才制订下一阶段 Prompt。

新模型或新对话也遵守相同工作流；长期规范的变更通过仓库更新，不依赖某个模型的聊天记忆。
