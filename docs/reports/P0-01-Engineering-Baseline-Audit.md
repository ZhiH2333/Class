# P0-01 工程基线审计报告（归档）

归档说明（P0-02 补录，不改写原报告结论）：

- 原报告由 Implementation Agent 于 2026-12-31 在只读任务中输出到对话，当时未写入仓库。
- 以下正文按原报告归档。原报告总体状态为 `READY_FOR_REVIEW`。
- 后续人工批准见 [P0-01-ACCEPTANCE.md](P0-01-ACCEPTANCE.md)。
- P0-02 **未**重新执行 P0-01 中的环境探测命令；不得把本归档当作新的实测。
- 公开仓库脱敏（P0-03 Git Review Checkpoint）：本机用户主目录已替换为 `$HOME`，本机用户名已替换为 `$USER`。路径可达性、工具版本、测试结论与阶段状态未改。
- 为通过 `git diff --check`，已去掉建议验证顺序标题行的行尾空白；条目内容与结论未改。

---

# P0-01 工程基线审计报告

- 日期/报告者：2026-12-31 / Implementation Agent（Grok Build）
- 基线与当前 commit / 工作树：参考基线 `712fa7167e759eb40fdf7cdf2fc3ec7142d18649`；当前 HEAD 相同；工作树干净，与 `origin/main` 一致
- 环境、运行平台、工具版本：macOS 27.3（Build 26C62），Apple M3 Pro / arm64；详见下文
- 用户授权范围：P0-01 只读调查与报告输出；不创建骨架、不安装依赖、不改规范/ADR、不提交、不推送、不发布
- 总体状态：**READY_FOR_REVIEW**（P0-01 调查完成，待 Planning Agent 审查。Class Phase 0 **未完成**）

本任务对应 Q-18 的环境核对，以及 ADR-031 / ADR-032 所要求的证据化验收。调查过程未改仓库。

---

## 1. 实际仓库与环境状态

### 仓库

| 项 | 实际结果 |
|---|---|
| 工作目录 / 仓库根 | `$HOME/Coding/Class` |
| 远程 | `https://github.com/ZhiH2333/Class.git`（公开仓库，默认分支 `main`） |
| 当前分支 | `main`，跟踪 `origin/main` |
| HEAD | `712fa7167e759eb40fdf7cdf2fc3ec7142d18649` |
| 最近提交 | `:memo: docs`，作者 ZhiH2333，2026-12-31 12:54:35 +0800 |
| 与参考基线差异 | `git diff 712fa71 HEAD` 为空 |
| 工作树 | `git status --porcelain` 为空；无未提交用户修改 |
| 已跟踪文件 | 66 个，全部为 Markdown 文档（`AGENTS.md`、`README.md`、`docs/**`） |
| 业务代码 / 工程配置 / 依赖 / 测试 / CI | 均不存在：无 `package.json`、锁文件、`src/`、测试、`.github/`、`.gitignore` |
| 忽略文件 | 仅本机全局忽略的 `.DS_Store`、`docs/.DS_Store`，未纳入版本库 |

仓库当前是文档种子基线，不含任何实施成果。这与 `DECISION_BASELINE.md`「所有实现均未验证」一致。

### 操作系统与硬件

| 项 | 实际结果 |
|---|---|
| OS | Darwin 27.3.0，macOS 27.3 |
| 机器 | Mac15,6，Apple M3 Pro，11 核，36 GiB 内存 |
| CPU 架构 | arm64（`hw.optional.arm64=1`） |
| Rosetta / x86_64 用户态 | `arch -x86_64 /usr/bin/true` 退出码 0，可运行 x86_64 二进制 |
| 磁盘 | 系统卷可用约 141 GiB |
| 当前用户 | `$USER`，工作区可写 |
| GUI 会话 | Aqua 登录会话存在；`WindowServer`、Dock 在运行；可列出前台 GUI 进程 |

### 工具链（均来自本机实际命令）

