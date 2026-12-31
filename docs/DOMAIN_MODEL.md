# 领域模型与业务不变量

状态：核心概念来自已确认产品选择。P0-03 完成初模，P0-03-R1 按 Product Owner 于 2026-12-31 批准的 D-03-01 至 D-03-10 及首版最小规则词典修正。P0-03 最终收尾只澄清发生实例边界、分组成员权威和未批准实现限制的标记，不重新打开已批准决策。实体名、字段仍是概念建议，不是 SQL schema、DTO、API 合同或已批准的完整字段合同。已批准业务语义以本文和 [DECISION_BASELINE](DECISION_BASELINE.md) 为准；[P0-03 语义提案](planning/P0-03-SEMANTIC-PROPOSALS.md) 保留决策来源与原选项追溯。

## 0. 状态标记

| 标记 | 含义 |
|---|---|
| **已确认** | 用户先前选择，或 P0-02 / P0-03-R1 已批准写入的产品事实 |
| **PROPOSED** | 为建模完整性提出的候选名称或结构，待后续验证，不是已锁定合同 |
| **OPEN** | 仍待技术验证或仍有未决细节 |
| **示例** | 合成案例，不具有产品事实或实现证据 |

已确认事实直接继承。未确认项不得伪装成已批准。

## 1. 领域词汇

| 概念 | 分类 | 含义 | 状态 |
|---|---|---|---|
| Workspace | 实体 / 数据边界 | 独立管理范围。一个工作空间的身份、组织、安排和执行不得与其他空间串联。支持整体备份、导入、恢复和迁移；用户不直接操作底层存储文件 | 已确认 |
| Organization | 实体 | 自定义多层组织结构。层级、名称和用途由教师配置，不写死为学校/年级/班级。采用单父节点树或森林 | 已确认 |
| StudentIdentity | 实体 | 工作空间内唯一稳定学生实体，不是某个组织的成员记录。同一学生跨组织、分组或角色均引用该实体 | 已确认 |
| StudentCode | 值对象 | 工作空间内稳定且唯一的学生代码，用于优先匹配 | 已确认需要；具体格式 OPEN |
| StudentProfile | 值对象 | 学生基础展示信息，如显示名。具体字段待确认 | PROPOSED |
| Membership | 关联实体 | 学生身份与组织的关联。同一学生可同时属于多个组织；同一学生在同一组织仅有一条有效成员关系；不自动继承父子组织成员资格 | 已确认 |
| GroupSet | 实体 | 某一组织下的分组集合。一个组织可有多个不同用途的集合；每个集合独立配置重叠策略 | 已确认 |
| Group | 实体 | 分组集合内的组 | 已确认 |
| GroupMembership | 派生 / 受控投影 | 当前组成员关系的查询视图。权威来源是该集合被指定为当前有效的正式分组安排中的 Assignment，不是第二份可独立修改的正式状态 | 已确认语义；存储方式 OPEN；多发生实例生效策略 OPEN |
| Role | 实体 | 可配置业务角色。不是软件安全权限角色 | 已确认 |
| Responsibility | 实体 | 可配置职责。与角色相关，但不是同一概念 | 已确认 |
| RoleResponsibility | 关联 | 角色与职责的规范化关联 | 已确认需要关联；结构 PROPOSED |
| Appointment | 实体 | 任职：将学生与角色在明确作用域内关联。开始日必填、结束日可空；支持多人同时任职 | 已确认 |
| TaskDefinition | 实体 | 要完成的任务定义，含目的、适用范围、配置及周期政策。独立于某一期安排 | 已确认 |
| TaskOccurrence | 实体 / 安排上下文 | 任务的一次具体发生或一个安排周期。草稿、当前正式版本和历史版本都在该发生实例内管理 | PROPOSED 名称；分期管理语义已确认 |
| PeriodicPolicy | 值对象 | 周期政策。首版支持每周指定日期及明确跳过日期 | 已确认 |
| ArrangementTarget | 实体 | 待安排目标，如座位、组别、值日槽位或职责槽位 | PROPOSED；用于解释 Assignment |
| Resource | 实体 | 场景资源集合，如座位布局、值日岗位、职责清单 | PROPOSED |
| ArrangementVersion | 实体 | 一次安排的具体版本，归属于某个 TaskOccurrence。草稿与正式版本分离；正式版本只读 | 已确认 |
| Assignment | 关联实体 | 学生身份与待安排目标之间的关系 | 已确认 |
| ExecutionRecord | 实体 | 实际发生且被记录的事实。正式化不自动制造执行完成记录 | 已确认 |
| CorrectionRecord | 实体 | 对既有执行记录的追加更正。原记录保留 | 已确认 |
| RuleDefinition / RuleSet | 实体 | 类型化规则及配置、版本、作用域、级别、约束参数 | 已确认 |
| InputSnapshot | 值对象 / 快照 | 求解或正式化时使用的参与者、资源、规则和历史输入快照 | PROPOSED |
| WorkloadRecord | 实体 | 由有效实际执行产生的加权工作量统计输入。与公平性优化分离 | 已确认方向；公式 OPEN |
| ParticipationOpportunity | 概念 | 学生在相应期间可被安排的机会。请假会减少机会，但不形成补偿义务 | 已确认需要区分 |
| LeaveRecord | 实体 | 请假或不可参与状态 | 已确认需要；字段 PROPOSED |
| SolveJob / SolveReport | 实体 | 求解任务与结构化结果，关联输入快照、规则和算法配置 | 已确认 |
| OverlapPolicy | 值对象 | 分组集合是否允许成员重叠 | 已确认 |
| DateRange | 值对象 | 任职或任务的起止区间。任职开始日必填、结束日可空 | 已确认 |
| VersionStatus | 值对象 | 草稿 / 正式 / 被后续正式版本替代 | PROPOSED 命名；分离语义已确认 |
| ExplicitLock | 概念 | 教师明确锁定、局部重规划时不得改变的对象 | 已确认 |
| AdjustmentScope | 概念 | 允许参与有限交换或限定范围重求解的对象范围。扩大须教师确认 | 已确认 |

