# Requirements Traceability Matrix（RTM）

状态：全部 PLANNED；没有实现/测试/验收证据。P0-02 已按完整设计基线核对 REQ 验收描述并获用户批准。P0-03 补充了领域建模，P0-03-R1 写入已批准业务语义并修正案例。P0-03 最终收尾澄清了发生实例边界与分组成员权威。P0-03 已于 2026-12-31 获人工验收，需求确认与建模完成都不等于功能完成。P0-04 隔离工程实验已于 2027-01-01 获人工验收，审查对象 `c9c002d36808903323d3dc7daf949fa67fde69c0`；该验收不改变任何 REQ 的 PLANNED 状态。P0-05 隔离数据层实验已提交审查，证据见 [P0-05-VALIDATION.md](reports/P0-05-VALIDATION.md)；该实验不改变任何 REQ 的 PLANNED 状态。REQ-001–018 保持 PLANNED。当前领域语义以 [DOMAIN_MODEL](DOMAIN_MODEL.md) 为准。详见 [PRD](PRD.md)。每次任务只更新实际影响条目，记录 commit、路径、测试 ID 和结果链接，不写猜测。

| ID | 需求 | 验收证据计划 | 相关文档 / ADR | 状态 | 实现/证据 |
|---|---|---|---|---|---|
| REQ-001 | 独立工作空间及整体备份迁移 | 创建/打开/切换/重开、隔离负测试；工作空间备份导入恢复迁移 | ARCHITECTURE、DATA_SECURITY、DOMAIN_MODEL；06/11/15 | PLANNED | P0-03 建模：工作空间为隔离根，见 DOMAIN_MODEL §2。无实现证据 |
| REQ-002 | 自定义多层组织 | 层级/名称/用途可配置、循环拒绝、作用域限制 | DOMAIN_MODEL；08/13 | PLANNED | P0-03-R1：单父节点树或森林已批准。无实现证据 |
| REQ-003 | 统一学生身份 | 稳定 ID、跨组织分组角色引用、冲突不按姓名静默合并、历史关联 | DOMAIN_MODEL；11/13 | PLANNED | P0-03-R1：D-03-01/02/03 已批准。无实现证据 |
| REQ-004 | Excel/CSV 导入、开放导出 | 合成文件映射、错误、事务、重开一致性 | PRD、DATA_SECURITY、DOMAIN_MODEL；11/13/26 | PLANNED | P0-03-R1：D-03-10 已批准。无实现证据 |
| REQ-005 | 分组集合及重叠策略 | 多集合、按集合互斥/可重叠正反例 | DOMAIN_MODEL；13/16 | PLANNED | P0-03-R1 分组案例；当前成员查询以被指定为当前有效的正式安排为唯一权威。多发生实例生效策略待细化。无实现证据 |
| REQ-006 | 角色、任职与职责 | 角色职责关联、任职期限、多人任职、周期任务；业务角色非权限角色 | DOMAIN_MODEL；08/13 | PLANNED | P0-03-R1：D-03-04 已批准；任职与分配分离。无实现证据 |
| REQ-007 | 任务/安排/执行分离 | 生命周期、不篡改执行事实；四大场景复用该模型 | DOMAIN_MODEL；08/13 | PLANNED | P0-03-R1：发生实例分期管理；正式化不自动制造执行记录。最终收尾：进入下一周期使用新发生实例，同一期修订才新建草稿。无实现证据 |
| REQ-008 | 可配置规则 | 类型、范围、硬/软约束、组合逻辑、参数、非法输入、冲突可解释 | RULE_ENGINE；16 | PLANNED | P0-03-R1：首版最小规则词典已批准。无实现证据 |
| REQ-009 | 自动编排及加权工作量公平 | 硬约束属性、加权而非次数平均、请假不自动欠账、诊断、复现 | RULE_ENGINE；17/18/20 | PLANNED | P0-03-R1：D-03-08 已批准；公式仍待 P0-06。无实现证据 |
| REQ-010 | 有界局部重规划 | 单项/交换/限定范围、预算、稳定性、失败分类、用户确认 | RULE_ENGINE；19/20 | PLANNED | P0-03-R1：D-03-09 已批准。无实现证据 |
| REQ-011 | 通用编辑器及多视图 | 网格/表格/看板同源、编辑、无效操作、undo/redo、过期结果 | DESIGN_SYSTEM、ARCHITECTURE；21/22/24 | PLANNED | P0-03 交互旅程说明三视图同源。无实现证据 |
| REQ-012 | 草稿/正式版本 | 分离、正式化校验、保留旧正式版本与执行历史 | DOMAIN_MODEL；13/22 | PLANNED | P0-03-R1：正式安排只读，修改须新草稿。无实现证据 |
| REQ-013 | 总览/引导/混合导航 | 首次启动至完成首次安排、空/错状态、Dashboard 行动导向 | DESIGN_SYSTEM；04/05/23 | PLANNED | P0-03 首次旅程见 planning/P0-03-INTERACTION-JOURNEYS.md。无实现证据 |
| REQ-014 | 统一输入/搜索/命令 | Ctrl/Cmd + K、键盘导航、上下文、全局调用、无 AI 可用 | DESIGN_SYSTEM；25 | PLANNED | P0-03 记录命令入口职责，未做界面。无实现证据 |
| REQ-015 | 本地安全、迁移和恢复 | 加密/密钥、工作空间备份恢复、跨版本迁移 | DATA_SECURITY；15/29/30 | PLANNED | P0-05 隔离实验证据见 P0-05-VALIDATION；非正式实现，状态仍为 PLANNED |
| REQ-016 | 可选 AI/MCP、BYOK | 禁用时核心可用、授权、最小化、默认不外传完整学生资料 | DATA_SECURITY；09/15 | PLANNED | — |
| REQ-017 | 更新和隐私诊断 | 双平台更新、失败、诊断预览脱敏 | RELEASE_POLICY、DATA_SECURITY；27–30 | PLANNED | — |
| REQ-018 | 首版四大核心场景 | 四场景最简可用，并共享领域/规则/求解/编辑能力 | PRD、DOMAIN_MODEL、RULE_ENGINE；16–20/22 | PLANNED | P0-03 已验收建模及 REQ-018-C01–C11 候选依据。无实现证据 |

## 证据登记示例（非真实）

REQ-011 / acceptance: undo restores previous draft / impl: <待填> / test: <待填> / command: <待填> / commit: <待填> / result: NOT_RUN / manual: pending.

新增、修改或延期需求必须更新 PRD，并经用户确认；不要删除历史追踪项来达到进度指标。状态释义见 DEFINITION_OF_DONE。
