# P0-04 Task Brief 批准记录

- 验收范围、版本/commit、环境：P0-04 Task Brief 审查；审查基线 `21d5dfe2ee63ab936c38c812bfb0c2df7d81926b`；分支 `review/p0-04-brief`；仓库 `$HOME/Coding/Class`；macOS 27.3。
- 关联需求：Q-11、Q-18；ADR-001–010、ADR-026。REQ-001–018 保持 PLANNED。
- 验收者、日期：Product Owner（用户），2026-12-31

本记录只保存用户批准 Task Brief 并授权隔离实验的结论。批准 Brief 不等于 P0-04 实施完成，也不等于技术选型已锁定。

| 检查场景 | 预期 | 实际 | 状态 | 证据 |
|---|---|---|---|---|
| 按 Task Brief 实施 | 明确是否授权开工 | 用户批准按 Task Brief 实施隔离工程实验 | ACCEPTED | 用户 2026-12-31：「批准按 Task Brief 实施。」 |
| 实验目录 | 隔离路径明确 | 批准使用 `experiments/p0-04-desktop/` | ACCEPTED | 同上交接 |
| 包管理器 | 候选选择不得升格为正式锁定 | 实验优先 pnpm；环境阻塞时可改用 npm；不得视为正式锁定 | ACCEPTED | 同上交接 |
| Windows 证据 | 未实测不得标 PASS | 未实测保持 NOT_RUN；可使用已授权 GitHub Actions，并分别记录构建与运行 | ACCEPTED | 同上交接 |
| Worker 范围 | 不得自行缩减 | Worker、取消、过期结果、资源释放及打包后加载路径全部纳入 P0-04 | ACCEPTED | 同上交接 |
| 开发 / 构建 / 打包 | 三者分开验证 | macOS 必须实际启动打包后的 `.app`，复测 Preload、IPC 与 Worker；本次不要求签名、公证或正式发布 | ACCEPTED | 同上交接 |
| IPC 信任边界 | Renderer 提供的工作空间标识不是授权证明 | Main 必须独立验证参数、调用权限及可信上下文 | ACCEPTED | 同上交接 |

阶段批准/拒绝：P0-04 Task Brief **已批准实施**。P0-04 实施完成后最终状态只能为 READY_FOR_REVIEW。未经人工验收，不得合并实施成果至 `main`，不得启动 P0-05。
