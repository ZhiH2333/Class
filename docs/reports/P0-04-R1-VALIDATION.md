# P0-04-R1 技术可行性验证记录

- 验证 ID / 关联 ADR：P0-04-R1 / ADR-003、ADR-009、ADR-010、ADR-026
- 假设和待验证问题：自检必须对 IPC、权限、可信上下文、Worker 与运行模式做实际断言，失败时非零退出；HMR 失败必须失败；Worker 并发 start/cancel/dispose 不得让旧 Worker 事件污染新任务，资源释放必须等到 Worker 实际退出。
- 候选版本、官方文档链接及查阅日期、许可证：沿用 P0-04 候选版本，未锁定。
- 环境（平台/CPU/运行时/工具版本）：macOS 27.3 arm64；Node.js v24.11.0；pnpm 10.33.0；Electron 45.8.3。Windows 以本轮审查分支最终 commit 对应的 Actions 为准。
- 合成输入、实验文件/commit、执行命令：审查基线 `b5412c16367f1b828e29ce5e68395699ef37b242`。仅使用合成探测数据。
- 预置验收标准：R-01、R-02 及原 P0-04 回归项。
- 实际输出/退出码：见下文。Windows 结果在推送后补记。
- 结果：macOS 回归 PASS。Windows 待本轮 Actions。
- 局限、未验证平台、失败分析：未做签名公证。候选工具仍未锁定。
- 复现步骤及证据位置：`experiments/p0-04-desktop/README.md`；`experiments/p0-04-desktop/evidence/`。
- 推荐/替代方案（不等于批准）：无新选型建议。
- 人工决策：待审查。

## 命令与结果

| 步骤 | 命令 | 环境 | 退出码 / 观察 | 状态 |
|---|---|---|---|---|
| 类型检查 | `pnpm typecheck` | macOS | 退出码 0 | PASS |
| 自动化测试 | `pnpm test` | macOS | 3 个文件、19 个测试通过；连续 3 次通过 | PASS |
| 生产构建自检 | `pnpm exec electron ./out/main/index.js --p0-04-self-test ...` | macOS | 退出码 0；`assertion.passed=true`；mode=`production-preview` | PASS |
| 负向自检 | `pnpm self-test:negative` | macOS | 注入失败后 Electron 非零退出；脚本确认 assertion.passed=false 后自身退出码 0 | PASS |
| 开发模式自检 | `pnpm exec electron-vite dev -- --p0-04-self-test ...` | macOS | 退出码 0；mode=`development` | PASS |
| HMR | `pnpm hmr-check` | macOS | 退出码 0；标题变为“P0-04 热更新已生效”；截图已核对 | PASS |
| 打包后自检 | `pnpm run pack` 后 `node scripts/run-packaged-self-test.mjs` | macOS | 实际启动 `.app`；mode=`packaged`；断言通过 | PASS |
| Windows | 待本轮 push 后 Actions | windows-latest | 尚未写入最终 run id | NOT_RUN |

## 关键观察

- 自检 JSON 现包含 `result` 与 `assertion`；断言失败会抛错并以 `app.exit(1)` 结束。
- `pnpm self-test:negative` 证明错误 ping 结果会导致自检失败，而不是只写 JSON。
- Worker 快照新增 `liveWorkerCount`，以实际未退出 Worker 计数，不以 `active` 引用为空代替释放。
- 旧 Worker 的 message/error/exit 若不属于当前 generation/worker，只增加 stale 计数，不改写新任务结果。
