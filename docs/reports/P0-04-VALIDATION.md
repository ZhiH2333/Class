# P0-04 技术可行性验证记录

- 验证 ID / 关联 ADR：P0-04 / ADR-001–010、ADR-026
- 假设和待验证问题：能否在隔离目录中启动真实 Electron 窗口，并以 React / TypeScript 运行；Main / Preload / Renderer 边界、安全 IPC、热更新、生产构建、应用打包和 Worker 路径是否可验证。候选工具不等于正式选型。
- 候选版本、官方文档链接及查阅日期、许可证：查阅日期 2026-12-31。Electron 45.8.3（MIT，https://www.electronjs.org/docs/latest/tutorial/security）；React 19.3.1（MIT）；TypeScript 5.9.3（Apache-2.0）；electron-vite 6.0.0（MIT，https://electron-vite.org/guide/）；electron-builder 26.18.0（MIT，https://www.electron.build/docs/mac/）；Zod 4.6.7（MIT）；Vitest 5.1.2（MIT）；Vite 8.4.6（MIT）；pnpm 10.33.0。
- 环境（平台/CPU/运行时/工具版本）：macOS 27.3 arm64；Node.js v24.11.0；pnpm 10.33.0。Windows 证据来自 GitHub Actions `windows-latest`，run `52975113551`。
- 合成输入、实验文件/commit、执行命令：仅使用 `ws-demo`、`ws-forged`、`n-1` 等探测数据。实验目录 `experiments/p0-04-desktop/`。
- 预置验收标准：见 Task Brief 与 Product Owner 2026-12-31 补充要求。开发运行、生产构建、应用打包分开记录。
- 实际输出/退出码：见下文。
- 结果：macOS 开发/构建/打包与 Windows 打包运行均为 PASS。签名、公证、正式发布为 N/A。
- 局限、未验证平台、失败分析：未做 Developer ID 签名与公证。候选版本未锁定。Renderer 热更新已观察；Main / Preload 变更会重建并重启 Electron，不是 Renderer 式 HMR。
- 复现步骤及证据位置：`experiments/p0-04-desktop/README.md`；截图与 JSON 见 `experiments/p0-04-desktop/evidence/`。
- 推荐/替代方案（不等于批准）：electron-vite + electron-builder 可作为后续评估候选；Worker 在 asar 打包时需要 unpack。不得据此锁定生产栈。
- 人工决策：待审查。

## 命令与结果

| 步骤 | 命令 | 环境 | 退出码 / 观察 | 状态 |
|---|---|---|---|---|
| 安装 | `pnpm install`，随后 `node node_modules/electron/install.js` | macOS | Electron `v45.8.3`。首次安装因 pnpm 忽略 build script，需补跑 Electron 安装脚本 | PASS |
| 类型检查 | `pnpm typecheck` | macOS | 退出码 0 | PASS |
| 自动化测试 | `pnpm test` | macOS / Windows CI | 2 个文件、9 个测试通过 | PASS |
| 开发运行 | `pnpm exec electron-vite dev -- --p0-04-self-test --p0-04-evidence-dir=...` | macOS | 真实窗口；`runtime.mode=development` | PASS |
| Renderer 热更新 | `pnpm hmr-check` | macOS | 标题从“P0-04 隔离实验窗口”变为“P0-04 热更新已生效”；日志含 `hmr update /src/App.tsx` | PASS |
| Main / Preload 变更 | 开发模式下改动对应源文件 | macOS | 日志出现重新 build 并再次 `starting electron app...` | PASS（如实记录为重启） |
| 生产构建 | `pnpm build` | macOS | 退出码 0，产物在 `out/` | PASS |
| 生产构建运行 | `pnpm exec electron ./out/main/index.js --p0-04-self-test ...` | macOS | `runtime.mode=production-preview`；合法/非法 IPC 与 Worker 自检通过 | PASS |
| 应用打包 | `CSC_IDENTITY_AUTO_DISCOVERY=false pnpm run pack` | macOS | 生成未签名 `release/mac-arm64/ClassP04Experiment.app` | PASS |
| 打包后启动 | `node scripts/run-packaged-self-test.mjs` | macOS | 实际启动 `.app` 内二进制；Preload / IPC / Worker 复测通过 | PASS |
| Windows 构建 | Actions：`pnpm build` 与 `electron-builder --dir --win` | windows-latest | run `52975113551` 对应步骤成功 | PASS |
| Windows 运行 | Actions：启动 `ClassP04Experiment.exe --p0-04-self-test` | windows-latest | 打包后自检 JSON/PNG 已下载核对 | PASS |
| 签名 / 公证 / 发布 | — | — | 本次明确不要求 | N/A |

## 关键观察

- Preload 构建产物只暴露 `classProbe.invoke`。
- Renderer 自检：`hasRequire=false`，`hasProcess=false`，`hasIpcRenderer=false`。
- 伪造 `claimedWorkspaceId=ws-forged` 返回 `UNAUTHORIZED`。Main 使用自持有的 `ws-demo`，不把 Renderer 声明当作授权证明。
- Worker 运行期间计数按钮从 0 变为 2。
- 取消后 `lastStatus=cancelled` 且 `activeWorkerCount=0`。
- 新任务完成后 `lastAcceptedJobId=job-new`，`discardedStaleCount=1`，旧结果未覆盖新结果。
- 打包后 Worker 路径落在 `app.asar.unpacked`。
