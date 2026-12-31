# P0-03 领域与交互建模报告

- 日期/报告者：2026-12-31 / Implementation Agent（Grok Build），按用户授权执行工程建模
- 基线与当前 commit / 工作树：HEAD `712fa7167e759eb40fdf7cdf2fc3ec7142d18649`（`main`，与 `origin/main` 一致）。继承未提交的 P0-02 / P0-02-R1 文档修改，未重置、覆盖或丢弃。本任务只改文档，未提交。
- 环境、运行平台、工具版本：macOS 27.3（Build 26C62）；Git 2.54.0；Python 3.9.6。本任务未安装依赖、未启动应用。
- 用户授权范围：P0-03 领域与交互建模。先持久化 P0-02 人工批准记录。不实施业务代码，不执行技术实验，不提交、不推送、不发布，不进入 P0-04。
- 总体状态：**READY_FOR_REVIEW**。P0-03 建模完成，待审查与用户核对。Class Phase 0 **未完成**。

---

## 1. 任务理解

| 项 | 内容 |
|---|---|
| 任务 ID | P0-03 / P0-03-A 至 P0-03-E |
| 目标 | 把已确认产品设计与 32 项技术决策转化为可验证的领域概念、生命周期、不变量、合成场景和最小旅程 |
| 非目标 | 重新产品策划、正式开发、锁定 schema/DTO/API、技术选型、提交推送、进入 P0-04 |
| 相关需求 | REQ-001–018，重点 REQ-002/003/005/006/007/008/009/010/011/012/013/014/018 |
| 相关 ADR | 08、13、16–22、25；32 项决策全部继承，未改写 |
| 主要风险 | 把候选语义写成已确认；用示例冒充规则词典；改写历史报告；虚报实现或测试 |

---

## 2. 变更与实际成果

| 文件/模块 | 类型 | 需求 ID | 说明 |
|---|---|---|---|
| `docs/reports/P0-02-ACCEPTANCE.md` | 文档 | P0-02 | 持久化用户对 P0-02 的正式批准及 P0-02-R1 审查通过 |
| `docs/DOMAIN_MODEL.md` | 文档 | REQ-002/003/005/006/007/012/018 | 领域概念、关系、生命周期、已确认/候选不变量 |
| `docs/planning/P0-03-SCENARIO-CASES.md` | 文档 | REQ-018 等 | 四大场景合成案例与候选验收 |
| `docs/planning/P0-03-SEMANTIC-PROPOSALS.md` | 文档 | Q-03–Q-07、Q-09、Q-04 | 10 项业务语义候选方案，推荐未标成确认 |
| `docs/planning/P0-03-INTERACTION-JOURNEYS.md` | 文档 | REQ-011/013/014/018 | 最小旅程、低保真线框、入口职责 |
| `docs/PRD.md` | 文档 | REQ-018 | 指向 P0-03 候选验收，未改已确认范围 |
| `docs/RULE_ENGINE.md` | 文档 | REQ-008/009/010 | 指向候选规则词典、工作量与锁定语义 |
| `docs/DESIGN_SYSTEM.md` | 文档 | REQ-011/013/014 | 指向概念旅程，未做视觉设计 |
| `docs/OPEN_QUESTIONS.md` | 文档 | Q-01–Q-18 | 登记 D-03-01–D-03-10，区分产品取舍与实验 |
| `docs/TRACEABILITY.md` | 文档 | REQ-001–018 | 补充建模证据位置；全部仍为 PLANNED |
| `docs/PHASE_0.md`、`docs/ROADMAP.md`、`README.md`、`docs/DECISION_BASELINE.md`、`docs/INDEX.md`、planning/reports README | 文档 | Phase 0 | 更新阶段状态与材料索引 |
| `docs/reports/P0-02-Product-Baseline-Reconciliation.md` | — | P0-02 | **未改写**。原报告仍保留当时的 `READY_FOR_REVIEW` |
| `docs/adr/*` | — | ADR-001–032 | **无修改** |

未新增依赖，未创建应用代码、测试或 CI。合成案例只使用虚构姓名与编号。