| 工具 | 结果 |
|---|---|
| Git | 2.54.0（Apple Git-157）；`/usr/bin/git` 与 `/opt/homebrew/bin/git` |
| Node.js | v24.11.0，universal（x86_64 + arm64），`/usr/local/bin/node` |
| npm / npx / corepack | 11.6.1 / 11.6.1 / 0.34.0 |
| pnpm | 10.33.0 |
| yarn / bun | 未找到 |
| Python | `/usr/bin/python3` 3.9.6；Homebrew Python 3.14.6 |
| Xcode / clang / make / cmake | Xcode 27.0（27A266a）；Apple clang 21.0.0；GNU Make 3.81；CMake 4.3.2 |
| SQLite CLI | `/usr/bin/sqlite3` 3.54.0；PATH 中另有 Android SDK 的 sqlite3 3.50.6 |
| Node 内置 sqlite | `process.versions.sqlite = 3.50.4`（这是 Node 自带版本，不是已选定的应用驱动） |
| tsc / vite / electron / node-gyp | 全局均未找到 |
| gh | 2.86.0；已登录 GitHub 账户 ZhiH2333（keyring）。Token 未写入本报告 |
| Docker CLI | 29.6.2；daemon **未运行** |
| Homebrew | 7.0.17 |
| rustc / cargo | 1.100.0 / 1.100.0（本任务未使用） |

npm registry 当前为 `https://registry.npmjs.org/`。存在 npm 警告：`Unknown env config "devdir"`。

### Electron 图形界面启动能力

- 本机具备 macOS GUI 会话，具备启动桌面窗口的宿主条件。
- 全局无 `electron` 可执行文件，无 `/Applications/Electron.app`。
- `npx --no-install electron --version` 退出码 1，提示缺少本地包；未安装任何依赖。
- **实际启动 Electron 窗口：NOT_RUN**（仓库无应用，且本任务禁止安装依赖）。

### 网络、依赖获取与执行权限

| 检查 | 结果 |
|---|---|
| `https://registry.npmjs.org/electron` | HTTP 200 |
| `https://github.com/ZhiH2333/Class` | HTTP 200 |
| GitHub API 仓库元数据 | HTTP 200，公开，未归档 |
| `https://github.com/electron/electron/releases` | HTTP 200 |
| GitHub Actions | 已启用；workflow 数 0；self-hosted runner 数 0；无历史 run |
| 本 Agent 默认沙箱 | 可读仓库；部分系统探测与外网访问需提升权限后才完成 |
| 依赖安装 | 未执行 |

国内访问 GitHub Releases 的稳定性（Q-15）本次只验证了当前开发机可达 GitHub，**未**验证教师侧网络。

---

## 2. 执行过的命令、退出码及必要输出

以下为关键命令。完整探测均在本机执行；未运行的检查单独标出。

| 命令 | 退出码 | 必要输出 |
|---|---|---|
| `pwd` / `git rev-parse --show-toplevel` | 0 | `$HOME/Coding/Class` |
| `git branch -vv` | 0 | `* main 712fa71 [origin/main] :memo: docs` |
| `git rev-parse HEAD` | 0 | `712fa7167e759eb40fdf7cdf2fc3ec7142d18649` |
| `git status --porcelain=v1 -uall` | 0 | 空 |
| `git status -sb` | 0 | `## main...origin/main` |
| `git ls-files \| wc -l` | 0 | 66 |
| `git cat-file -t 712fa7167e759eb40fdf7cdf2fc3ec7142d18649` | 0 | `commit` |
| `git diff --stat 712fa71 HEAD` | 0 | 空 |
| `git log --oneline -20` | 0 | 仅 `712fa71 :memo: docs` |
| `uname -a` / `sw_vers` / `uname -m` | 0 | Darwin 27.3.0，macOS 27.3，arm64 |
| `sysctl -n machdep.cpu.brand_string hw.ncpu hw.memsize` | 0 | Apple M3 Pro，11，38654705664 |
| `git --version` | 0 | 2.54.0 |
| `node --version` / `npm --version` / `pnpm --version` | 0 | v24.11.0 / 11.6.1 / 10.33.0 |
| `yarn --version` / `bun --version` | — | 命令不存在 |
| `python3 --version`（`/usr/bin`） | 0 | Python 3.9.6 |
| `/opt/homebrew/bin/python3 --version` | 0 | Python 3.14.6 |
| `xcodebuild -version` | 0 | Xcode 27.0 |
| `clang --version` | 0 | Apple clang 21.0.0 |
| `electron --version` | — | 未找到 |
| `npx --no-install electron --version` | 1 | 缺少本地 electron 包，已取消 |
| `sqlite3 --version`（PATH 首个） | 0 | 3.50.6（Android SDK） |
| `/usr/bin/sqlite3 --version` | 0 | 3.54.0 |
| `osascript` 列出前台 GUI 进程 | 0 | 含 Finder、Cursor 等，证明 GUI 可用 |
| `curl` 探测 npm / GitHub / Electron releases | 0 | HTTP 200 |
| `gh repo view` / Actions API | 0 | 公开仓库；Actions 启用；0 workflow；0 runner |
| `docker info` | 1 | daemon socket 不存在 |
| `prlctl --version` / `prlctl list -a` | 142 | 超时（alarm 8s/12s），Parallels CLI 无响应 |
| `find $HOME -maxdepth 5 -name '*.pvm'` | 0 | 无结果 |
| `security find-identity -v -p codesigning` | 0 | 1 个有效身份：Apple Development；Developer ID Application/Installer = 0 |
| 内部链接与 ADR/REQ/Q 脚本核查 | 0 | 32 ADR、17 REQ、18 Q、150 条内部链接、0 失效 |
| 结束时 `git status -sb` | 0 | 仍为 `main...origin/main`，HEAD 不变，工作树干净 |

