# Requirements Traceability Matrix（RTM）

初始状态：全部 PLANNED；没有实现/测试/验收证据。REQ 编号及验收细化为建议基线，Phase 0 需由用户核对。详见 [PRD](PRD.md)。每次任务只更新实际影响条目，记录 commit、路径、测试 ID 和结果链接，不写猜测。

| ID | 需求 | 验收证据计划 | 相关文档 / ADR | 状态 | 实现/证据 |
|---|---|---|---|---|---|
| REQ-001 | 独立工作空间 | 创建、重开、隔离负测试 | ARCHITECTURE、DATA_SECURITY；06/11/15 | PLANNED | — |
| REQ-002 | 自定义多层组织 | 层级创建、循环拒绝、作用域限制 | DOMAIN_MODEL；08/13 | PLANNED | — |
| REQ-003 | 统一学生身份 | 稳定 ID、关联、冲突不静默合并 | DOMAIN_MODEL；11/13 | PLANNED | — |
| REQ-004 | Excel/CSV 导入、开放导出 | 合成文件映射、错误、事务、重开一致性 | PRD、DATA_SECURITY；11/13/26 | PLANNED | — |
| REQ-005 | 分组集合及重叠策略 | 互斥/可重叠规则正反例 | DOMAIN_MODEL；13/16 | PLANNED | — |
| REQ-006 | 角色与职责 | 关联、验证、显示 | DOMAIN_MODEL；08/13 | PLANNED | — |
| REQ-007 | 任务/安排/执行分离 | 生命周期、不篡改执行事实 | DOMAIN_MODEL；08/13 | PLANNED | — |
| REQ-008 | 可配置规则 | 类型、参数、作用域、非法输入 | RULE_ENGINE；16 | PLANNED | — |
| REQ-009 | 自动编排及公平目标 | 硬约束属性、评分、诊断、复现 | RULE_ENGINE；17/18/20 | PLANNED | — |
| REQ-010 | 有界局部重规划 | 单项/交换/限定范围、预算、稳定性 | RULE_ENGINE；19/20 | PLANNED | — |
| REQ-011 | 通用编辑器及撤销重做 | 编辑、无效操作、undo/redo、过期结果 | DESIGN_SYSTEM、ARCHITECTURE；21/22/24 | PLANNED | — |
| REQ-012 | 草稿/正式版本 | 分离、正式化校验、历史一致性 | DOMAIN_MODEL；13/22 | PLANNED | — |
| REQ-013 | 总览/引导/混合导航 | 首次启动任务旅程、空/错状态 | DESIGN_SYSTEM；04/05/23 | PLANNED | — |
| REQ-014 | 统一输入/搜索/命令 | 键盘导航、上下文、无 AI 可用 | DESIGN_SYSTEM；25 | PLANNED | — |
| REQ-015 | 本地安全、迁移和恢复 | 加密/密钥、备份恢复、跨版本迁移 | DATA_SECURITY；15/29/30 | PLANNED | — |
| REQ-016 | 可选 AI/MCP | 禁用时核心可用、授权及数据流验证（排期待定） | DATA_SECURITY；09/15 | PLANNED | — |
| REQ-017 | 更新和隐私诊断 | 双平台更新、失败、诊断预览脱敏 | RELEASE_POLICY、DATA_SECURITY；27–30 | PLANNED | — |

## 证据登记示例（非真实）

REQ-011 / acceptance: undo restores previous draft / impl: <待填> / test: <待填> / command: <待填> / commit: <待填> / result: NOT_RUN / manual: pending.

新增、修改或延期需求必须更新 PRD，并经用户确认；不要删除历史追踪项来达到进度指标。状态释义见 DEFINITION_OF_DONE。