---

## 3. 建模结论摘要

- 已确认概念足以支撑四大场景的共享骨架。为解释 Assignment，补充了 PROPOSED 的 Resource / ArrangementTarget。
- 身份与成员、角色与职责、任务/安排/执行、草稿/正式版本均已分开建模。
- 已确认不变量 19 条；候选不变量 10 条，均未升格。
- 四个合成场景共用 `WS-青禾` 与同一批虚构学生，并保留座位、分组、值日、职责的资源差异。
- REQ-018 获得 `REQ-018-C01`–`C08` 候选验收，待用户确认。
- 需要用户选择的业务语义收敛为 D-03-01–D-03-10。其中 D-03-07、D-03-08 阻塞 P0-06。

---

## 4. 验收证据

| 验收 ID | 命令/检查 | 环境 | 退出码/观察结果 | 状态 | 证据路径 |
|---|---|---|---|---|---|
| P0-03-AC01 | 对照 DECISION_BASELINE / PRD / ADR 哈希；检查未再询问已确认事项 | 工作树文档 | 32 ADR 哈希与任务开始时一致；`git diff -- docs/adr` 为空；OPEN_QUESTIONS 不再询问“学生可否同时属于多个组织”或四大场景是否属于首版 | PASS | 本报告第 6 节 |
| P0-03-AC02 | 审阅 DOMAIN_MODEL 概念、归属、身份/成员、组织、分组、角色、三层模型 | `docs/DOMAIN_MODEL.md` | 工作空间、组织、身份、角色、任务、安排、执行均可由现有概念链解释 | PASS | DOMAIN_MODEL §1–§10 |
| P0-03-AC03 | 检查已确认不变量与 PROPOSED/OPEN 标记 | DOMAIN_MODEL、语义提案 | INV-C01–C19 标为已确认；INV-P01–P10 与 D-03-* 标为候选 | PASS | DOMAIN_MODEL §0、§12；SEMANTIC-PROPOSALS |
| P0-03-AC04 | 检查四场景是否具备目标、输入、共享概念、特有规则、正常/失败、历史、验收、追踪 | SCENARIO-CASES | 四个场景均有完整小节，并使用虚构数据 | PASS | `docs/planning/P0-03-SCENARIO-CASES.md` |
| P0-03-AC05 | 检查 REQ-018 候选验收是否可操作 | SCENARIO-CASES §6、PRD、RTM | 已给出 REQ-018-C01–C08，并标明待用户确认 | PASS | SCENARIO-CASES；PRD REQ-018；TRACEABILITY |
| P0-03-AC06 | 检查身份、归档、任职、任务版本、求解/撤销生命周期 | DOMAIN_MODEL §11 | 已建模，候选政策单独标记 | PASS | DOMAIN_MODEL §11 |
| P0-03-AC07 | 检查待决问题是否含案例、选项、推荐、影响、阻塞 | SEMANTIC-PROPOSALS、OPEN_QUESTIONS | 10 项业务语义均具备上述要素；驱动/算法/视觉未提前要求拍板 | PASS | SEMANTIC-PROPOSALS；OPEN_QUESTIONS |
| P0-03-AC08 | RTM 状态、链接、历史报告哈希、无代码 | 工作树 | 18 条 REQ 均为 PLANNED；历史 P0-01/P0-02 报告哈希未变；无 package.json/src/.github | PASS | 本报告第 6 节 |
| P0-03-AC09 | 检查未开发、未实验、未提交、未推送、未进入 P0-04 | git / 文件系统 | 无业务代码；未 commit/push；P0-04 仍为 PLANNED | PASS | git status；PHASE_0 |

产品功能测试、UI 实操、求解实验、数据库实验：NOT_RUN。本任务非目标。

---

## 5. 自审与修复

- 架构边界：只补充领域概念，未改进程模型或 ADR。网格/表格/看板仍是同一安排数据的呈现。
- 业务行为：无产品功能实现。N/A
- 安全/数据：未使用真实学生数据；合成案例使用虚构姓名。
- UI/真实旅程：仅概念流程和低保真线框，未实现界面。N/A
- 失败根因及重跑证据：自审发现 ER 图使用 `PERIODIC_OCCURRENCE`，与词汇表 `PeriodicTask` 不一致。已改为 `PERIODIC_TASK` 并重读该段。报告落盘后需复查内部链接。