座位编排、学生分组、值日与轮值、自定义职责安排共享上述模型，只在场景目标、资源类型和独有规则上区分。

不引入独立的“班级学生表”“座位学生副本”或按场景复制的学生实体。渐进式分层下，首版不需要通用工作流引擎、任意参与者类型或跨工作空间身份联邦。

## 2. 数据归属与工作空间边界

已确认：

- Workspace 是数据隔离根。业务实体属于且只属于一个工作空间。
- 工作空间之间不得发生数据混淆。
- 整个工作空间可备份、导入、恢复和迁移；导入或恢复不得写入错误的工作空间。
- 用户无需了解 SQLite 或底层文件。
- StudentIdentity 的唯一性范围是单个工作空间。稳定且唯一的学生代码在同一工作空间内优先用于匹配。

PROPOSED：

- Organization、StudentIdentity、GroupSet、Role、Responsibility、TaskDefinition、RuleSet、Resource 都直接归属 Workspace。
- 子实体通过所属父实体间接归属同一 Workspace，禁止跨空间引用。
- 打开或切换工作空间后，当前组织、任务和安排上下文必须来自该空间。

OPEN：默认存储路径、备份格式、跨设备迁移实现。这些属于 Q-02 / P0-05，不在本模型锁定。

## 3. 身份与成员关系

已确认：

- StudentIdentity 是稳定身份；Membership 是学生与组织的关联。
- 同一学生可同时属于多个组织，并引用同一学生身份。
- 禁止仅按姓名静默合并。
- 稳定且唯一的学生代码优先匹配；发生冲突时人工确认；无代码时仅提示候选，不自动合并。
- 同一学生在同一组织仅有一条有效成员关系。
- 不自动继承父子组织成员资格。
- 默认归档；保留历史显示信息；存在正式历史引用时禁止物理删除。
- 身份需能关联历史安排与执行记录。

区别：

| 问题 | 由谁回答 |
|---|---|
| 这个人是谁 | StudentIdentity |
| 这个人现在是否属于某组织 | Membership |
| 这个人在某次安排中被分到哪里 | Assignment |
| 这个人是否担任某业务角色 | Appointment |
| 这个人当前是否在某组 | 由该集合被指定为当前有效的正式分组安排投影出的 GroupMembership |

归档学生身份后，历史 Assignment / ExecutionRecord / Appointment 仍引用原身份，不复制出新学生记录。历史视图保留当时显示名等显示信息。

## 4. 组织层级及跨组织关联

已确认：

