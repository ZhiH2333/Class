# Task Brief

- Task ID: P0-05
- 仓库/分支/基线 commit: `ZhiH2333/Class`；建议从已合并的 `main` 建立任务/审查分支。本 Brief 起草时 `main` 为 `a296db2de161bb258383d66c932275f6f3964c26`（P0-04 已验收并合并）。实施前必须重新核查实际 HEAD、工作树与远程状态，不得把本段当作实时事实。
- 授权者与日期: 本 Brief 由 Implementation Agent 按 Product Owner 2027-01-01 指示起草，**待 Planning Agent 审查与 Product Owner 批准后才能实施**。起草不等于授权开工。
- 关联需求/ADR: Q-02、Q-05、Q-06、Q-12、Q-13、Q-18；ADR-002、ADR-006、ADR-009、ADR-011–015、ADR-026、ADR-029、ADR-030。REQ-001–018 保持 PLANNED。P0-05 不验收任何产品功能需求。

状态：起草时为 **READY_FOR_REVIEW**。Product Owner 已于 2027-01-02 批准按本文实施隔离实验，审查基线 `85f2026bbdff9025efef4bc7c014785b9c62369d`。批准记录见 [P0-05-BRIEF-APPROVAL.md](../reports/P0-05-BRIEF-APPROVAL.md)。本文仍不是实施报告，也不是已批准架构决策。补充验收要求以该批准记录为准。

## 目标

在隔离实验中取得真实证据，验证 Class 能否以 SQLite 保存本地工作空间数据，并守住事务、加密、系统密钥保护、显式迁移、升级前备份、失败恢复和 Windows / macOS 兼容边界。

本任务只回答数据层工程可行性，不交付正式 schema，不实现教师业务功能，不关闭 Q-05、Q-06。

## 必读文件

- `AGENTS.md`
- `docs/INDEX.md`
- `docs/DEFINITION_OF_DONE.md`
- `docs/ROADMAP.md`
- `docs/PHASE_0.md`
- `docs/ARCHITECTURE.md`
- `docs/TECH_STACK.md`
- `docs/DATA_SECURITY.md`
- `docs/TEST_STRATEGY.md`
- `docs/OPEN_QUESTIONS.md`（重点 Q-02、Q-05、Q-06、Q-12、Q-13、Q-18）
- `docs/TRACEABILITY.md`
- `docs/DOMAIN_MODEL.md`（只读取已确认的工作空间边界、历史保留、导入失败语义，以及 GroupMembership 不得形成双事实来源；不实现领域持久化）
- `docs/reports/P0-01-Engineering-Baseline-Audit.md`
- `docs/reports/P0-04-ACCEPTANCE.md`
- `docs/adr/ADR-002-windows-macos.md`
- `docs/adr/ADR-006-modular-monolith.md`
- `docs/adr/ADR-009-typed-ipc.md`
- `docs/adr/ADR-011-sqlite.md` 至 `docs/adr/ADR-015-encryption-keys.md`
- `docs/adr/ADR-026-risk-tests.md`
- `docs/adr/ADR-029-transactional-migration.md`
- `docs/adr/ADR-030-local-observability.md`
- `docs/templates/PHASE_REPORT.md`
- `docs/templates/VALIDATION_RECORD.md`

按任务需要再读其他主题文档。不要把全部 32 个 ADR 机械塞进一次实施上下文。实施时必须重新查阅当时官方文档，不得把本 Brief 中的候选名单或查阅摘记写成已锁定选型。

## 范围

### 允许