未执行：`npm install`、创建原型、启动 Electron、Windows 构建、GitHub Actions workflow、签名/公证、产品功能测试。

---

## 3. 文档基线一致性核查

### 32 项 ADR

- `docs/adr/` 下正好 32 个 `ADR-001` … `ADR-032` 文件，外加索引。
- 决策索引、ADR 索引、32 份 ADR 正文的编号与选项字母一致。
- 每份 ADR 状态均为「已确认」，验证状态均为 `NOT_RUN`。
- 基线表与 ADR 索引存在措辞缩短（如 ADR-002、012、018、028、032），决策含义一致，不构成改写。
- 历史交接稿 `docs/history/Class-Technical-Handoff.md` 中 ADR-28 写作「B」，现行基线为「B（增强）」。历史目录声明不作为动态规范。

**结论：32 项 ADR 完整，且与决策索引一致。PASS。**

### 17 项 REQ

PRD 与 RTM 均含 REQ-001–REQ-017。每条在 PRD 有「建议最小可用验收」，在 RTM 有「验收证据计划」。RTM 状态全部为 `PLANNED`，证据列为 `—`。验收口径仍待 Phase 0 用户确认（PRD 已声明）。

**结论：17 项 REQ 具备可追踪验收描述。PASS。实现与测试证据：NOT_RUN。**

### 18 项待决问题

Q-01–Q-18 全部为 `OPEN`。Q-18 所需的路径、分支、HEAD、工具与本机平台已由本次审计给出证据，但预算、Windows 实机/VM 授权、后续实验是否允许安装候选依赖，仍待用户确认。按只读授权，未改 `OPEN_QUESTIONS.md`。

### 内部链接与过时状态

- 检查 150 条仓库内 Markdown 链接，失效 0。
- 外部 URL 链接：0。
- 过时状态描述见第 5 节。这些是种子文档尚未反映「仓库已建立、P0-01 已执行」，不是 ADR 决策冲突。

---

## 4. 验收证据

| 验收 ID | 命令/检查 | 环境 | 退出码/观察结果 | 状态 | 证据路径 |
|---|---|---|---|---|---|
| P0-01-AC01 | `pwd`、`git rev-parse`、`git status`、`git ls-files`、与基线 `git diff` | 本仓库 macOS | 路径、`main`、HEAD=`712fa71…`、工作树干净、66 个跟踪文件 | PASS | 本报告第 1–2 节 |
| P0-01-AC02 | 实际执行 OS/工具链/GUI/网络/权限探测 | 本机 | 版本与缺失项均来自命令输出 | PASS | 本报告第 1–2 节 |
| P0-01-AC03 | 逐份阅读 ADR、对照基线/索引/PRD/RTM/OPEN_QUESTIONS，并跑链接检查 | 仓库文档 | 32 ADR 一致；17 REQ 可追踪；18 Q 均为 OPEN；0 失效内部链接 | PASS | 本报告第 3 节 |
| P0-01-AC04 | 根据实测环境整理 P0-04–P0-08 前置条件与顺序 | 本机 + GitHub 只读 API | 已列出环境、依赖、权限、平台前提 | PASS | 本报告第 7 节 |
| P0-01-AC05 | 结束时复查 `git status` / HEAD | 本仓库 | 无源码、配置、依赖、提交或远程变更 | PASS | 结束时工作树干净，HEAD 仍为基线 |
| P0-01-AC06 | 将未验证项标为 NOT_RUN / BLOCKED | 本任务 | Electron 启动、Windows 实机、Actions 实跑、签名公证等均已标注 | PASS | 本报告第 6、8 节 |

