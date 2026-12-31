# 领域模型与业务不变量

状态：核心概念来自产品选择；下述实体名、字段和关系是概念建议，不是 SQL schema、真实 API 或已确认的完整字段合同。Phase 0 应核对业务场景，特别是任务/安排/执行与工作量的语义。

## 1. 领域词汇

| 概念 | 含义 |
|---|---|
| Workspace | 独立管理范围和数据边界；一个工作空间的身份及安排不得与其他空间串联 |
| Organization | 自定义多层组织结构；具体深度与可配置限制待定 |
| StudentIdentity | 工作空间内唯一稳定学生实体；不是某个班级的成员记录 |
| Membership | 学生与组织的关联；允许何种多组织关系待业务确认 |
| GroupSet / Group | 分组集合与组；集合内重叠策略可配置，并验证成员关系 |
| Role / Responsibility | 可配置角色及职责关联；不是自动等价于软件授权角色 |
| TaskDefinition | 要完成的任务定义（目的、适用范围、配置），独立于安排 |
| ArrangementVersion | 一次安排的具体版本（草稿、正式及历史语义待确认），关联任务、快照、规则配置 |
| Assignment | 学生/参与者与待安排目标之间的关系，例如学生与座位资源 |
| ExecutionRecord | 已执行事实，和安排版本关联，不被草稿重写 |
| RuleDefinition / RuleSet | 类型化规则及配置、版本、作用域、级别、约束参数 |
| WorkloadRecord | 用于加权工作量公平的可解释输入；可与执行记录关联，计量方式待确认 |
| SolveJob / SolveReport | 求解任务与结构化结果，关联输入快照、规则和算法配置 |

## 2. 概念关系

```mermaid
erDiagram
  WORKSPACE ||--o{ ORGANIZATION : contains
  WORKSPACE ||--o{ STUDENT_IDENTITY : owns
  ORGANIZATION ||--o{ ORGANIZATION : parent_of
  ORGANIZATION ||--o{ MEMBERSHIP : includes
  STUDENT_IDENTITY ||--o{ MEMBERSHIP : joins
  GROUP_SET ||--o{ GROUP : contains
  GROUP ||--o{ GROUP_MEMBERSHIP : includes
  STUDENT_IDENTITY ||--o{ GROUP_MEMBERSHIP : joins
  ROLE ||--o{ ROLE_RESPONSIBILITY : maps
  RESPONSIBILITY ||--o{ ROLE_RESPONSIBILITY : maps
  TASK_DEFINITION ||--o{ ARRANGEMENT_VERSION : plans
  ARRANGEMENT_VERSION ||--o{ ASSIGNMENT : contains
  STUDENT_IDENTITY ||--o{ ASSIGNMENT : allocated
  ARRANGEMENT_VERSION ||--o{ EXECUTION_RECORD : executed_as
  RULE_SET ||--o{ RULE_DEFINITION : contains
  ARRANGEMENT_VERSION ||--o{ SOLVE_REPORT : explained_by
```

ER 仅概念示意，不应直接生成迁移。组织/分组集合/规则的工作空间外键和角色分配、资源实体、规则快照、历史粒度在建模阶段补齐。

## 3. 关键不变量

- 同一工作空间稳定身份，跨组织/分组使用引用而非重复学生记录；导入识别歧义需人工确认，避免根据姓名自动合并。
- 组织只能在同一工作空间关联父节点；拒绝循环、悬空引用和非法跨空间绑定。删除策略、归档、层级容量待确认。
- 互斥 GroupSet 内不得重复归属；允许重叠时仍保持唯一关联并可解释。
- 角色/职责关系使用规范化关联；任务执行事实与安排计划保持独立，草稿变化不能篡改既有记录。
- 规则声明必须有受支持的类型和参数；规则作用域、约束一致性在应用前验证，禁止任意用户代码执行。
- ArrangementVersion 的正式化需要校验硬约束、快照及身份一致性；失败必须阻止正式化，保留有效草稿并提示。
- 数据写入在事务内，历史与当前视图可追踪。新方案不静默覆盖正式版本，明确用户确认。
- 工作量公平指标可解释；计量权重、缺席/异常执行、同分处理、计算窗口未确定。
- 自动求解输出也必须由独立的规则校验层验证。无法求解不等于不可能求解；需区分计算预算耗尽与已证明冲突。

## 4. 示例生命周期（待批准）

任务定义 → 新建草稿 → 编辑或生成候选 → 校验 → 用户确认正式版本 → 查看/记录执行 → 复制为新草稿，形成新的版本历史。不得假设历史版本完全不可编辑的具体政策已定；纠错方式需通过 PRD 决策。正式版本规则/输入快照的保存与删除保留期限也待确认。

## 5. 数据导入模型

先读取合成文件并预览映射，标示行号及解析错误，预校验、去重/冲突决策，再提交一个受控事务；导入失败不得留下不明确半写入状态。是否支持部分成功、列名别名、编码、CSV 公式/分隔符、Excel 表选择、跨表及导出格式都需要数据规范和安全验证。

## 6. Phase 0 验证需求

以纯虚构组织、学生、组、任务和安排样例演练完整流。确认实体生命周期、删除策略、ID 生成、历史快照粒度与工作量计算来源；领域概念合理后才明确持久化 schema、DTO 和服务接口。