- 组织层级、名称和用途可配置。
- 组织只能在同一工作空间关联。
- 拒绝循环结构。
- 组织采用单父节点树或森林：每个组织最多一个父组织；根组织没有父组织。
- 跨组织关联通过共享 StudentIdentity 完成，而不是把组织互相挂成多个父节点。
- 不自动继承父子组织成员资格。

PROPOSED：

- 任务默认作用于一个主组织；参与者来自该组织的有效成员。跨组织联合任务不是首版已确认范围。

OPEN：最大深度、归档组织后子组织如何展示。这些是实现细节，不改变已批准的单父节点与归档政策。

## 5. 分组集合、组和成员关系

已确认：

- 一个组织可建立多个不同用途的分组集合。
- 每个集合独立决定是否允许成员重叠。
- 互斥集合不允许非法重叠。
- 不全局规定一人一组，也不无条件允许全部重叠。
- 可查找成员。

权威来源：

- 某一分组集合的**当前正式成员关系**，只读取该集合被指定为当前有效的那一份正式分组安排版本中的 Assignment。该指定版本是唯一权威来源。
- GroupMembership 是供“查找成员”使用的派生视图或受控投影，必须与上述唯一权威安排一致。
- 草稿中的 Assignment 不影响正式成员查询。
- 不允许教师在正式安排之外再维护一份可独立修改、并可覆盖正式安排的组成员状态。
- 同一期修订当前分组时，应在该发生实例内基于当前正式版本创建新草稿，确认后形成新的正式版本；投影随之更新。旧正式版本及其历史安排仍可查看。
- 进入下一分组周期时，创建新的发生实例，不把下一期安排写进上一期发生实例。

当同一 GroupSet 已有多个发生实例时：

- 每个发生实例仍只在自身范围内管理草稿、当前正式版本和历史正式版本。
- 当前正式成员关系不得同时以“集合级当前成员”和“各发生实例各自的当前正式安排”作为两套可独立生效的事实来源。
- 也不得把多个发生实例的正式 Assignment 合并、拼接或互相覆盖后，再当作当前成员关系。
- 尚未确定的是：多发生实例并存时，哪一份正式安排被指定为当前成员查询的有效版本。该生效策略登记为待细化事项，见 [OPEN_QUESTIONS](OPEN_QUESTIONS.md) Q-05。在策略确定前，实现不得自行引入第二套成员状态。

具体是查询时派生，还是正式化时写入受控投影，留待 P0-05 验证。无论哪种存储，都不得形成双事实来源。

## 6. 角色、任职及职责关系

已确认：

- 角色与职责关联，但不能混为同一概念。
- 支持自定义角色、自定义职责、角色与职责关联、任职期限、多人同时任职、周期性任务。
- 业务角色不等于软件安全权限角色。
- 任职开始日必填、结束日可空。
- 同人同角色同作用域的重叠任职默认拒绝。
- 周期任务首版支持每周指定日期及明确跳过日期。

区别：

| 概念 | 回答的问题 |
|---|---|
| Role | 有哪些岗位或身份，如“图书角管理员” |
| Responsibility | 要完成哪些事情，如“登记借还” |
| RoleResponsibility | 某角色通常承担哪些职责 |
| Appointment | 谁在哪段时间、哪个作用域担任某角色 |
| Assignment | 某一期安排把谁分到哪个职责槽位 |
| ExecutionRecord | 该职责是否实际完成 |
| TaskOccurrence | 这一期职责安排属于哪一次发生 |

已确认边界：

- 分配职责与任职是两项不同业务事实。Assignment 不自动等于 Appointment。
- 若规则要求角色资格，必须先有覆盖该发生日期与作用域的有效 Appointment，再安排对应职责。
- 正式化安排不得静默创建、延长或改写任职。任职变更必须由教师明确操作。
- 因此不存在“必须先有角色资格才能安排，却又依赖同一次安排自动生成资格”的循环。

## 7. Task、Occurrence、Arrangement、Execution

已确认：

- 三层必须分离。
- 计划不等于实际执行。
- 修改未来安排或草稿不篡改既有执行事实。
- 四大场景复用该模型，并保留场景独有规则。
- 正式安排只读；修改时创建新草稿，新正式版本不覆盖历史。
- 正式化属于安排生命周期，不自动制造执行完成记录。