- 在隔离目录建立最小 SQLite / 加密 / 迁移实验，建议路径 `experiments/p0-05-data/`。该目录必须标明 experimental，不得当作 Phase 1 正式数据层。
- 安装完成本实验所需的**候选**依赖，并记录官方文档链接、查阅日期、版本、许可证、用途和风险。
- 使用合成、无学生身份的通用 schema 验证驱动、事务、约束、迁移、备份和恢复。
- 在纯 Node 进程中先验证驱动与 SQL；随后必须在 Electron Main 进程和打包产物中复测原生模块加载、加密打开与密钥访问。纯 Node 通过不能代替桌面打包验证。
- 比较候选驱动、加密方式和 ORM / SQL builder 与加密驱动的兼容性。
- 验证系统密钥保护：macOS Keychain、Windows DPAPI 或当时官方文档给出的等价 OS 保护。Electron `safeStorage` 只作为候选封装，不是已批准方案。
- 使用至少两个模拟 schema 版本做升级；注入失败并检查原数据、版本、备份和一致性。
- 验证无密钥、错误密钥、密钥库不可用时 fail-closed，禁止静默降级为明文。
- 验证工作空间级备份、复制、恢复和迁移；检查 WAL、临时文件、日志和导出旁路是否泄露明文或密钥。
- 用合成通用表比较 GroupMembership「查询派生」与「受控投影」的存储可行性，但不得实现正式分组成员业务，也不得引入第二套成员状态。
- 在 macOS 本机给出驱动、加密、密钥、迁移、备份和打包证据。
- 将 Windows 构建/运行标为 NOT_RUN 或 BLOCKED，除非已实际跑通 GitHub Actions 或 Windows 环境。Windows 加密与密钥库必须另测，不得用 macOS 成功代替。
- 在已授权后本地 Commit、创建任务/审查分支并推送审查分支。提交说明必须使用 `:gitmoji: shortmessage`。

### 非目标与禁止

- 不实施 P0-06 及之后工作包，不进入 Phase 1。
- 不实现组织、学生、分组、任务、安排、规则、求解、导入导出界面或任何正式业务功能。
- 不创建正式产品 SQLite schema、领域 DTO、服务接口或工作空间存储路径合同。
- 不在 Q-05、Q-06 关闭前实现分组成员关系持久化、安排版本持久化，或自行决定多发生实例生效策略、快照保留期限、草稿数量上限。
- 不把实验中的 SQLite 驱动、加密库、ORM / SQL builder、密钥封装、目录结构或包管理器选择写成已批准正式架构或锁定版本。
- 不修改 32 项 ADR 的决策含义。
- 不关闭 Q-05、Q-06、Q-12、Q-13。实验可以收集证据，关闭仍须后续人工决策。
- 不把 REQ-001–018 标为已实现、已验证或已验收。
- 不使用真实学生资料、真实密钥、Token 或本机隐私路径写入仓库、日志或截图。实验密钥必须是一次性合成密钥，且不得提交。
- 不合并 `main`，不正式发布，不强制推送，不重写历史。
- 不把内存数据库、mock 驱动或明文 SQLite 成功写成加密与恢复验收通过。
- 不为通过检查而删除、弱化或跳过负向测试。
- 不把 P0-04 已验证的 Electron / React / 构建工具候选自动升格为正式选型；P0-05 若复用这些工具，仍须标明候选。

## Q-05、Q-06 关闭时机

这两项不阻塞 P0-04，也不阻塞本任务使用**合成通用 schema** 的隔离数据实验。它们必须在下列实现开始之前关闭：

1. 相关数据模型的正式持久化 schema、DTO 或服务接口。
2. 分组成员关系持久化，包括把 GroupMembership 做成可独立修改的正式状态，或自行选定多发生实例时的当前有效版本。
3. 安排版本持久化，包括快照保留期限、同一发生实例可编辑草稿数量，以及其他尚未批准的版本保留细节。

在关闭之前：

- 允许用通用表验证事务、外键、唯一约束、迁移和「查询派生 vs 受控投影」的技术可行性。
- 禁止把实验表命名或实现成正式 `students`、`group_memberships`、`arrangement_versions` 业务库。
- 禁止在报告中把存储实验结果写成 Q-05 / Q-06 已关闭。
- 若实验发现某种存储方式会迫使提前决定未批准语义，必须停止该路径并记录 BLOCKED，不得自行补语义。

## 候选评估范围（实施时复核，不锁定）

下列名单只用于规划实验，不是推荐结论。实施日必须重新查阅官方文档、许可证和平台支持，并记录实际安装版本。未列入但满足 ADR-011–015 约束的方案，可以在报告中补充为候选，但不得静默替换已确认方向。

### SQLite 驱动与加密

