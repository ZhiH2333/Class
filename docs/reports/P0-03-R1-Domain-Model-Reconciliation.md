# P0-03-R1 领域模型修正报告

- 日期/报告者：2026-12-31 / Implementation Agent（Grok Build）
- 基线与当前 commit / 工作树：HEAD `712fa7167e759eb40fdf7cdf2fc3ec7142d18649`（`main`）。继承未提交的 P0-02、P0-03 文档修改，未重置或丢弃。本任务只改文档，未提交。
- 环境、运行平台、工具版本：macOS 27.3；Git 2.54.0；Python 3.9.6。未安装依赖，未启动应用。
- 用户授权范围：P0-03-R1 领域模型修正。落实已批准的十项业务决策及首版规则词典，修复审查缺陷。不编写正式业务代码，不执行 P0-04，不提交、不推送。
- 总体状态：**READY_FOR_REVIEW**。P0-03 保持待最终审查。Class Phase 0 **未完成**。

原 P0-03 报告 [P0-03-Domain-Interaction-Modeling.md](P0-03-Domain-Interaction-Modeling.md) 保持原历史状态，本任务未改写。

---

## 1. 任务理解

| 项 | 内容 |
|---|---|
| 任务 ID | P0-03-R1 |
| 目标 | 持久化已批准决策，修复周期归属、执行分离、成员/任职权威、公平性、重规划边界和案例一致性 |
| 非目标 | P0-04、正式开发、锁定 schema/API/算法、提交推送 |
| 相关需求 | REQ-002–012、REQ-018 |
| 相关 ADR | 08、13、16–22；32 项决策未改写 |

---

## 2. 已批准决策登记

来源：Product Owner 2026-12-31 P0-03-R1 任务说明。落点：`docs/DECISION_BASELINE.md`、`docs/OPEN_QUESTIONS.md`、`docs/planning/P0-03-SEMANTIC-PROPOSALS.md`、`docs/DOMAIN_MODEL.md`、`docs/RULE_ENGINE.md`、`docs/PRD.md`。

| ID | 状态 |
|---|---|
| D-03-01 至 D-03-10 | 已批准并持久化 |
| 首版最小规则词典及基础 AND/OR 组合 | 已批准并写入 RULE_ENGINE |

Q-03、Q-04、Q-05、Q-06、Q-07、Q-09 仍为 PARTIAL，因为还保留格式、公式、界面或实验细节；已解决的业务语义不再标成待用户选择。

---

## 3. 审查缺陷修复

| ID | 修复 |
|---|---|
| R1-01 | 引入概念名 TaskOccurrence 作为安排上下文。TaskDefinition 持有周期政策；每期独立管理草稿、当前正式版本、历史版本和执行记录。值日案例用 `OCC-DUTY-W1` / `OCC-DUTY-W2` 证明后一期不覆盖前一期 |
| R1-02 | 座位、分组正式化不再写成执行事实。正式化不自动制造执行完成记录 |
| R1-03 | 当前 GroupMembership 改为正式安排的派生/受控投影。草稿不影响正式成员查询。存储方式留待 P0-05 |
| R1-04 | 任职与职责分配分离。须先有有效任职才能按资格安排。正式化不静默改变任职 |
| R1-05 | 区分实际工作量、可参与机会、请假和公平性目标。增加请假正反例，禁止隐性欠账 |
| R1-06 | 区分明确锁定、默认保护和有限交换。扩大范围须确认。保留 ADR-019 分阶段搜索 |
| R1-07 | 七色花班统一为 7 名成员；职责案例先任职后分配再记录执行；REQ-018 候选验收扩展为 C01–C11 |

---

## 4. 变更与实际成果

| 文件/模块 | 类型 | 需求 ID | 说明 |
|---|---|---|---|
| `docs/DOMAIN_MODEL.md` | 文档 | REQ-002–012/018 | 发生实例、执行分离、成员投影、任职分离、已批准不变量 |
| `docs/RULE_ENGINE.md` | 文档 | REQ-008/009/010 | 已批准词典、公平性分离、重规划边界 |
| `docs/PRD.md` | 文档 | REQ-002–004/006/008–010/012/018 | 写入已批准验收语义 |
| `docs/TRACEABILITY.md` | 文档 | REQ-001–018 | 更新建模证据；全部仍 PLANNED |
| `docs/OPEN_QUESTIONS.md` | 文档 | Q-01–Q-18、D-03-* | 决策关闭，Q 条目保留剩余未决细节 |
| `docs/DESIGN_SYSTEM.md` | 文档 | REQ-010/012 | 仅更新正式化、只读和锁定交互语义 |
| `docs/DECISION_BASELINE.md` | 文档 | D-03-01–10 | 登记批准事实及来源 |
| `docs/planning/P0-03-SCENARIO-CASES.md` | 文档 | REQ-018 | 修正案例与候选验收 |
| `docs/planning/P0-03-INTERACTION-JOURNEYS.md` | 文档 | REQ-011/013 | 修正旅程中的正式化、执行、任职和锁定 |
| `docs/planning/P0-03-SEMANTIC-PROPOSALS.md` | 文档 | D-03-* | 改为已批准决策记录 |
| `docs/PHASE_0.md`、`docs/INDEX.md`、planning/reports README | 文档 | Phase 0 | 状态与索引 |
| `docs/reports/P0-03-Domain-Interaction-Modeling.md` | — | P0-03 | **未改写** |
| `docs/adr/*` | — | ADR-001–032 | **无修改** |