```text
TaskDefinition                 要做什么，以及周期政策
  └─ TaskOccurrence            这一期 / 这一次发生，即安排上下文
        ├─ ArrangementVersion  打算怎么分配（草稿或正式）
        │     └─ Assignment    谁被分到哪个目标
        └─ ExecutionRecord     这一期实际发生且被记录的事实
```

已确认约束：

- 一个 TaskDefinition 可有多个 TaskOccurrence。非周期任务也至少有一个发生实例，作为安排上下文。
- 同一周期任务能够存在多期独立安排和执行记录。后一期安排不得覆盖前一期历史。
- 进入下一安排周期时，使用新的发生实例。座位安排进入下一周期（如下周重排）同样创建新的发生实例，不在上一期发生实例内用新草稿代替下一周期。
- 同一期修订已正式安排时，才在该发生实例内创建新草稿。正式安排只读；新正式版本不覆盖历史。
- 每个 TaskOccurrence 内：至多一个当前正式版本；可有多个历史正式版本。
- “同一任务只能有一个当前正式版本”只在**同一个发生实例**内成立，不适用于整个周期任务定义。
- ExecutionRecord 关联当时依据的正式 ArrangementVersion 及对应 TaskOccurrence。没有实际记录时，不补造执行完成记录。
- 座位、分组等场景可以按实际需要记录执行事实，但不要求为了模型统一而产生虚假执行记录。

PROPOSED：

- 每个 TaskOccurrence 内同一时刻最多一个可编辑草稿。D-03-06 只批准“正式安排只读；修改时创建新草稿”，没有批准草稿数量上限。该限制不得写成已确认实现合同。

## 8. 安排版本、分配、规则、资源、工作量与求解报告

已确认：

- 草稿中可编辑、自动编排、重规划及撤销。
- 验证并经用户确认后才成为正式版本。
- 发布新正式版本后保留旧版本及历史执行记录。
- 临时修改不得静默覆盖正式结果。
- 自动求解输出必须经独立规则校验。
- 网格、表格、看板是同一安排数据的不同呈现。
- 加权实际工作量与公平性优化分离。
- 默认按教师配置的学期窗口统计。
- 请假不得造成隐性补偿义务。

关系（结构为概念示意，已确认语义不因此改变）：

```text
TaskDefinition
  ├─ PeriodicPolicy
  ├─ Resource / ArrangementTarget
  ├─ RuleSet
  └─ TaskOccurrence
        ├─ ArrangementVersion
        │     ├─ Assignment*
        │     ├─ InputSnapshot
        │     └─ SolveJob / SolveReport
        └─ ExecutionRecord*
              ├─ CorrectionRecord*
              └─ WorkloadRecord
```

说明：

- Resource 提供可分配目标；不同场景的目标类型不同，但 Assignment 关系相同。
- RuleSet 作用于一次任务或一次求解，不直接改写历史执行。
- SolveReport 解释某次求解，不是安排本身。
- WorkloadRecord 只统计更正后的有效实际执行。请假减少可参与机会，不增加工作量，也不形成欠账。
- 公平性目标可以使用工作量、机会和请假状态，但不得把“统计较低”直接解释成“必须补偿”。
- 编辑器三个视图读取同一 ArrangementVersion 的 Assignment 集合。
- 具体公平性公式和算法由 P0-06 实验确定。

## 9. 概念关系