| 候选 | 规划时已知约束（须实施时复核） | 本实验要回答的问题 |
|---|---|---|
| `better-sqlite3` | 官方 README 提供事务与预编译二进制；本身不是加密方案 | 无加密对照是否只能作为负向/对照，而不能满足 ADR-015 |
| `better-sqlite3-multiple-ciphers` | 官方仓库声明基于 better-sqlite3，并用 SQLite3 Multiple Ciphers 提供加密 | 与 ORM、WAL、备份、Electron 打包是否兼容；错误密钥是否 fail-closed |
| SQLCipher 绑定（如社区 Node / Electron 绑定） | SQLCipher 官方定位为 SQLite 全库加密；具体 Node 绑定、许可证和 Windows 支持必须另核 | 能否在双平台 Electron 中加载；与候选 ORM 是否兼容 |
| `node:sqlite` | Node 官方文档提供内置 SQLite；起草时查阅未见加密 API | 若仍无加密能力，只能作对照，不能满足 ADR-015 |
| `sql.js` 或其他非文件型方案 | 需核对其是否提供桌面文件库、加密和崩溃恢复 | 若不满足本地文件库与加密，记录为不适用并说明原因 |
| libSQL 等带静态加密的 SQLite 兼容方案 | Drizzle 文档提到 libSQL 可配置静态加密；是否仍算 ADR-011 的 SQLite 方向须单独记录 | 仅在不偏离已确认 SQLite 方向、且双平台可验证时纳入对照 |

任何不支持加密、密钥访问失败或损坏的情况，都不得静默降级成明文。

### ORM / SQL builder

| 候选 | 规划时已知约束（须实施时复核） | 本实验要回答的问题 |
|---|---|---|
| Drizzle | 官方文档支持 `better-sqlite3` 与 `node:sqlite`；加密驱动兼容性未在本仓库验证 | 能否在加密连接上执行类型化查询、事务和显式迁移 |
| Kysely | 官方文档的内置 SQLite 方言使用 `better-sqlite3`；迁移需自行控制 | 能否在加密连接上执行类型化查询、事务和显式迁移 |
| 参数化 SQL 对照 | 不引入 ORM，直接使用驱动 API | 作为事务、迁移和错误处理的对照基线，不自动成为正式方案 |

ORM 自动迁移若会在启动时猜测式修补 schema，必须证明可改为显式版本迁移；否则记 FAIL 或限制，不得假装满足 ADR-014 / ADR-029。

### 密钥管理

| 候选 | 规划时已知约束（须实施时复核） | 本实验要回答的问题 |
|---|---|---|
| Electron `safeStorage` | 官方文档：macOS 使用 Keychain，Windows 使用 DPAPI；同步 API 已弃用，当前文档指向异步 API。macOS 上无稳定签名时可能反复提示。Linux 无密钥环时可能落到明文后端，但本产品首发不做 Linux | 打包应用能否保存并取回数据库密钥；不可用时是否 fail-closed |
| 直接使用 OS 密钥库 API | 仅在 `safeStorage` 不能满足 fail-closed 或恢复要求时评估 | 是否引入额外原生依赖和打包风险 |
| 用户口令 / 恢复密钥 | 跨设备恢复不能假设当前设备系统密钥仍可用 | 只验证可行性与失败路径，不设计正式恢复产品流程 |

数据库密钥、实验口令和密钥封装材料不得写入源码、日志、普通配置明文、截图或诊断包。

## 实施步骤及预算

实施前先输出短计划，并重新采集本机 Node、包管理器、编译工具、Electron 候选版本、GUI 会话和网络状态。P0-01 / P0-04 的环境记录只作历史基线，不能代替本次实测。