---

## 6. 验证摘录

任务开始：

- `git rev-parse HEAD` → `712fa7167e759eb40fdf7cdf2fc3ec7142d18649`
- 工作树已含未提交 P0-02 / P0-02-R1 文档修改
- 32 个 ADR 文件及 ADR README 已记录 SHA-256

报告落盘前：

- `ADR_HASH_UNCHANGED True count 32`
- P0-02 原报告哈希 `c0864f4a0621dce45f0b83bece7c07572254cb33dccf46f28065f4fd2bba0206`，UNCHANGED
- P0-01 审计报告与验收记录哈希 UNCHANGED
- `package.json` / `src` / `.github` ABSENT
- `REQ_ROWS 18`，`ALL_PLANNED True`
- `LINKS_CHECKED 194`，`BROKEN_COUNT 0`
- 四场景关键词与 REQ-018-C01/C08 均 FOUND
- `git diff -- docs/adr` 为空

### 6.1 报告落盘后复查

本报告与 reports 索引写入后重跑：

- `ADR_COUNT 32`，`git diff -- docs/adr` 为空
- P0-01 / P0-02 历史报告哈希 UNCHANGED
- `package.json` / `src` / `.github` ABSENT
- `REQ_ROWS 18`，`ALL_PLANNED True`
- `LINKS_CHECKED 195`，`BROKEN_COUNT 0`
- PHASE_0 中 P0-02 = ACCEPTED，P0-03 = READY_FOR_REVIEW，P0-04 = PLANNED
- DOMAIN_MODEL 不再含 `PERIODIC_OCCURRENCE`
- HEAD 仍为 `712fa71`，未提交、未推送

---

## 7. 依赖和规范变化

- 未修改任何 ADR 文件或 32 项技术决策含义。
- 未新增 REQ 编号。
- RTM 仍全部 PLANNED。
- 新增的规划文档是候选材料，不是第二套权威需求。
- 无新增运行时依赖。

---

## 8. 阻塞、未验证项、限制及风险

| 项 | 状态 | 说明 |
|---|---|---|
| 产品功能实现与测试 | NOT_RUN | 本任务非目标 |
| P0-04 及后续实验 | NOT_RUN | 未授权进入 |
| D-03-01–D-03-10 | OPEN | 推荐方案待用户确认 |
| D-03-07 / D-03-08 | OPEN | 阻塞 P0-06 代表性求解与公平验证 |
| 规则词典、工作量公式、导入格式 | OPEN/PARTIAL | 未擅自决定 |
| 本任务文档尚未提交 | — | 按授权不擅自提交 |

剩余风险：

1. 若用户不确认最小规则词典和工作量语义，P0-06 不能把合成样例写成正式实验输入。
2. 候选实体名如 ArrangementTarget 仍可能在确认后改名，当前不是 schema。
3. 历史正式版本只读、执行纠错、导入整批事务都还是推荐，实现前必须再确认。
4. P0-02 原报告保持当时状态，审查时应以 `P0-02-ACCEPTANCE.md` 作为批准证据。
5. 公开仓库后续严禁提交学生数据、密钥和 Token。

未发现需要停工的规范冲突。P0-02 原报告写“待审查”属于历史记录，不与当前批准记录互相覆盖。

---

## 9. 是否达到阶段门禁

对照 P0-03 验收标准：已确认决策继承、领域概念、不变量区分、四场景案例、REQ-018 候选验收、生命周期、待决问题分类、文档/RTM 一致、未越权开发，均已给出可定位证据。P0-03 门禁仍需审查与用户核对业务语义。

对照 Phase 0 退出标准：产品范围已在 P0-02 获批；关键业务语义仍待确认；技术实验尚未开始。

**Class Phase 0 未完成。** 不进入 P0-04。

人工批准：待审查与用户确认。