```mermaid
erDiagram
  WORKSPACE ||--o{ ORGANIZATION : contains
  WORKSPACE ||--o{ STUDENT_IDENTITY : owns
  WORKSPACE ||--o{ ROLE : owns
  WORKSPACE ||--o{ RESPONSIBILITY : owns
  WORKSPACE ||--o{ TASK_DEFINITION : owns
  WORKSPACE ||--o{ RULE_SET : owns
  ORGANIZATION ||--o{ ORGANIZATION : parent_of
  ORGANIZATION ||--o{ MEMBERSHIP : includes
  ORGANIZATION ||--o{ GROUP_SET : defines
  ORGANIZATION ||--o{ TASK_DEFINITION : scopes
  STUDENT_IDENTITY ||--o{ MEMBERSHIP : joins
  GROUP_SET ||--o{ GROUP : contains
  GROUP ||--o{ GROUP_MEMBERSHIP : projects
  STUDENT_IDENTITY ||--o{ GROUP_MEMBERSHIP : appears_in
  ROLE ||--o{ ROLE_RESPONSIBILITY : maps
  RESPONSIBILITY ||--o{ ROLE_RESPONSIBILITY : maps
  STUDENT_IDENTITY ||--o{ APPOINTMENT : holds
  ROLE ||--o{ APPOINTMENT : assigned
  TASK_DEFINITION ||--o{ TASK_OCCURRENCE : occurs_as
  TASK_DEFINITION ||--o{ ARRANGEMENT_TARGET : uses
  TASK_OCCURRENCE ||--o{ ARRANGEMENT_VERSION : plans
  ARRANGEMENT_VERSION ||--o{ ASSIGNMENT : contains
  ARRANGEMENT_TARGET ||--o{ ASSIGNMENT : filled_by
  STUDENT_IDENTITY ||--o{ ASSIGNMENT : allocated
  TASK_OCCURRENCE ||--o{ EXECUTION_RECORD : may_record
  ARRANGEMENT_VERSION ||--o{ EXECUTION_RECORD : referenced_by
  EXECUTION_RECORD ||--o{ CORRECTION_RECORD : corrected_by
  EXECUTION_RECORD ||--o{ WORKLOAD_RECORD : contributes
  RULE_SET ||--o{ RULE_DEFINITION : contains
  ARRANGEMENT_VERSION ||--o{ SOLVE_REPORT : explained_by
```

ER 仅概念示意，不应直接生成迁移。`TASK_OCCURRENCE`、`ARRANGEMENT_TARGET`、`CORRECTION_RECORD`、工作空间外键和快照结构是概念名称，不是已锁定 schema。`GROUP_MEMBERSHIP` 表示查询投影，不是第二份正式权威。网格、表格、看板不是独立实体。

## 10. 现有概念是否足以表达四大场景

结论：已确认核心概念加上已批准的发生实例、投影成员关系和任职/分配分离后，足以支撑四大场景。Resource / ArrangementTarget / TaskOccurrence 仍是概念名称，不锁定存储。

| 场景 | 共享概念 | 场景特有资源与规则 | 是否必须新增未确认产品能力 |
|---|---|---|---|
| 座位编排 | TaskDefinition、TaskOccurrence、Arrangement、Assignment、Rule、Solve、Editor | 座位布局、座位唯一占用、座位属性约束 | 否 |
| 学生分组 | 同上，外加 GroupSet / Group / 投影 GroupMembership | 集合重叠策略、组容量、同组/不同组 | 否 |
| 值日与轮值 | 同上，外加 Execution、Workload、Leave、Occurrence | 值日槽位、岗位、周期、请假 | 否 |
| 自定义职责安排 | 同上，外加 Role、Responsibility、Appointment | 职责槽位、任职期限、角色资格 | 否 |

详细合成案例见 [P0-03 场景案例](planning/P0-03-SCENARIO-CASES.md)。

## 11. 业务生命周期

状态名是建模用语，不是已批准枚举合同。

### 11.1 学生身份与组织成员关系

已确认主路径：创建或导入学生身份 → 建立组织成员关系 → 在安排、分组、任职中引用同一身份。

- 有稳定唯一学生代码时优先按代码匹配。
- 代码冲突或无代码时，只提示候选，等待人工确认，不自动合并。
- 结束 Membership 不删除 StudentIdentity。
- 归档身份后，默认不再进入新的安排候选，但历史引用仍可打开。

### 11.2 学生归档与历史引用

已确认：

- 默认归档，不默认物理删除。
- 保留历史显示信息。
- 若仍被正式安排或执行记录引用，禁止物理删除。

### 11.3 角色任职及周期性任务

已确认：

```text
Appointment: scheduled → active → ended
TaskDefinition: 定义周期政策
TaskOccurrence: 按每周指定日期生成，跳过明确排除日期
  → 该期安排
  → 如有实际发生，再记录该期执行
```

- 周期任务先有 TaskDefinition 和周期政策，再按期生成 TaskOccurrence。
- 每一期独立拥有安排版本和执行记录。
- 不把 Appointment 和某一次值日或职责 Execution 混成同一条记录。

### 11.4 任务定义、草稿、正式安排、历史版本及执行记录

已确认主路径：