### 任务内补充检查

| 检查 | 状态 | 说明 |
|---|---|---|
| 对照参考基线无新增业务代码/配置/依赖/测试/CI | PASS | 工作树与 `712fa71` 一致 |
| 32 ADR 文件齐全且选择项匹配 | PASS | 001–032 |
| 17 REQ 在 PRD 与 RTM 对齐 | PASS | 均为 PLANNED |
| 18 项待决问题状态登记 | PASS | 全部 OPEN |
| 内部链接 | PASS | 0 失效 |
| Electron 窗口实际启动 | NOT_RUN | 未安装 Electron，且本任务禁止安装 |
| Windows 实机或 VM 验证 | BLOCKED | 无已发现的 Windows VM；`prlctl` 超时；无 Windows 本机 |
| GitHub-hosted Windows/macOS runner 实跑 | NOT_RUN | 无 workflow，且本任务禁止改仓库/推送 |
| macOS 公证与分发签名 | NOT_RUN | 无 Developer ID Application 身份 |
| 安装候选依赖并做可行性实验 | N/A | 超出 P0-01 授权 |
| 更新 RTM / 阶段状态文档 | N/A | 本任务只读；INDEX/AGENTS 的“每次任务更新 RTM”留给审查后授权 |

---

## 5. 规范冲突、过时记录及风险

未发现需要立即停工的 ADR 决策冲突。发现以下过时记录与风险，均未擅自修改文档。

### 过时状态描述

| 位置 | 原文要点 | 当前事实 |
|---|---|---|
| `README.md` | Phase 0 尚未启动 | 用户已授权并执行 P0-01；Phase 0 仍未完成 |
| `docs/PHASE_0.md` | 状态 NOT_STARTED；用户仅要求准备材料 | 已进入经批准的只读审计 |
| `docs/ROADMAP.md` | Phase 0 = NOT_STARTED | 同上 |
| `docs/reports/PHASE_0_INITIAL_STATUS.md` | 仓库路径/分支 UNKNOWN；等待导入 | 仓库已在本机与 GitHub 建立 |
| `docs/RELEASE_POLICY.md` | 当前未有仓库 | 远程仓库已存在；仍无流水线与发布配置 |
| `docs/OPEN_QUESTIONS.md` Q-18 | OPEN | 环境事实已采集，关闭仍需用户确认预算与平台授权 |

建议：Planning Agent 审查通过后，另开文档任务更新状态与 Q-18 证据，不在本次只读任务中改写。

### 授权边界说明

`AGENTS.md`、`docs/INDEX.md`、bootstrap 要求任务结束更新 RTM。本次 Task Brief 明确只读。按「用户当前任务授权」执行，未改 RTM。RTM 仍全部 PLANNED，与“尚无实现证据”相符。

### 风险

1. **双平台门禁目前只有 macOS 开发机。** ADR-002 要求 Windows + macOS。Windows 验证路径未落实。
2. **Parallels Desktop 20.3.1 已安装，但 CLI 超时，且未发现 `.pvm`。** 不能把“已安装 Parallels”当成已有 Windows 验证能力。
3. **无 Developer ID 分发证书。** 后续 macOS 签名/公证（P0-08）可能受阻。现有身份仅为 Apple Development。
4. **仓库为公开 GitHub 仓库。** 当前只有文档；后续严禁提交学生数据、密钥、Token。
5. **无 `.gitignore`。** 一旦开始实验，需防止 `node_modules`、构建产物、本地数据库进入版本库。
6. **Docker daemon 未运行。** 若后续想用容器做隔离实验，需先确认是否允许以及是否必要。
7. **PATH 中 sqlite3 指向 Android SDK 3.50.6，系统库为 3.54.0。** 后续实验必须记录实际使用的二进制，避免版本混淆。
8. **npm `devdir` 警告。** 目前不影响版本查询；安装依赖前应确认是否影响本机 npm。
9. **候选依赖尚未锁定。** `npx --no-install` 解析到的 electron 版本只说明 registry 可访问，不构成选型。

