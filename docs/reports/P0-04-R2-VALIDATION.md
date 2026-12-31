# P0-04-R2 技术可行性验证记录

- 验证 ID / 关联 ADR：P0-04-R2 / ADR-010、ADR-026
- 假设和待验证问题：取消生效后，被取消任务迟到的 `done` 不得写入 `lastAcceptedJobId`；Worker 仍须实际退出。
- 候选版本、官方文档链接及查阅日期、许可证：沿用既有候选，未新增选型。
- 环境（平台/CPU/运行时/工具版本）：macOS 27.3 arm64；Node.js v24.11.0；pnpm 10.33.0。Windows 以最终审查 commit 对应 Actions 为准。
- 合成输入、实验文件/commit、执行命令：审查基线 `a746bbb1d626f30d31f641d56aa8da325dbc51d6`。模拟 Worker 在收到 cancel 后返回原任务 `done`。
- 预置验收标准：取消生效后不得接受该任务完成结果；保持实际退出验证；增加确定性回归与自检断言。
- 实际输出/退出码：修正前回归测试失败，`lastAcceptedJobId='job-cancel-done'`。修正后 21 测试通过。macOS 打包自检 `assertion.passed=true`，取消后 `lastAcceptedJobId=null`。
- 结果：macOS PASS。Windows 打包自检 PASS，对应 commit `47c9b2a55f38592bf2e2e2fb914ba040c34d4b14`，Actions run `53000660586`。
- 局限、未验证平台、失败分析：未扩大实验范围。
- 复现步骤及证据位置：`pnpm test`；`experiments/p0-04-desktop/evidence/`。
- 推荐/替代方案（不等于批准）：无。
- 人工决策：待审查。

## 命令与结果

| 步骤 | 命令 | 环境 | 退出码 / 观察 | 状态 |
|---|---|---|---|---|
| 复现 | 新增回归测试 `does not accept a late done message after cancel takes effect` | macOS | 修正前失败：`lastAcceptedJobId='job-cancel-done'` | FAIL（修正前） |
| 类型检查与测试 | `pnpm typecheck`；`pnpm test` 连续 2 次 | macOS | 21 测试通过 | PASS |
| 生产构建自检 | packaged/preview self-test | macOS | 退出码 0；取消后 `lastAcceptedJobId=null`，`liveWorkerCount=0` | PASS |
| macOS 打包自检 | `pnpm run pack`；`node scripts/run-packaged-self-test.mjs` | macOS | 实际启动 `.app`，断言通过 | PASS |
| Windows 打包自检 | Actions 启动打包 exe | windows-latest | run `53000660586`；`assertion.passed=true`；取消后 `lastAcceptedJobId=null`，`liveWorkerCount=0` | PASS |