```text
任务定义 → 生成或选择发生实例 → 新建草稿 → 编辑或生成候选 → 校验
→ 用户确认正式版本 → 如有实际发生，再记录执行
→ 如需调整同一期安排，在同一发生实例内复制为新草稿，形成新的版本历史
→ 如进入下一安排周期，创建新的发生实例后再新建草稿
```

- 正式版本只读。
- 正式化失败时保留有效草稿并提示。
- 正式化不自动写入执行完成记录。
- 纠错追加 CorrectionRecord，原 ExecutionRecord 保留；统计读取更正后的有效事实，避免重复计量。
- 座位安排进入下一周期时使用新的发生实例；同一期修订才在该发生实例内创建新草稿。

### 11.5 自动求解、局部调整、撤销重做及用户确认

已确认：

- 首次安排优先公平；临时调整优先稳定。
- 局部调整按单项替换、有限交换、限定范围重求解、校验、用户确认执行。
- 教师明确锁定的对象不得改变。
- 默认保护未受影响对象，同时允许有限范围交换。
- 扩大调整范围须由教师确认。
- 硬约束始终不可违反。
- 须区分不可满足、预算耗尽、输入无效和取消。
- 求解结果需用户确认后才写入；原正式安排不被静默覆盖。
- 结构化编辑命令与有界撤销历史。

```text
SolveJob: queued → running → succeeded_validated
                         → invalid_input
                         → proven_unsatisfiable
                         → budget_exhausted
                         → cancelled
                         → failed
                         → stale
```

- 求解成功只生成候选结果；应用到草稿需要明确动作。
- 过期结果拒绝应用。
- 撤销只作用于当前草稿，不撤销已记录的执行事实，也不把已发布正式版本退回草稿。
- 正式化后如需修改，复制为新草稿。

## 12. 业务不变量

### 12.1 已确认不变量

| ID | 不变量 | 验证方式 |
|---|---|---|
| INV-C01 | 工作空间数据隔离，禁止跨空间引用或写入 | 跨空间 ID 负向检查 |
| INV-C02 | 同一工作空间内学生身份稳定；跨组织、分组、角色引用同一实体，不复制学生记录 | 多组织样例 |
| INV-C03 | 同一学生可同时属于多个组织 | 多 Membership 正例 |
| INV-C04 | 禁止仅按姓名静默合并学生 | 同名不同人导入反例 |
| INV-C05 | 组织只在同一工作空间关联；拒绝循环、悬空引用和非法跨空间绑定 | 循环组织负例 |
| INV-C06 | 每个 GroupSet 独立决定重叠策略；互斥集合内不得重复归属 | 互斥/可重叠正反例 |
| INV-C07 | 角色与职责关联但不是同一概念；业务角色不授予软件安全权限 | 概念分离检查 |
| INV-C08 | 任职可有期限，允许按规则多人同时任职 | 多人任职正例 |
| INV-C09 | 计划不等于执行；草稿或未来安排不能篡改既有执行记录 | 改草稿后执行记录不变 |
| INV-C10 | 规则必须是受支持的类型化声明，禁止任意代码或 SQL | 非法规则负例 |
| INV-C11 | 硬约束不可被软目标或权重抵偿 | 高分但违约方案不得正式化 |
| INV-C12 | 正式化必须校验硬约束、快照及身份一致性；失败则阻止正式化并保留草稿 | 冲突草稿正式化负例 |
| INV-C13 | 发布新正式版本后保留旧版本及历史执行记录 | 版本链检查 |
| INV-C14 | 新方案不静默覆盖正式版本，必须经用户确认 | 未确认不得替换正式结果 |
| INV-C15 | 工作量公平按加权工作量而非简单次数；请假不自动形成欠账 | 请假样例 |
| INV-C16 | 自动求解输出必须经独立规则校验 | 求解后二次校验 |
| INV-C17 | 无法求解不等于不可能求解；须区分预算耗尽、输入无效、取消与已证明冲突 | 失败分类 |
| INV-C18 | 网格、表格、看板读取同一安排数据，不形成多份数据源 | 切换视图后分配一致 |
| INV-C19 | 四大场景共享领域模型、规则、求解和编辑能力 | 四场景走同一概念链 |
| INV-C20 | 稳定且唯一的学生代码优先匹配；冲突时人工确认；无代码时不自动合并 | 导入正反例 |
| INV-C21 | 默认归档；保留历史显示信息；存在正式历史引用时禁止物理删除 | 归档/删除负例 |
| INV-C22 | 同一学生在同一组织仅有一条有效成员关系；不自动继承父子组织成员资格 | 重复加入与继承负例 |
| INV-C23 | 组织采用单父节点树或森林 | 多父负例 |
| INV-C24 | 任职开始日必填、结束日可空；同人同角色同作用域重叠任职默认拒绝 | 任职冲突负例 |
| INV-C25 | 周期任务按发生实例管理安排；后一期不得覆盖前一期历史。进入下一安排周期使用新的发生实例；同一期修订才在该发生实例内创建新草稿 | 连续两期样例；座位下周重排样例 |
| INV-C26 | 正式化不自动制造执行完成记录 | 正式化后执行列表检查 |
| INV-C27 | 当前组成员查询与该集合被指定为当前有效的正式安排一致；草稿不影响正式成员关系。多个发生实例并存时不得形成双重成员事实来源 | 草稿/正式对照；多发生实例对照 |
| INV-C28 | 任职与职责分配分离；正式安排不得静默改变任职 | 职责场景 |
| INV-C29 | 原执行记录保留，追加更正；统计读取有效事实且不重复计量 | 纠错样例 |
| INV-C30 | 正式安排只读；修改须创建新草稿 | 正式版本编辑负例 |
| INV-C31 | 请假减少可参与机会，但不形成补偿义务；统计较低不等于欠账 | 请假正反例 |
| INV-C32 | 教师明确锁定的对象不得改变；默认保护未受影响对象并允许有限交换；扩大范围须确认 | 局部重规划样例 |
| INV-C33 | 导入前预览校验；未处理错误禁止提交；明确排除错误行后，对确认范围完整事务提交 | 导入正反例 |

