# 文档索引与阅读路由

此索引解决「一次性写好工程规则、每次按任务读取」的问题。先读根目录 AGENTS.md；不用每次读取全部 32 个 ADR。涉及跨模块修改时追加受影响主题。

| 文档 | 唯一职责 | 维护策略 |
|---|---|---|
| [DECISION_BASELINE](DECISION_BASELINE.md) | 已确认历史选择与证据边界 | 决策变更时经批准更新 |
| [PRD](PRD.md) | 产品定位、功能范围、目标与非目标 | 用户批准 |
| [ARCHITECTURE](ARCHITECTURE.md) | 进程/模块/依赖边界、状态与通信 | 架构变更批准 |
| [TECH_STACK](TECH_STACK.md) | 技术选型、候选依赖、验证状态 | 证据驱动 |
| [DOMAIN_MODEL](DOMAIN_MODEL.md) | 核心实体、关系、业务不变量；当前领域语义权威 | 随领域验证更新；PRD / DESIGN_SYSTEM 暂时滞后时以本文为准 |
| [RULE_ENGINE](RULE_ENGINE.md) | 约束、求解、重规划、报告 | 随算法验证更新 |
| [DESIGN_SYSTEM](DESIGN_SYSTEM.md) | 交互与视觉规范、组件边界 | 随设计验收更新 |
| [DATA_SECURITY](DATA_SECURITY.md) | 本地数据、权限、迁移、备份、隐私、日志 | 安全/数据变更需批准 |
| [TEST_STRATEGY](TEST_STRATEGY.md) | 风险分层测试及验收证据 | 风险驱动 |
| [RELEASE_POLICY](RELEASE_POLICY.md) | CI/CD、版本、更新及人工发布 | 发布策略变更需批准 |
| [TRACEABILITY](TRACEABILITY.md) | 需求状态与可验证证据 | 每次任务更新 |
| [DEFINITION_OF_DONE](DEFINITION_OF_DONE.md) | 完成定义及质量门禁 | 不得擅降 |
| [ROADMAP](ROADMAP.md) | 阶段顺序、依赖与各阶段门禁 | 各阶段批准后更新 |
| [PHASE_0](PHASE_0.md) | 可行性验证、问题登记及退出门禁 | Phase 0 记录实际结果 |
| [OPEN_QUESTIONS](OPEN_QUESTIONS.md) | 未确定事项、阻塞及决策状态 | 及时更新 |
| [adr/](adr/README.md) | 32 个独立架构决策记录 | 已确认记录不可静默改写 |
| [reports/](reports/README.md) | 实际阶段报告及证据索引 | 按真实结果累积 |
| [templates/](templates/README.md) | 任务、报告、变更与验收模板 | 可迭代 |
| [planning/](planning/README.md) | GPT 与 Grok Build 的启动及交接流程；P0-03 案例、已批准语义记录与交互旅程；P0-04 / P0-05 Task Brief | 按流程修订；示例材料与 Brief 不升格为已确认需求或正式架构 |
| [history/](history/README.md) | 课程交接与完整设计基线归档，仅作追溯 | 不作为动态规范 |

## 任务路由

| 任务类型 | 追加必读 |
|---|---|
| Phase 0 规划 | PRD、DECISION_BASELINE、PHASE_0、OPEN_QUESTIONS、TECH_STACK、最新 reports |
| 项目骨架 / IPC | ARCHITECTURE、TECH_STACK、DATA_SECURITY、ADR 03–10 |
| 数据层 / 导入 / 迁移 | DOMAIN_MODEL、DATA_SECURITY、TEST_STRATEGY、ADR 11–15、29 |
| 规则及求解 | DOMAIN_MODEL、RULE_ENGINE、TEST_STRATEGY、ADR 16–20 |
| UI / 编辑器 | PRD、DESIGN_SYSTEM、ARCHITECTURE、ADR 21–25 |
| CI / 发布 / 更新 | RELEASE_POLICY、TEST_STRATEGY、DATA_SECURITY、ADR 26–30 |
| 需求验收 / Agent 治理 | TRACEABILITY、DEFINITION_OF_DONE、ADR 31–32、相关报告 |

每次任务结束只更新相关权威文档与追踪表，避免将正文复制到阶段报告。以 commit、文件路径、命令和测试结果交接。新增 Commit 说明遵守 [AGENTS.md](../AGENTS.md) 第 8 节的 Gitmoji 格式。