1. **基线复核**：确认 P0-04 已在 `main` 验收；工作树无未提交用户修改；Q-05 / Q-06 仍为 PARTIAL；本 Brief 已获批准。失败则停止并报告。
2. **候选工具记录**：查阅 SQLite、候选驱动、加密方案、ORM / SQL builder、Electron `safeStorage` 与 SQLite 备份/WAL 文档，记录版本与许可证。Q-18 的包管理器偏好仍未最终确认；实验可暂用本机已有的 npm 或 pnpm，但必须标明这是实验选择。
3. **隔离原型**：只在实验目录创建合成 schema、迁移脚本、备份恢复脚本和最小验证入口。界面不是本任务重点；若为打包复测需要窗口，只显示实验探测信息。
4. **驱动与约束**：在真实文件库上验证主键、外键、唯一约束、WAL 与事务提交/回滚。至少覆盖成功提交、中途失败回滚、约束拒绝和进程异常退出后的可恢复性。
5. **加密与 fail-closed**：创建加密库；用正确密钥打开；用缺失密钥、错误密钥、损坏文件分别打开。任何失败都不得改以明文打开同一业务路径。检查数据库文件头或等价证据，证明落盘内容不是可直接阅读的明文业务夹具。
6. **密钥管理**：在 macOS 实测系统密钥保护；Windows 必须另测。记录密钥生成、保存、读取、缺失、用户拒绝授权和换机/复制后无法用原设备密钥打开的结果。跨设备恢复只记录限制与候选流程，不把当前设备密钥写成可跨机方案。
7. **ORM / SQL builder 兼容**：至少将一个类型安全查询候选接到加密驱动上，验证查询、事务和迁移控制。若候选无法连接加密驱动，记 FAIL 或限制，并保留参数化 SQL 对照结果。
8. **迁移**：准备 schema v1、v2，并从 v1 升到 v2；另做一次从更早模拟版本跨版本升级。升级前做一致性备份。注入迁移失败，确认可回滚部分已回滚，版本未假更新，应用拒绝继续写入。旧版本打开不兼容新 schema 时必须拒绝写入。
9. **备份与恢复**：验证工作空间级备份、复制到另一目录、恢复到空目录或新实验工作空间。恢复后核对合成记录、schema 版本和加密可打开性。备份是否加密必须实测并记录。恢复失败不得覆盖仍完好的原库。
10. **旁路检查**：检查 WAL / SHM、临时文件、日志、备份文件和失败残留。日志不得包含密钥或完整合成业务转储。发现明文旁路必须记录，不得忽略。
11. **GroupMembership 存储对照**：只用合成通用表比较查询派生与受控投影。两种方式都必须能指向同一权威来源。不得实现正式成员编辑，不得合并多个发生实例的成员事实。
12. **Electron 与打包**：在 Electron Main 中加载候选原生模块，Renderer 仍不得直接访问数据库或密钥。macOS 必须实际启动打包后的 `.app` 复测打开、加密、迁移和备份。Windows 在 Actions 或真实 Windows 环境复测同等路径。
13. **平台**：macOS 本机必须给出证据。Windows 未实跑则保持 NOT_RUN，并写明复现步骤。不得用 macOS 成功代替 Windows。
14. **报告与回滚准备**：按模板写验证记录和阶段报告，更新 RTM 时仍保持 REQ 为 PLANNED。实验失败时按下方回滚方案处理。

失败停止规则：同一根因连续 3 次无实质进展即停止并报告。关键前置失败（无法在目标平台加载候选原生模块、无法启用加密、密钥库失败后只能靠明文库继续、迁移失败后仍继续写入）视为本任务阻塞，不得改用内存库或明文库冒充通过。

预计交付物：隔离实验代码、锁文件或等价依赖记录、自动化测试、验证记录、阶段报告、复现步骤。全部先进入审查分支，待审阅。

## 验收

