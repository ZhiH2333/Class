# P0-05 SQLite / 加密 / 迁移隔离实验报告

- 日期/报告者：2027-01-02 / Implementation Agent（Grok Build）
- 基线与当前 commit / 工作树：审查基线 `85f2026bbdff9025efef4bc7c014785b9c62369d`。实施分支 `review/p0-05`。Windows 入库证据对应 `b4aa36b8f5b471d96dccc55738773885f5296a42` 的 run `53298494699`。本报告提交为 `87c2107`。最终审查 commit 以推送后的分支 HEAD 为准。其后回归 run `53298753490`、`53298923329` 亦通过。`main` 保持 `a296db2de161bb258383d66c932275f6f3964c26`。
- 提交说明（如有新增 Commit）：
  - `e90be16` `:memo: record p0-05 brief approval`
  - `9f29f03` `:see_no_evil: ignore p0-05 runtime databases and keys`
  - `8ac179b` `:alembic: add p0-05 encrypted sqlite data layer`
  - `5d13b85` `:white_check_mark: cover p0-05 encryption migration and backup`
  - `d755974` `:alembic: add p0-05 electron packaged data retest`
  - `47978fd` `:construction_worker: add p0-05 windows data experiment workflow`
  - `f9dc723` `:camera_flash: record p0-05 macos self-test evidence`
  - `b4aa36b` `:wrench: use cipher prebuilds instead of node-gyp rebuild`
  - `9569f69` `:camera_flash: record p0-05 windows packaged evidence`
  - `87c2107` `:memo: record p0-05 experiment review evidence`
  - `3783f38` `:memo: align p0-05 report commit references`
- 环境、运行平台、工具版本：macOS 27.3 arm64；Node.js v24.11.0；pnpm 10.33.0；Electron 45.8.3。Windows 见 Actions run `53298494699`。
- 用户授权范围：按已批准 Task Brief 实施隔离数据层工程实验。不实现正式业务功能，不锁定生产技术选型，不合并 `main`，不启动 P0-06。
- 总体状态：**READY_FOR_REVIEW**。P0-05 实验已执行，待独立审查与人工验收。Class Phase 0 **未完成**。

## 变更与实际成果

| 文件/模块 | 类型 | 需求 ID | 说明 |
|---|---|---|---|
| `experiments/p0-05-data/` | 实验 | Q-12 / Q-13 | 隔离 SQLite / 加密 / 迁移原型，不是正式数据层 |
| `experiments/p0-05-data/src/data/` | 实验 | ADR-011–015 / 029 | 加密打开、显式迁移、备份恢复、工作空间隔离、投影对照 |
| `experiments/p0-05-data/src/main/` | 实验 | ADR-009 / 015 | Main 加载原生模块与 `safeStorage`；Renderer 无数据库 API |
| `experiments/p0-05-data/tests/` | 测试 | ADR-026 | 真实文件库正负向集成测试 |
| `experiments/p0-05-data/evidence/` | 证据 | P0-05 | macOS 开发/构建/打包与 Windows 打包 JSON |
| `.github/workflows/p0-05-windows.yml` | 实验 | ADR-002 | 仅服务本审查分支的 Windows 取证 |
| `docs/TECH_STACK.md`、`docs/PHASE_0.md`、`docs/TRACEABILITY.md` | 文档 | Q-12 / Q-13 | 记录实验状态；REQ 仍 PLANNED |
| `docs/adr/*` | — | ADR-001–032 | **未改写** |

未实现组织、学生、分组、安排、求解、导入或正式持久化 schema。

## 验收证据

