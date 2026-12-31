# P0-02 产品基线核对报告

- 日期/报告者：2026-12-31 / 本任务按用户指定由工程策划角色执行文档核对与增量合并
- 基线与当前 commit / 工作树：起始 HEAD `712fa7167e759eb40fdf7cdf2fc3ec7142d18649`（`main`，与 `origin/main` 一致）。本任务只改文档，未提交。结束时工作树含未提交文档变更。
- 环境、运行平台、工具版本：Darwin 27.3.0 arm64；Git 2.54.0；Python 3.9.6。本任务未安装依赖、未启动应用。
- 用户授权范围：P0-02 产品基线核对。不实施业务代码或应用骨架，不安装本任务不需要的依赖，不提交、不推送、不发布，不进入 P0-03。
- 总体状态：**READY_FOR_REVIEW**。P0-02 文档核对完成，待审查与用户确认。Class Phase 0 **未完成**。

输入：用户提供的《Class 项目完整设计基线与工程交接》，已归档为 [docs/history/Class-Complete-Design-Baseline.md](../history/Class-Complete-Design-Baseline.md)。实时规范以 PRD 与主题文档为准。

---

## 1. 决策差异清单

分类：已记录且一致 / 已确认但尚未完整记录 / 真正规范冲突 / 待产品决策 / 待技术验证。

| 基线条目 | 核对前仓库状态 | 分类 | 处理 |
|---|---|---|---|
| 产品定位：教育、零基础教师、桌面、本地优先、非企业/志愿 | PRD / DECISION_BASELINE 已写 | 已记录且一致 | 继承 |
| 核心能力含组织、人员、任务、求解、执行，不只是座位 | README/PRD 有方向，但首版场景仍把值日等标成待核实 | 已确认但尚未完整记录 | 写入 PRD、README、DECISION_BASELINE |
| 四大首版核心场景及共享领域/规则/求解/编辑 | PRD 写明“是否为首版核心需 Phase 0 核实”；Q-01 OPEN | 已确认但尚未完整记录 | 关闭场景清单争议；新增 REQ-018；场景细节仍 PARTIAL |
| 独立工作空间、自动管理路径、创建/打开/切换、隔离 | REQ-001 已覆盖建立/切换/重开/隔离 | 已记录且一致 | 补全打开与用户无需了解 SQLite |
| 工作空间整体备份、导入、恢复、迁移 | REQ-015 有备份恢复迁移，但未明确工作空间级产品能力 | 已确认但尚未完整记录 | 写入 REQ-001/015、DATA_SECURITY |
| 存储路径、备份格式、跨设备迁移实现 | 原文即要求工程验证 | 待技术验证 | Q-02 改为 EXPERIMENT |
| 组织优先、自定义多层、示例非固定结构 | 已记录 | 已记录且一致 | 补“层级/名称/用途由教师配置” |
| 统一学生身份、成员关系、禁止仅按姓名合并 | 已记录 | 已记录且一致 | 继承 |
| 身份匹配、重复导入、归档细节 | Q-03 OPEN | 待产品决策 | 保持 PARTIAL，列入 P0-03 |
| 分组集合按集合配置重叠 | 已记录 | 已记录且一致 | 补“一组织多集合、不同用途” |
| 角色与职责关联但非同一概念；业务角色非权限角色 | REQ-006 有角色职责，细节待确认 | 已确认但尚未完整记录 | 补任职期限、多人任职、周期任务 |
| Task / Arrangement / Execution 三层分离 | 已记录 | 已记录且一致 | 明确四大场景复用 |
| 类型化声明式规则、可视化配置、禁止任意代码/SQL | 已记录 | 已记录且一致 | 补组合逻辑与可行动冲突反馈 |
| 规则词典、参数范围、首版规则类型 | Q-07 OPEN | 待产品决策 | 保持 PARTIAL |
| 加权工作量公平 | 已记录方向，公式未定 | 已记录且一致 / 待产品决策 | 补执行记录、历史累计、场景目标 |
| 请假不自动形成欠账 | 仓库未写 | 已确认但尚未完整记录 | 写入 PRD、RULE_ENGINE、DOMAIN_MODEL |
| 工作量公式、周期、单位、其他例外 | 未确认 | 待产品决策 | Q-07 保留未决部分 |
| 渐进式混合求解、不承诺全局最优、失败分类、结构化报告 | ADR 16–20 与 RULE_ENGINE 已写 | 已记录且一致 | 继承，未改 ADR |
| 首次安排优先公平、临时调整优先稳定、五步局部搜索 | 已记录 | 已记录且一致 | 继承 |
| 网格/表格/看板共享同一安排数据 | 仓库未写 | 已确认但尚未完整记录 | 写入 DESIGN_SYSTEM、ARCHITECTURE、REQ-011 |
| 草稿/正式分离、确认后正式化、不静默覆盖 | 已记录 | 已记录且一致 | 补保留旧正式版本；区分业务发布与软件发布 |
| Excel/CSV、字段映射、开放导出 | 方向已记录 | 已记录且一致 | 格式契约仍 OPEN（Q-04） |
| Dashboard + 混合导航、首次任务引导、空状态不堆面板 | 已记录 | 已记录且一致 | 补“完成首次安排” |
| 统一命令入口、斜杠命令、无 AI 可用 | 已记录位置与搜索 | 已确认但尚未完整记录 | 补 Ctrl/Cmd + K、全局调用、上下文影响 AI |
| 可选 AI/MCP、BYOK、授权、最小化、MCP 权限受控 | 方向已记录 | 已确认但尚未完整记录 | 补 BYOK、不可强制购买、默认不发送完整学生资料 |
| AI/MCP 实现与开发阶段 | Q-17 OPEN | 待产品决策 | 保持 PARTIAL |
| 32 项技术决策 | ADR 与基线一致 | 已记录且一致 | 未改写 ADR |
| 本机开发、云端 CI 验证 Windows、隔离原型、候选依赖安装 | P0-01 后由用户批准，仓库未记录 | 已确认但尚未完整记录 | 写入 P0-01 验收记录与 PHASE_0 |
| 具体 ORM、驱动、加密、组件库、依赖版本 | TECH_STACK 待验证 | 待技术验证 | 不提前锁定 |