---

## 6. Windows/macOS 验证能力矩阵

| 能力 | macOS（本机） | Windows | 说明 |
|---|---|---|---|
| 开发机实机 | PASS：macOS 27.3 arm64，GUI 可用 | BLOCKED：当前会话不是 Windows | 本机是 Mac |
| CPU 架构覆盖 | PASS：arm64；Rosetta 可跑 x86_64 用户态 | NOT_RUN | 未验证 Windows x64 / ARM64 |
| Node / Git / 编译工具 | PASS | NOT_RUN | 仅本机实测 |
| Electron GUI 启动 | NOT_RUN | NOT_RUN | 未安装 Electron |
| 本地 Windows VM | N/A | BLOCKED | Parallels 已装，CLI 超时，未发现 VM 磁盘 |
| Windows App（远程桌面客户端） | N/A | NOT_RUN | 已安装 `com.microsoft.rdc.macos` 11.3.8；是否可连到可用 Windows 环境未知 |
| GitHub Actions 已配置 | N/A | N/A | Actions 启用，但 0 workflow |
| GitHub-hosted runner 实跑 | NOT_RUN | NOT_RUN | 需另批授权后才能加 workflow 并运行 |
| Self-hosted runner | NOT_RUN | NOT_RUN | API 返回 0 |
| 安装包构建 | NOT_RUN | NOT_RUN | 无工程 |
| 代码签名 | 部分具备：有 Apple Development；无 Developer ID Application | NOT_RUN | 分发签名未就绪 |
| 公证 notarytool / stapler | 工具存在，流程 NOT_RUN | N/A | 未提交公证 |
| Docker 隔离 | BLOCKED | NOT_RUN | daemon 未运行 |

结论：当前可在 **macOS Apple Silicon 开发机** 上做后续本地实验准备；**不能**声称已具备 Windows 验证能力，也 **不能** 声称双平台已通过。

---

## 7. 后续实验建议与尚需用户确认的问题

以下顺序只针对可行性验证，不锁定任何候选依赖为正式选型。P0-02 / P0-03 的产品确认仍需用户参与；P0-06 尤其依赖规模与规则样例确认。

### 建议验证顺序

1. **先补齐平台前提（服务 P0-08，并约束 P0-04/P0-05 的“双平台”表述）**
   确认 Windows 验证方式：实体机、可用 Parallels/其他 VM，或授权后的 GitHub-hosted `windows` runner。在此之前，所有 Windows 项保持 NOT_RUN/BLOCKED。

2. **P0-04 Electron / React / TypeScript / IPC**
   前置：允许在隔离目录安装**候选**依赖；确认包管理器（本机已有 npm 与 pnpm）；允许下载 Electron；使用当前 macOS GUI 会话做窗口与 preload 实验。本机 Node、网络、Xcode CLT 已具备。不要把实验目录直接当成 Phase 1 骨架。

3. **P0-05 SQLite / 加密 / 迁移**
   前置：P0-04 的进程边界至少有最小结论，或明确批准纯 Node 数据实验；允许安装候选 SQLite 驱动/ORM；记录实际 sqlite 来源与版本；准备 macOS Keychain 实验授权。Windows 加密与密钥库必须另测。系统已有 sqlite CLI 与编译工具，但原生模块仍需实际编译验证。`node-gyp` 目前全局不存在。

4. **P0-06 规则与求解**
   前置：用户确认代表性规则样例、目标规模、预算/取消阈值（Q-07、Q-08）。可在无 UI 的隔离脚本中先跑合成数据。本机 Node 足够做算法实验。未确认规模前，不把性能数字写成门禁。

5. **P0-07 UI 基础选型**
   前置：P0-04 证明 Renderer 能跑；用户参与视觉/交互方向（Q-10）。Headless 组件只作为候选评估。需要真实窗口与人工查看，不能只靠截图脚本。

