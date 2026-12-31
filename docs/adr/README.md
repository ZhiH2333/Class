# ADR 索引

全部 32 项为已确认课程选择。每个文件单独记录确认事实、整理后的取舍、落地约束以及尚需运行的验证。细节不是已验证结论。保留历史记录；已确认决策变更时创建新 ADR 并标记 supersedes，须用户批准。

| ADR | 选项 | 决策 |
|---|---|---|
| [001](ADR-001-desktop-first.md) | A | Desktop-first |
| [002](ADR-002-windows-macos.md) | B | 支持 Windows 与 macOS |
| [003](ADR-003-electron.md) | A | Electron |
| [004](ADR-004-react-typescript.md) | A | React + TypeScript |
| [005](ADR-005-headless-design.md) | B | Headless UI + 自有设计系统 |
| [006](ADR-006-modular-monolith.md) | B | 模块化单体 |
| [007](ADR-007-explicit-events.md) | B | 显式调用 + 领域事件 |
| [008](ADR-008-domain-layering.md) | B | 渐进式领域分层 |
| [009](ADR-009-typed-ipc.md) | B | 类型安全统一通信契约 |
| [010](ADR-010-workers.md) | B | Worker Threads + 轻量任务管理 |
| [011](ADR-011-sqlite.md) | B | SQLite |
| [012](ADR-012-typed-query.md) | B | 类型安全 SQL 构建器 / 轻量 ORM |
| [013](ADR-013-relational-config.md) | B | 关系型核心 + 灵活配置 |
| [014](ADR-014-explicit-migration.md) | B | 显式版本迁移 + 升级前备份 |
| [015](ADR-015-encryption-keys.md) | B | 数据库加密 + 系统密钥保护 |
| [016](ADR-016-declarative-rules.md) | B | 类型化声明式规则引擎 |
| [017](ADR-017-hybrid-solver.md) | C | 渐进式混合求解 |
| [018](ADR-018-priorities.md) | B | 硬约束 + 场景目标 + 用户可调受控权重 |
| [019](ADR-019-local-replan.md) | B | 有界分阶段局部搜索 |
| [020](ADR-020-solver-report.md) | B | 结构化求解报告 + 可复现配置 |
| [021](ADR-021-state-boundaries.md) | B | 按状态性质分离管理 |
| [022](ADR-022-edit-commands.md) | B | 结构化编辑命令 + 有界撤销历史 |
| [023](ADR-023-design-tokens.md) | B | Design Tokens + 共享组件规范 |
| [024](ADR-024-dom-rendering.md) | B | DOM 优先 + 按需高级渲染 |
| [025](ADR-025-command-registry.md) | B | 类型化命令注册表 |
| [026](ADR-026-risk-tests.md) | B | 风险驱动的分层测试 |
| [027](ADR-027-ci-gates.md) | B | 自动化 CI + 人工确认发布 |
| [028](ADR-028-release-updates.md) | B（增强） | GitHub Releases + CD + 自动检测更新、用户确认安装 |
| [029](ADR-029-transactional-migration.md) | B | 版本化迁移 + 事务保护 + 自动备份 |
| [030](ADR-030-local-observability.md) | B | 本地结构化日志 + 脱敏诊断报告 |
| [031](ADR-031-traceability-dod.md) | B | RTM + Definition of Done |
| [032](ADR-032-governed-autonomy.md) | B | 受治理的自主开发（Governed Autonomy） |