**真正规范冲突：** 未发现需要停工的 ADR 或已确认需求互相否定。核对前的主要问题是种子文档把已恢复确认的产品范围仍写成“待核实”，属于记录不完整，不是两套已确认规范对打。

历史交接稿 ADR-28 写作「B」、现行基线为「B（增强）」仍只存在于 history，不作为动态规范。

---

## 2. 已确认事项到权威文档的映射

| 已确认事项 | 权威落点 |
|---|---|
| 四大首版核心场景与共享能力 | PRD §4、REQ-018、DOMAIN_MODEL、RULE_ENGINE、TEST_STRATEGY |
| 工作空间备份/导入/恢复/迁移 | PRD REQ-001/015、DATA_SECURITY |
| 角色、任职、职责、期限、多人任职、周期任务 | PRD REQ-006、DOMAIN_MODEL |
| 加权工作量公平、请假不自动欠账 | PRD REQ-009、RULE_ENGINE、DOMAIN_MODEL |
| 网格/表格/看板同源 | PRD REQ-011、DESIGN_SYSTEM、ARCHITECTURE、DOMAIN_MODEL |
| 草稿、正式版本、历史版本、执行记录分离 | PRD REQ-012、DOMAIN_MODEL |
| Ctrl/Cmd + K 与上下文感知 | PRD REQ-014、DESIGN_SYSTEM |
| 可选 AI/MCP、BYOK、隐私边界 | PRD REQ-016、DATA_SECURITY、TECH_STACK |
| 32 项技术决策 | DECISION_BASELINE 技术表、ADR 原文（未改） |

未把历史归档写成第二套实时规范。未虚构规则词典、字段合同、公式或界面布局。

---

## 3. 变更与实际成果

| 文件/模块 | 类型 | 需求 ID | 说明 |
|---|---|---|---|
| `docs/PRD.md` | 文档 | REQ-001–018 | 合并已确认范围，更新验收描述，新增 REQ-018 |
| `docs/DECISION_BASELINE.md` | 文档 | 产品基线 | 更新产品摘要与来源；32 项技术表保持原含义 |
| `docs/DOMAIN_MODEL.md` | 文档 | REQ-002/003/005/006/007/012 | 补任职、周期任务、场景共享、请假不欠账 |
| `docs/RULE_ENGINE.md` | 文档 | REQ-008/009/010 | 补公平输入、请假政策、失败可行动反馈 |
| `docs/DESIGN_SYSTEM.md` | 文档 | REQ-011/013/014 | 补多视图、Ctrl/Cmd + K、首次安排 |
| `docs/DATA_SECURITY.md` | 文档 | REQ-001/015/016 | 补工作空间级备份迁移与 AI/MCP 边界 |
| `docs/ARCHITECTURE.md` | 文档 | REQ-011 | 明确多视图不得形成独立业务副本 |
| `docs/TRACEABILITY.md` | 文档 | REQ-001–018 | 更新验收计划；全部仍为 PLANNED |
| `docs/OPEN_QUESTIONS.md` | 文档 | Q-01–Q-18 | 关闭已决部分，区分产品取舍与实验 |
| `docs/PHASE_0.md`、`docs/ROADMAP.md`、`README.md` | 文档 | Phase 0 | 更新为进行中；P0-01 ACCEPTED |
| `docs/reports/P0-01-Engineering-Baseline-Audit.md` | 文档 | Q-18 | 归档 P0-01 原报告，未重跑其探测命令 |
| `docs/reports/P0-01-ACCEPTANCE.md` | 文档 | Q-18 | 记录用户人工批准与同步授权 |
| `docs/history/Class-Complete-Design-Baseline.md` | 文档 | 产品基线 | 交接输入归档 |
| `docs/TEST_STRATEGY.md`、`docs/RELEASE_POLICY.md`、`docs/TECH_STACK.md`、`docs/INDEX.md`、`AGENTS.md`、planning/history/reports README | 文档 | 追踪与状态 | 同步已确认范围或过时状态 |
| `docs/adr/*` | — | ADR-001–032 | **无修改** |