### 12.2 仍属概念建议、未锁定实现的条目

| ID | 说明 |
|---|---|
| INV-P06 | 同一安排版本中，一个座位或一个互斥目标至多一名学生。这是场景容量规则的表现，具体参数格式待验证 |
| INV-P09 | 归档学生默认不进入新安排候选。与 INV-C21 一致，候选名单细节可在实现时细化 |
| INV-P11 | GroupMembership 采用查询派生还是正式化投影，留待 P0-05 验证，但不得形成双事实来源 |
| INV-P12 | 每个 TaskOccurrence 内同一时刻最多一个可编辑草稿。缺少批准依据，保持 PROPOSED |
| INV-P13 | 分组集合存在多个发生实例时，当前正式成员关系的有效版本选择策略待细化；在此之前仍须保持单一权威来源 |

## 13. 数据导入模型

已确认：支持 Excel/CSV、字段映射、预览校验、确认导入与错误报告；开放导出。工作空间级导入/恢复不得写入错误空间。

已确认导入政策：

- 导入前预览及校验。
- 未处理错误禁止提交。
- 允许用户明确排除错误行后，对确认范围执行完整事务。
- 导入失败不得留下不明确半写入状态。
- 身份匹配遵守 D-03-01。

OPEN：列名别名、编码、CSV 公式/分隔符、Excel 表选择、跨表及导出格式。

## 14. 对后续任务的输入

- P0-04 / P0-05：工作空间边界、事务写入、历史保留、导入失败语义、GroupMembership 存储方式。
- P0-06：已批准最小规则词典、硬约束校验、失败分类、请假不欠账、局部重规划边界、公平性公式实验。
- P0-07：首次旅程、Dashboard / 侧栏 / 命令入口、三视图同源、冲突与正式化确认。

领域概念已经用户批准业务语义后，才明确持久化 schema、DTO 和服务接口。本文件不锁定这些合同。

## 15. 相关文档

- 合成案例与候选验收：[planning/P0-03-SCENARIO-CASES.md](planning/P0-03-SCENARIO-CASES.md)
- 已批准业务语义及来源：[planning/P0-03-SEMANTIC-PROPOSALS.md](planning/P0-03-SEMANTIC-PROPOSALS.md)
- 最小交互旅程：[planning/P0-03-INTERACTION-JOURNEYS.md](planning/P0-03-INTERACTION-JOURNEYS.md)
- 规则方向：[RULE_ENGINE.md](RULE_ENGINE.md)
- 待决问题：[OPEN_QUESTIONS.md](OPEN_QUESTIONS.md)
