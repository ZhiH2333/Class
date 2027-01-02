# P0-05 Task Brief 批准记录

- 验收范围、版本/commit、环境：P0-05 Task Brief 审查；审查基线 `85f2026bbdff9025efef4bc7c014785b9c62369d`；分支 `review/p0-05-brief`；仓库 `$HOME/Coding/Class`；macOS 27.3。
- 关联需求：Q-02、Q-05、Q-06、Q-12、Q-13、Q-18；ADR-002、ADR-006、ADR-009、ADR-011–015、ADR-026、ADR-029、ADR-030。REQ-001–018 保持 PLANNED。
- 验收者、日期：Product Owner（用户），2027-01-02

本记录只保存用户批准 Task Brief 并授权隔离实验的结论。批准 Brief 不等于 P0-05 实施完成，也不等于技术选型已锁定。

| 检查场景 | 预期 | 实际 | 状态 | 证据 |
|---|---|---|---|---|
| 按 Task Brief 实施 | 明确是否授权开工 | 用户批准审查基线 `85f2026bbdff9025efef4bc7c014785b9c62369d`，授权开始隔离数据层工程实验 | ACCEPTED | 用户 2027-01-02：「批准 P0-05 Task Brief（审查基线 85f2026bbdff9025efef4bc7c014785b9c62369d），授权开始隔离数据层工程实验。」 |
| 实验目录 | 隔离路径明确 | 批准使用 `experiments/p0-05-data/` | ACCEPTED | 同上交接决策 1 |
| 验证顺序 | 纯 Node 不得单独作为通过依据 | 先进行 Node 数据集成实验，再进行 Electron Main、真实打包产物复测 | ACCEPTED | 同上交接决策 2 |
| 包管理器 | 候选选择不得升格为正式锁定 | 优先使用 pnpm，仍作为实验候选 | ACCEPTED | 同上交接决策 3 |
| Windows 证据 | 未实测不得标 PASS | Windows 加密、系统密钥保护与打包运行必须纳入本阶段，可继续使用 GitHub Actions；未实测必须标 NOT_RUN | ACCEPTED | 同上交接决策 4 |
| macOS 密钥实验 | 仅操作本实验密钥材料 | 批准 macOS Keychain / safeStorage 隔离实验；不读取或修改用户已有凭据。如需系统交互授权，由 Product Owner 确认 | ACCEPTED | 同上交接决策 5 |
| Q-05、Q-06 | 不阻塞本实验，但不提前实现正式业务持久化 | 二者不阻塞本实验，但正式相关业务持久化前必须关闭 | ACCEPTED | 同上交接决策 6 |
| GroupMembership 对照 | 通用合成 schema，不引入第二套事实来源 | 保留查询派生与受控投影对照 | ACCEPTED | 同上交接决策 7 |
| 补充验收 | Brief 验收之外的加严条件必须纳入 | 加密真实查询、密钥重启与 fail-closed、WAL 一致性备份、v1/v2/v3 迁移、跨设备恢复区分、工作空间隔离、投影事务一致性、自检断言与非零退出 | ACCEPTED | 同上交接「补充验收」 |
| 实施策略 | 不穷举安装全部候选 | 先通过官方资料筛选候选，再优先实测一条可行的加密数据层主路径，并保留必要对照 | ACCEPTED | 同上交接「实施策略」 |

阶段批准/拒绝：P0-05 Task Brief **已批准实施**。P0-05 实施完成后最终状态只能为 READY_FOR_REVIEW。未经人工验收，不得合并实施成果至 `main`，不得锁定正式技术选型，不得启动 P0-06。