| 验收 ID | 命令/检查 | 环境 | 退出码/观察结果 | 状态 | 证据路径 |
|---|---|---|---|---|---|
| P0-05-AC01 | `pnpm test` 驱动/约束/事务 | macOS / Windows CI | 31 测试通过 | PASS | `tests/driver.test.ts` |
| P0-05-AC02 | Kysely 加密连接查询与事务 | macOS / Windows CI | `tests/kysely.test.ts` 通过 | PASS | `src/data/query.ts` |
| P0-05-AC03 | 正确/缺失/错误/损坏密钥真实查询 | macOS / Windows CI | 失败不降级明文 | PASS | `tests/encryption.test.ts` |
| P0-05-AC04 | macOS Keychain / Windows DPAPI 经 `safeStorage` | 本机 + Actions | 封装、重启读钥、不可用 fail-closed | PASS | `evidence/self-test-*.json` |
| P0-05-AC05 | v1/v2/v3 迁移、失败、拒写、重试 | macOS / Windows CI | 版本与数据可核对 | PASS | `tests/migrate.test.ts` |
| P0-05-AC06 | 备份恢复、失败不覆盖原库、可移植恢复密钥 | macOS / Windows CI | 同设备恢复与独立恢复密钥通过 | PASS | `tests/backup.test.ts` |
| P0-05-AC06 跨机 | 真实第二台设备 | — | 无独立硬件环境 | NOT_RUN | 本报告限制 |
| P0-05-AC07 | WAL/备份/日志旁路 | macOS / Windows CI | 无明文标记与密钥材料 | PASS | `tests/bypass.test.ts` |
| P0-05-AC08 | Electron 开发/构建/打包与 Renderer 隔离 | macOS `.app` / Windows exe | 自检断言通过 | PASS | `evidence/` |
| P0-05-AC09 | GroupMembership 对照 | 代码与测试 | 单一权威表，投影可重建 | PASS | `tests/membership.test.ts` |
| P0-05-AC10 | 隔离与合成数据 | 仓库检视 | 无正式业务模块，无真实学生数据 | PASS | 实验目录 |
| P0-05-AC11 | 候选未锁定、ADR 未改写 | 文档 / `git diff` | TECH_STACK 仅登记实验记录 | PASS | `docs/TECH_STACK.md` |
| P0-05-AC12 | REQ / Q-05 / Q-06 / Q-12 / Q-13 | 文档 | REQ 仍 PLANNED；Q-05/Q-06 仍 PARTIAL；Q-12/Q-13 仍 EXPERIMENT | PASS | `TRACEABILITY.md`、`OPEN_QUESTIONS.md` |
| P0-05-AC13 | Windows 加密、密钥库、打包运行 | Actions `53298494699` | 测试、打包自检、重启读钥通过 | PASS | `evidence/windows/` |
| P0-05-AC14 | 回滚 | 分支 | 实验仅在 `review/p0-05`；`main` 仍为 P0-04 基线 | PASS | `git rev-parse main` |

补充验收：真实查询验证加密、重启读钥、WAL 一致性备份、v1/v2/v3、同设备复制与可移植恢复区分、双工作空间、投影事务一致性、自检断言与非零退出，均已按上表执行。真实跨设备硬件验证保持 NOT_RUN。

## 自审与修复

- 架构边界：仍为隔离实验，无正式业务代码。Renderer 不能访问数据库、文件系统或密钥。
- 业务行为：只用合成通用表，不实现正式 GroupMembership 或安排版本。
- 安全/数据：失败不创建明文库；日志脱敏；证据包不含密钥。
- UI/真实旅程：仅实验探测窗口。
- 失败根因及重跑证据：
  - 打包自检最初因 preload 产出 `.mjs` 且 sandbox 未加载而失败，已改为 CommonJS `index.js`。
  - 候选 `.backup()` 无法备份该加密库，已改用 `VACUUM INTO` 并保留失败事实。
  - Windows 首次安装因强制源码重建失败，已改为使用 N-API prebuild 后重跑通过。

## 依赖和规范变化

新增实验依赖 `better-sqlite3-multiple-ciphers@13.2.0`、`kysely@0.29.10`。Electron / electron-vite / electron-builder / TypeScript / Vitest 继续作为候选。未锁定正式选型。未改 ADR。pnpm 仍不是 Q-18 最终决定。

## 阻塞、未验证项、限制及风险

| 项 | 状态 | 说明 |
|---|---|---|
| 真实跨设备恢复 | NOT_RUN | 已验证可移植恢复密钥；目录复制不计为跨机验证 |
| 签名公证 | N/A | 本次不要求；无签名可能影响后续 Keychain 稳定性 |
| `.backup()` 加密兼容 | 限制 | 该 API 在本主路径上失败，备份改用 `VACUUM INTO` |
| Q-05 / Q-06 | PARTIAL | 保持未关闭 |
| Q-12 / Q-13 | EXPERIMENT | 已收集证据，待人工决定是否锁定 |
| P0-06 | 未授权 | 不得启动 |

## 是否达到阶段门禁

P0-05 隔离实验的 macOS 与 Windows 证据已具备，可供审查。最终状态只能为 **READY_FOR_REVIEW**。不合并 `main`，不锁定正式技术选型，不启动 P0-06。

人工批准：待确认