6. **P0-08 测试 / CI / 分发**
   前置：至少一个可构建的隔离原型；确认是否允许添加 GitHub Actions workflow；确认 Windows runner；确认 macOS 分发是否必须公证。当前无 Developer ID，公证/对外分发验证很可能 BLOCKED。GitHub Releases 可达性只在本开发机测过。

P0-04 与 P0-05 是后续工程的高风险前置；P0-06 可在产品规模确认后与 UI 实验部分并行，但仍用合成数据。P0-08 的双平台结论必须等 Windows 路径落实。

### 各实验共同前置

- 用户明确授权：隔离原型、候选依赖安装位置、是否允许本地提交。
- 继续禁止真实学生数据、推送、正式发布。
- 实验记录使用 `docs/templates/VALIDATION_RECORD.md`。
- 每个候选记录官方文档日期、版本、许可证；验证前不得写入 TECH_STACK 为已锁定。

### 尚需用户确认

1. P0-01 报告是否接受；是否授权把本报告落入 `docs/reports/` 并更新过时状态与 Q-18。
2. Phase 0 后续是否允许隔离原型与候选依赖安装；包管理器偏好（npm 或 pnpm）。
3. Windows 验证采用哪条路径：实体 Windows 设备、修复/提供 Parallels 或其他 VM、还是 GitHub-hosted runner。
4. 是否已有可用于 macOS 分发的 Developer ID；若无，P0-08 签名/公证是否标为阶段内阻塞。
5. GitHub 仓库保持公开是否符合预期。
6. Phase 0 时间/费用预算（Q-18 仍缺此项）。
7. P0-06 开始前需要确认的目标规模与规则样例（可放到 P0-02/P0-03，不必在本次一次性裁定全部 18 问）。

---

## 8. 阻塞、未验证项、限制及风险

| 项 | 状态 | 原因 |
|---|---|---|
| Electron 实际开窗 | NOT_RUN | 未安装，任务禁止安装 |
| Windows 构建/运行/安装 | BLOCKED | 无 Windows 实机，VM 清单不可用 |
| GitHub Actions 双平台 job | NOT_RUN | 无 workflow，未授权改仓库 |
| SQLite 驱动/加密/迁移 | NOT_RUN | 属 P0-05 |
| 求解与 UI 实验 | NOT_RUN | 属 P0-06 / P0-07 |
| 签名、公证、更新安装 | NOT_RUN | 属 P0-08；且无 Developer ID |
| 教师侧国内 GitHub 访问 | NOT_RUN | 只测了当前开发机 |
| Docker 实验 | BLOCKED | daemon 未运行 |
| Parallels VM 枚举 | BLOCKED | `prlctl` 超时 |

本报告中的 GitHub 登录状态仅说明账户已认证，未输出 Token。代码签名只报告身份类型与数量。

---

## 变更与实际成果

| 文件/模块 | 类型 | 需求 ID | 说明 |
|---|---|---|---|
| （无） | — | Q-18（调查） | 只读审计，仓库文件无变更 |

## 自审与修复

- 架构边界：未创建进程、IPC 或模块代码。N/A
- 业务行为：无产品功能。N/A
- 安全/数据：未使用真实学生数据；未输出 Token；公开仓库风险已记录
- UI/真实旅程：未启动应用。Electron GUI 实测为 NOT_RUN
- 失败根因及重跑证据：首次环境探测因 `ls package.json` 缺失退出码 1，已改为存在性检查后重跑。`prlctl` 两次超时，记 BLOCKED，未反复重试

## 依赖和规范变化

无新增依赖、配置、ADR 或规范修改。RTM 未更新（只读授权）。

## 工作树是否发生变化

**否。** 结束时：

- 分支仍为 `main`
- HEAD 仍为 `712fa7167e759eb40fdf7cdf2fc3ec7142d18649`
- `origin/main` 相同
- `git status --porcelain` 为空
- 无新提交、无推送

## 是否达到阶段门禁

对照 Phase 0 退出标准：仅完成 P0-01 工程基线审计。产品范围确认、候选依赖实验、双平台验证、风险收敛和用户批准均未完成。

**Class Phase 0 未完成。** 不进入 P0-02 或任何后续工作包。

人工批准：待 Planning Agent 审查与用户确认。