| ID | 验收条件 | 验证方法 | 必要证据 |
|---|---|---|---|
| P0-05-AC01 | 候选 SQLite 驱动能在真实文件库上完成打开、约束和事务提交/回滚 | 自动化集成测试 + 命令记录 | 测试命令、退出码、用例列表 |
| P0-05-AC02 | 至少评估一个类型安全 SQL builder / 轻量 ORM，并记录其与加密驱动、事务和迁移控制的兼容性 | 真实集成，不以 mock 代替 | 候选对照表、失败或限制说明 |
| P0-05-AC03 | 数据库加密可启用；正确密钥可打开；无密钥、错误密钥、损坏文件必须失败且不得静默降级明文 | 负向测试 | 命令输出、错误分类、落盘非明文证据 |
| P0-05-AC04 | 系统密钥保护在 macOS 实测；Windows 有真实结果或明确 NOT_RUN / BLOCKED | 本机 Keychain / 打包应用；Windows Actions 或 Windows 环境 | 平台矩阵、授权失败记录 |
| P0-05-AC05 | 从至少两个模拟 schema 版本升级；升级前有一致性备份；失败时原数据、版本和备份可核对，并阻止继续写入 | 迁移成功与注入失败测试 | 版本号、备份路径、失败后拒绝写入证据 |
| P0-05-AC06 | 工作空间级备份可复制并恢复；恢复失败不破坏原库；跨设备不能假设原设备系统密钥可用 | 备份/恢复正反例 | 恢复前后核对结果、限制说明 |
| P0-05-AC07 | WAL、临时文件、日志和备份旁路已检查；日志不含密钥或完整业务转储 | 文件与日志检视 | 检查清单与发现项 |
| P0-05-AC08 | Electron Main 与打包产物能加载数据模块；Renderer 不能直接访问数据库、文件系统或密钥 | 开发运行、生产构建、macOS `.app`；Windows 打包运行或 NOT_RUN | 启动命令、打包自检、负向探测 |
| P0-05-AC09 | GroupMembership 存储对照未形成双事实来源，且未实现正式分组成员或安排版本持久化 | 代码与夹具检视 | 实验 schema 清单、禁止项核对 |
| P0-05-AC10 | 实验保持隔离，无正式业务功能，无真实学生数据或真实密钥 | 检视目录、夹具、日志和截图 | 文件清单、扫描结果 |
| P0-05-AC11 | 候选依赖与工具选择被记录为实验结果，未改写 ADR，未把版本写成正式锁定 | 对照 TECH_STACK、ADR-011–015/029 与实验记录 | 验证记录、`git diff` 中的 ADR 无决策改写 |
| P0-05-AC12 | REQ-001–018 仍为 PLANNED；Q-05、Q-06、Q-12、Q-13 仍未关闭 | 检查 TRACEABILITY 与 OPEN_QUESTIONS | 文档状态摘录 |
| P0-05-AC13 | Windows 验证有真实结果，或明确标为 NOT_RUN / BLOCKED | 实跑 Windows / Actions，或记录未跑原因与复现步骤 | 平台矩阵 |
| P0-05-AC14 | 回滚方案可执行：实验可从审查分支撤回，且不破坏已验收的 P0-04 `main` | 记录分支策略；必要时演示丢弃实验分支后 `main` 仍指向验收基线 | 分支与 `main` SHA |

状态只使用 PASS / FAIL / NOT_RUN / BLOCKED / N/A。未跑的检查就是 NOT_RUN。N/A 必须说明原因。高风险失败必须明确阻塞，不得用部分成功覆盖。

## 测试方法

- **静态**：TypeScript 类型检查；必要时加最小 lint。不把 lint 通过写成架构已固化。
- **真实数据库集成**：使用真实候选 SQLite 文件库，不以 mock 或内存库冒充迁移、加密和恢复验证。内存库只允许作为辅助对照，并须标明。
- **事务 / 约束负向**：失败回滚、外键拒绝、唯一约束冲突、异常退出后重开。
- **加密负向**：无密钥、错误密钥、损坏文件、密钥库不可用。
- **迁移**：v1→v2、跨版本、失败注入、旧版本拒写、重试。
- **备份恢复**：成功恢复、复制后恢复、失败不覆盖原库、备份是否加密。
- **密钥与平台**：macOS 必测。Windows 未跑不得标 PASS。打包后必须复测原生模块和密钥读取。
- **旁路**：WAL / SHM / temp / log / backup。
- **进程边界**：若实验启动 Electron，Renderer 不得获得 SQL、文件系统或密钥 API。
- **回归**：确认仓库仍无正式业务模块；REQ 仍为 PLANNED；Q-05 / Q-06 仍未关闭。

测试夹具只用合成探测数据，例如 `workspaceId: "ws-demo"`、`itemId: "item-1"`、`schemaVersion: 1`。禁止使用真实学生姓名、学号或班级名单。

## 回滚方案