未新增依赖，未创建应用代码、测试或 CI。

---

## 4. 验收证据

| 验收 ID | 命令/检查 | 环境 | 退出码/观察结果 | 状态 | 证据路径 |
|---|---|---|---|---|---|
| AC01 | 对照完整基线检查 PRD/主题文档关键词与章节 | 工作树文档 | 四大场景、工作空间迁移、任职、请假不欠账、三视图、草稿正式分离、Ctrl/Cmd + K、BYOK 均已落入权威文档 | PASS | 本报告第 1–2 节；覆盖脚本输出见第 6 节 |
| AC02 | 任务开始时记录 32 个 ADR 与 ADR 索引 SHA-256，结束后重算；`git diff -- docs/adr`；比较 DECISION_BASELINE 32 行技术表 | 本仓库 | 32 ADR 与 ADR README 哈希不变；ADR diff 为空；技术表 32 行与 HEAD 一致 | PASS | 第 6 节 |
| AC03 | 检索过时“首版场景待核实”、失效链接、PRD/RTM REQ 对齐 | 工作树文档 | 动态规范中不再把四大场景写成未确认；PRD 与 RTM 均为 REQ-001–018；报告落盘后内部链接 168 条、失效 0 | PASS | 第 6 节 |
| AC04 | 解析 RTM 状态列 | `docs/TRACEABILITY.md` | 18 条均为 PLANNED，证据列为 `—`，无 IMPLEMENTED/VERIFIED/ACCEPTED | PASS | `docs/TRACEABILITY.md` |
| AC05 | 检查 OPEN_QUESTIONS 状态与 P0-03 清单 | `docs/OPEN_QUESTIONS.md` | Q-02/Q-11–Q-16 标 EXPERIMENT；产品剩余项标 PARTIAL/OPEN；P0-03 清单说明工程影响 | PASS | `docs/OPEN_QUESTIONS.md` |
| AC06 | 核对 P0-01 归档、验收记录、PHASE_0、ROADMAP | 工作树文档 | P0-01 原报告已归档；批准结论来自用户交接原文；Phase 0 = IN_PROGRESS；P0-02 = READY_FOR_REVIEW | PASS | reports 与 PHASE_0 / ROADMAP |
| AC07 | 本报告列出修改文件、映射、风险与验证 | 本任务 | 见本文 | PASS | 本文件 |

### 本任务实际执行的检查命令

| 命令 | 退出码 | 必要输出 |
|---|---|---|
| `git rev-parse HEAD` | 0 | `712fa7167e759eb40fdf7cdf2fc3ec7142d18649` |
| `git status -sb`（任务开始） | 0 | `## main...origin/main`，工作树干净 |
| `git log -15 --oneline` | 0 | 仅 `712fa71 :memo: docs` |
| Python：ADR/REQ/链接/覆盖核查（报告落盘前） | 0 | ADR 哈希不变；技术表 32 行一致；REQ-001–018 对齐且全部 PLANNED；覆盖检查 PASS；当时内部链接 166，失效 1（指向尚未写入的本报告） |
| Python：报告落盘后复查链接、ADR diff、RTM、过时措辞 | 0 | 内部链接 168，失效 0；`git diff -- docs/adr` 为空；18 条 REQ 均为 PLANNED；动态规范无“是否为首版核心”残留 |
| `git diff -- docs/adr` | 0 | 空 |
| `git diff --stat`（报告落盘前） | 0 | 21 个已跟踪文档变更；当时尚未包含本报告 |
| `ls package.json src .github` | 非 0 | 三者均不存在 |

