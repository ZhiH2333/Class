# P0-05 技术可行性验证记录

- 验证 ID / 关联 ADR：P0-05 / ADR-002、ADR-006、ADR-009、ADR-011–015、ADR-026、ADR-029、ADR-030
- 假设和待验证问题：Class 能否在隔离实验中用 SQLite 保存合成工作空间数据，并守住事务、加密、系统密钥保护、显式迁移、升级前一致性备份、失败恢复和 Windows / macOS 兼容边界。候选不等于正式选型。
- 候选版本、官方文档链接及查阅日期、许可证：查阅日期 2027-01-02。
  - 主路径：`better-sqlite3-multiple-ciphers` 13.2.0，MIT，https://github.com/m4heshd/better-sqlite3-multiple-ciphers ；底层 SQLite3 Multiple Ciphers，https://utelle.github.io/SQLite3MultipleCiphers/
  - 查询候选：Kysely 0.29.10，MIT，https://kysely.dev/docs/getting-started ；SqliteDialect 使用 better-sqlite3 兼容 API
  - 密钥候选：Electron `safeStorage` 异步 API，https://www.electronjs.org/docs/latest/api/safe-storage
  - 备份：SQLite Backup API https://www.sqlite.org/backup.html ；本实验加密库实测 `.backup()` 因源/目标加密方案不兼容失败，改用 `VACUUM INTO`
  - 对照：Node `node:sqlite` https://nodejs.org/api/sqlite.html ，官方文档无加密 API；本机实测明文落盘
  - 筛选未安装：`@journeyapps/sqlcipher` 6.0.0，BSD-3-Clause，官方 README 写明 Windows 不受支持；Drizzle 官方文档支持 better-sqlite3，本实验未安装，因主路径已接通 Kysely；未加密 `better-sqlite3` 只能作负向对照
- 环境（平台/CPU/运行时/工具版本）：macOS 27.3 arm64；Node.js v24.11.0；pnpm 10.33.0；Electron 45.8.3。Windows 证据来自 GitHub Actions `windows-latest`，Node.js v24.24.0。入库 JSON 对应 commit `b4aa36b8f5b471d96dccc55738773885f5296a42` 的 run `53298494699`。其后审查提交的回归 run `53298753490`、`53298923329` 亦通过。
- 合成输入、实验文件/commit、执行命令：仅使用 `ws-alpha`、`ws-beta`、`marker-plain-probe` 等探测数据。实验目录 `experiments/p0-05-data/`。
- 预置验收标准：见 Task Brief 与 Product Owner 2027-01-02 补充验收。纯 Node 结果不得单独作为通过依据。
- 实际输出/退出码：见下文。
- 结果：macOS Node / Electron 开发 / 生产构建 / `.app` 与 Windows Node / 打包 exe 均为 PASS。真实跨设备硬件恢复为 NOT_RUN。签名、公证为 N/A。
- 局限、未验证平台、失败分析：无 Developer ID 签名。目录复制只证明同设备恢复。可移植恢复在本机用独立恢复密钥验证，不是真实第二台设备。`better-sqlite3` 的 `.backup()` 不能直接备份该加密库。Q-05 / Q-06 仍未关闭。
- 复现步骤及证据位置：`experiments/p0-05-data/README.md`；JSON 见 `experiments/p0-05-data/evidence/`。
- 推荐/替代方案（不等于批准）：主路径可作为后续评估候选；不得据此锁定生产栈。若主路径在后续正式环境失败，再评估 SQLCipher 兼容模式或其他仍支持 Windows 的绑定。
- 人工决策：待审查。

## 候选比较

| 候选 | 查阅结论 | 本实验处理 | macOS | Windows |
|---|---|---|---|---|
| `better-sqlite3-multiple-ciphers` 13.2.0 | 提供 `key(Buffer)`、WAL、N-API prebuild | 安装并作为主路径 | PASS | PASS |
| Kysely 0.29.10 | SqliteDialect 面向 better-sqlite3 | 接到加密连接，查询与事务 PASS | PASS | PASS（Node 测试） |
| Electron `safeStorage` 异步 API | macOS Keychain / Windows DPAPI | 仅封装本实验密钥 | PASS | PASS |
| `node:sqlite` | 无加密 API | 明文对照 | PASS（证明不能加密） | PASS（Node 测试） |
| `@journeyapps/sqlcipher` 6.0.0 | 官方声明不支持 Windows | 未安装 | N/A | N/A |
| Drizzle | 支持 better-sqlite3，加密兼容未在本仓库穷举 | 未安装；主路径未失败 | NOT_RUN | NOT_RUN |
| 未加密 `better-sqlite3` | 本身不是加密方案 | 未安装 | NOT_RUN | NOT_RUN |

## 命令与结果

| 步骤 | 命令 | 环境 | 退出码 / 观察 | 状态 |
|---|---|---|---|---|
| 类型检查 | `pnpm typecheck` | macOS / Windows CI | 退出码 0 | PASS |
| Node 集成测试 | `pnpm test` | macOS / Windows CI | 11 个文件、31 个测试通过 | PASS |
| 开发运行自检 | `pnpm exec electron-vite dev -- --p0-05-self-test ...` | macOS | `assertion.passed=true`，`mode=development` | PASS |
| 开发模式重启读钥 | prepare 后 resume | macOS | `restartReadOk=true`，`restartQueryOk=true` | PASS |
| 生产构建 | `pnpm build` | macOS / Windows CI | 退出码 0 | PASS |
| 生产构建自检 | `electron ./out/main/index.js --p0-05-self-test` | macOS | `mode=production-preview`，断言通过 | PASS |
| 负向自检 | `pnpm self-test:negative` | macOS | 注入失败后断言失败，退出码按预期处理为 0 | PASS |
| macOS 打包 | `pnpm run pack` | macOS | 生成未签名 `ClassP05Experiment.app` | PASS |
| macOS 打包自检与重启 | `node scripts/run-packaged-self-test.mjs` | macOS | 打包自检与重启断言通过 | PASS |
| Windows 安装/测试/打包/运行 | Actions run `53298494699` | windows-latest | 31 测试通过；打包自检与重启断言通过 | PASS |
| 真实第二台设备恢复 | — | — | 无第二台独立密钥设备 | NOT_RUN |
| 签名 / 公证 / 发布 | — | — | 本次明确不要求 | N/A |

## 关键观察

- 正确密钥可查询合成行；缺失密钥、错误密钥、损坏文件均失败，且不会改走明文打开。
- 数据库文件、WAL、备份中检索不到 `marker-plain-probe`。判定依据是真实查询，不是只看文件头。
- `node:sqlite` 对照库可在无密钥情况下读到同一标记，说明明文旁路可被检出。
- WAL 关闭自动 checkpoint 后仍有已提交行；`VACUUM INTO` 备份恢复后内容、schema 版本 3 和加密可打开性一致。
- 迁移覆盖 v1→v2→v3、v1→v3、注入失败回滚、写入阻断、旧客户端拒写、崩溃后重试。
- 两个合成工作空间数据独立，越界写入被拒绝。
- 查询派生与受控投影指向同一 `authority_records` 权威行；投影可重建。多发生实例同时标为当前时拒绝合并。
- Renderer 仅暴露 `classProbe.invoke`。
- 首次 Windows run `53298294444` 因强制 `node-gyp rebuild` 且 runner 无法识别 Visual Studio 18 失败；改为使用 prebuild 后 run `53298494699` 通过。