未新增依赖，未创建应用代码、测试或 CI。

---

## 5. 验收证据

| 验收 ID | 命令/检查 | 环境 | 退出码/观察结果 | 状态 | 证据路径 |
|---|---|---|---|---|---|
| R1-AC01 | 检索批准文本与词典 | 工作树文档 | D-03-01–10 与最小词典已写入基线、问题登记、领域/规则/PRD | PASS | DECISION_BASELINE；RULE_ENGINE；OPEN_QUESTIONS |
| R1-AC02 | 检查 TaskOccurrence 与连续两期案例 | DOMAIN_MODEL、场景案例 | 版本生命周期归属发生实例；W1/W2 互不覆盖 | PASS | DOMAIN_MODEL §7；SCENARIO-CASES §3 |
| R1-AC03 | 检查正式化与执行表述 | 场景案例、旅程 | 座位/分组正式化不再写成执行；正式化不自动制造完成记录 | PASS | SCENARIO-CASES；INTERACTION-JOURNEYS |
| R1-AC04 | 检查成员投影与任职分离 | DOMAIN_MODEL、职责/分组案例 | 无双正式成员来源；无任职循环；正式化不改任职 | PASS | DOMAIN_MODEL §5–§6 |
| R1-AC05 | 检查请假正反例 | 值日案例、RULE_ENGINE | 统计较低不等于欠账；反例明确禁止强制补偿 | PASS | SCENARIO-CASES §3.6 |
| R1-AC06 | 检查锁定/保护/交换/确认 | RULE_ENGINE、DOMAIN_MODEL | 明确锁定不可变；默认保护且允许有限交换；扩大须确认 | PASS | RULE_ENGINE §4 |
| R1-AC07 | 核对四场景人数、资源、安排、执行 | 场景案例 | 七色花班统一 7 人；职责先任职后分配再执行 | PASS | SCENARIO-CASES §0–§4 |
| R1-AC08 | 检查 REQ-018 候选验收 | SCENARIO-CASES §6 | 已覆盖共享规则、求解、独立校验、编辑与版本，C01–C11 | PASS | SCENARIO-CASES §6 |
| R1-AC09 | ADR diff、RTM、代码检查 | 仓库 | ADR diff 为空；18 条 REQ 均为 PLANNED；无 package.json/src/.github | PASS | 本报告第 6 节 |
| R1-AC10 | 链接、历史报告哈希、diff --check | 工作树 | 原 P0-03 报告哈希未变；`git diff --check` 无输出 | PASS | 本报告第 6 节 |

产品功能测试、P0-04 实验：NOT_RUN。

---

## 6. 验证摘录

报告落盘前：

- HEAD `712fa7167e759eb40fdf7cdf2fc3ec7142d18649`
- `git diff -- docs/adr` 为空
- 原 P0-03 报告 SHA-256 `d61fb7fb392f85372be4967b914ec03462c69dbf6a6a431e84581837d9d11e4a`，未改写
- 原 P0-02 报告哈希未变
- `REQ_ROWS 18`，`ALL_PLANNED True`
- 缺陷短语“正式座位表已生效”“6 名成员”“正式化后写入或更新本月 Appointment”均 ABSENT
- `git diff --check` 无输出
- 当时内部链接 199，失效 1，原因是 reports 索引已指向尚未写入的本报告

### 6.1 报告落盘后复查

本报告写入后重跑：

- 原 P0-03 报告哈希未变
- `git diff -- docs/adr` 为空
- `ALL_PLANNED True`
- `LINKS_CHECKED 200`，`BROKEN_COUNT 0`
- `git diff --check` 退出码 0
- P0-03 = READY_FOR_REVIEW，P0-04 = PLANNED
- 无 `package.json` / `src` / `.github`

---

## 7. 自审与修复

- 架构边界：只修正领域语义，未改 ADR 或进程模型。
- 业务行为：无产品功能实现。N/A
- 安全/数据：继续只用虚构学生资料。
- UI/真实旅程：只更新概念旅程。N/A
- 失败根因及重跑证据：落盘前链接检查发现本报告尚未创建。写入本报告后重跑。

---

## 8. 依赖和规范变化

- 未修改任何 ADR。
- 未新增 REQ 编号。
- RTM 全部保持 PLANNED。
- D-03-01–10 从候选转为已批准。
- 无新增运行时依赖。

---

## 9. 阻塞、未验证项、限制及风险

| 项 | 状态 | 说明 |
|---|---|---|
| 产品功能实现与测试 | NOT_RUN | 本任务非目标 |
| P0-04 及后续实验 | NOT_RUN | 未授权进入 |
| 公平性公式、规则参数格式、算法 | OPEN | 留待 P0-06 |
| GroupMembership 存储方式 | OPEN | 留待 P0-05 |
| REQ-018 候选验收 | 待最终人工审查 | 尚未成为正式验收口径 |
| 本任务文档尚未提交 | — | 按授权不擅自提交 |

剩余风险：公式未定前，P0-06 仍不能把公平性数字写成产品承诺。TaskOccurrence 等名称仍是概念名，不是 schema。

---

## 10. 是否达到阶段门禁

对照 R1 验收标准：决策持久化、周期归属、执行分离、成员/任职一致性、请假政策、重规划边界、案例一致性和 REQ-018 共享能力检查均已给出文档证据。P0-03 仍为 **READY_FOR_REVIEW**，等待 Planning Agent 最终审查及 Product Owner 批准。

**Class Phase 0 未完成。** 不进入 P0-04。

人工批准：待确认。