未执行：P0-01 环境探测重跑、依赖安装、Electron 启动、Windows/CI 实跑、产品功能测试、提交、推送。

---

## 5. 自审与修复

- 架构边界：只补充“多视图不得形成独立业务副本”，未改进程模型或 ADR。
- 业务行为：无产品功能实现。N/A
- 安全/数据：未使用真实学生数据；公开仓库风险仍在。
- UI/真实旅程：未做界面。N/A
- 失败根因及重跑证据：报告落盘前链接检查发现 `docs/reports/README.md` 指向尚未创建的本报告。写入本报告后重跑链接检查，失效数为 0。

---

## 6. 验证摘录

报告落盘前脚本结论：

- `ADR_HASH_UNCHANGED True count 32`
- `ADR_README_UNCHANGED True`
- `BASELINE_TABLE_EQUAL True rows 32`
- `REQ_IDS_MATCH True`
- `ALL_PLANNED True count 18`
- 覆盖检查：四大场景、工作空间备份迁移、任职、请假不欠账、三视图、Ctrl/Cmd + K、BYOK、草稿正式分离均为 PASS
- `CODE_OR_CONFIG []`
- 当时 `BROKEN_COUNT 1`，唯一失效链接为本报告路径

报告落盘后复查：

- `LINKS_CHECKED 168`
- `BROKEN_COUNT 0`
- `ADR_DIFF_NAMES ''`
- `ALL_PLANNED True 18`
- 动态规范过时措辞检查仅命中本报告对核对前状态的描述，不构成现行规范冲突

P0-01 原报告中的工具链、网络、签名、VM 结论未被本任务重新测量，继续以归档报告为准。

---

## 7. 依赖和规范变化

- 新增 REQ-018，用于追踪此前没有独立需求 ID 的“四大首版核心场景共享能力”。未给已有 REQ 重复编号。
- 未修改任何 ADR 文件或 32 项技术决策含义。
- RTM 已更新验收描述，状态全部保持 PLANNED。
- 无新增运行时依赖。

---

## 8. 阻塞、未验证项、限制及风险

| 项 | 状态 | 说明 |
|---|---|---|
| 产品功能实现与测试 | NOT_RUN | 本任务非目标 |
| P0-03 领域建模 | NOT_RUN | 未授权进入 |
| 候选依赖安装与隔离原型 | NOT_RUN | 已批准，但本任务不需要 |
| Windows / GitHub Actions 实跑 | NOT_RUN | 用户已批准云端 CI 路径，workflow 尚未建立 |
| 工作量公式、规则词典、身份匹配、导入格式 | OPEN/PARTIAL | 见 OPEN_QUESTIONS，不在本次擅自决定 |
| 包管理器、公开仓库预期、Developer ID、Phase 0 预算 | OPEN | P0-01 提出后本次交接未逐条回答 |
| 本任务文档尚未提交 | — | 按授权不擅自提交 |

剩余风险：

1. P0-02 文档仍待审查；在用户确认前，不应把本次合并当成 Phase 0 产品范围门禁已退出。
2. 四大场景的“最简可用”边界仍需 P0-03 样例，否则后续容易做成只有座位可用，或一次膨胀全部高级规则。
3. 工作空间备份格式与跨设备迁移仍待 P0-05，不能在文档中写成已验证。
4. Windows 验证依赖尚未落地的 GitHub Actions。
5. 公开仓库后续严禁提交学生数据、密钥和 Token。

---

## 9. P0-03 剩余问题（摘要）

完整清单见 [OPEN_QUESTIONS.md](../OPEN_QUESTIONS.md) 的「P0-03 领域建模剩余问题」。优先影响建模的是：身份匹配与归档、组织删除后的历史保留、任职/周期语义、执行纠错与旧正式版本是否只读、首版规则词典、工作量计量语义、四大场景最简旅程。存储路径、备份格式、驱动、算法、视觉和 AI 接入阶段不作为 P0-03 前置用户决策。

---

## 10. 是否达到阶段门禁

对照 P0-02 验收标准：文档覆盖、ADR 未改写、RTM 真实状态、问题分类、P0-01 状态记录和本报告均已给出可定位证据。P0-02 门禁仍需审查与用户确认。

对照 Phase 0 退出标准：仅完成基线核对，候选依赖实验、双平台验证、风险收敛和 Phase 0 批准均未完成。

**Class Phase 0 未完成。** 不进入 P0-03。

人工批准：待审查与用户确认。