1. P0-05 只在任务分支和审查分支进行，不直接在 `main` 上堆积实验代码。
2. 若 Brief 未获批准：不创建实验代码，不安装依赖；删除或关闭本审查分支即可，`main` 保持 P0-04 验收基线。
3. 若实施失败或审查不通过：停止合并；保留失败证据于审查分支或报告；不把失败原型合入 `main`。
4. 若误装依赖或误生成数据库、备份、构建产物：删除实验目录中的 `node_modules`、本地数据库、备份、构建输出和缓存；这些路径必须被忽略，不得提交。
5. 若实验提交已推送到审查分支但需撤回：关闭对应 PR，保留分支作为失败记录，或在未合并前提下废弃该审查分支。禁止对 `main` 强制推送或重写历史。
6. 回滚成功的判定：`main` 仍包含已验收的 P0-04 基线，REQ-001–018 仍为 PLANNED，32 项 ADR 决策含义未被改写，Q-05 / Q-06 仍未关闭。

## 交付

- `experiments/p0-05-data/` 隔离原型（仅在本 Brief 获批准并授权实施后创建）
- `docs/reports/` 中的 P0-05 验证记录与阶段报告
- 更新后的 `docs/TECH_STACK.md` 实验记录：只登记候选与证据，不锁定正式选型
- `docs/TRACEABILITY.md`：可注明 P0-05 工程实验状态，但 REQ-001–018 保持 PLANNED
- `docs/OPEN_QUESTIONS.md`：可补充 Q-12 / Q-13 证据，但不得在无人工决策时关闭
- 复现步骤：安装、Node 集成测试、加密负向、迁移、备份恢复、Electron 打包复测、Windows 复现、回滚

任务结束时，每条验收必须给出 PASS / FAIL / NOT_RUN / BLOCKED / N/A。即使全部自动检查通过，未经人工批准也只能标 READY_FOR_REVIEW。

如本任务随后获得提交授权，Commit 说明必须使用 `:gitmoji: shortmessage`，禁止 `docs:`、`feat:`、`fix:` 等 Conventional Commits 格式。

如遇规范冲突、未批准重大选择或缺失能力，停止受影响工作并报告。禁止伪造完成。

## 规划时查阅摘记（不等于实验证据）

查阅日期：2027-01-01。以下只证明起草 Brief 时核对过公开文档入口，不代表已安装、已运行或已选定。

- SQLite 事务：https://www.sqlite.org/lang_transaction.html
- SQLite 备份：https://www.sqlite.org/backup.html
- SQLite WAL：https://www.sqlite.org/wal.html
- better-sqlite3：https://github.com/WiseLibs/better-sqlite3
- better-sqlite3-multiple-ciphers：https://github.com/m4heshd/better-sqlite3-multiple-ciphers
- Node.js `node:sqlite`：https://nodejs.org/api/sqlite.html
- SQLCipher：https://www.zetetic.net/sqlcipher/
- Drizzle SQLite：https://orm.drizzle.team/docs/get-started-sqlite
- Kysely：https://kysely.dev/docs/getting-started
- Electron `safeStorage`：https://www.electronjs.org/docs/latest/api/safe-storage

## 审阅时需要确认的事项

1. 是否批准按本 Brief 实施 P0-05 隔离实验。
2. 实验目录使用 `experiments/p0-05-data/` 是否可接受。
3. 是否同意先做纯 Node 数据实验，再强制要求 Electron Main 与打包产物复测；纯 Node 结果不得单独作为通过依据。
4. 包管理器在 Q-18 未最终确认前，是否允许实验暂用 npm 或 pnpm，并仅记录为候选。
5. Windows 证据是否允许继续走已授权的 GitHub Actions；未跑则保持 NOT_RUN。Windows 加密与密钥库是否必须纳入本次 P0-05。
6. macOS Keychain / Electron `safeStorage` 实验可能弹出系统授权；是否授权在本机进行该类隔离实验。本次仍不要求 Developer ID 签名或公证，但必须如实记录无签名对 Keychain 稳定性的影响。
7. 是否确认：Q-05、Q-06 不阻塞本隔离实验，但在相关业务持久化语义批准前，禁止实现分组成员关系或安排版本持久化。
8. GroupMembership 存储对照是否纳入本次 P0-05。本 Brief 按 DOMAIN_MODEL 将其列为验证项，但若审阅决定只做通用存储、把该对照留到 Q-05 关闭后，须书面改验收表，不得实施时自行删减。
