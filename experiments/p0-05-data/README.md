# P0-05 隔离实验：SQLite / 加密 / 迁移

本目录是 **Phase 0 隔离实验**，不是 Class 正式数据层，也不实现教师业务功能。`better-sqlite3-multiple-ciphers`、Kysely、Electron `safeStorage`、pnpm 均为候选选择，**尚未锁定为正式技术选型**。

合成 schema 只使用 `ws-alpha`、`ws-beta`、`marker-plain-probe` 等探测数据。禁止放入真实学生资料或真实密钥。

## 环境

- macOS（本任务必测）
- Windows 通过 GitHub Actions 复测；未跑通前不得标 PASS
- Node.js 22+（本机实测见阶段报告）
- 优先使用 pnpm（仍是实验候选）

## 安装

```bash
cd experiments/p0-05-data
pnpm install
```

`better-sqlite3-multiple-ciphers` 使用随包发布的 N-API prebuild。不要把它列入会触发 `node-gyp rebuild` 的强制构建依赖；Windows runner 当前无法用该源码重建路径找到可用的 Visual Studio。

若原生模块或 Electron 二进制因 pnpm 忽略 build script 而未就绪：

```bash
pnpm install --ignore-scripts
node node_modules/electron/install.js
```

`pnpm pack` 是 pnpm 内置的打 tarball 命令。打包桌面应用必须使用 `pnpm run pack`。

## 命令

| 目的 | 命令 |
|---|---|
| 类型检查 | `pnpm typecheck` |
| Node 集成测试 | `pnpm test` |
| 生产构建 | `pnpm build` |
| 开发模式自检 | `pnpm exec electron-vite dev -- --p0-05-self-test --p0-05-evidence-dir="$PWD/evidence" --p0-05-runtime-dir="$PWD/runtime/dev"` |
| 构建后自检 | `pnpm self-test -- --p0-05-evidence-dir="$PWD/evidence"` |
| 负向自检 | `pnpm self-test:negative` |
| 打包 macOS `.app` | `pnpm run pack` |
| 打包后自检与重启读钥 | `pnpm self-test:pack` |
| 打包 Windows dir | `pnpm pack:win` |

自检断言失败时返回非零退出码。`pnpm self-test:negative` 注入失败结果，用于证明失败路径确实失败。

## 主路径与对照

- 主路径：`better-sqlite3-multiple-ciphers` + Kysely + Electron `safeStorage`
- 加密备份：`VACUUM INTO`。候选驱动自带的 `.backup()` 在加密源/目标不兼容时失败，已记录为限制
- 升级入口：先做一致性备份并验证，再显式迁移；备份失败不得开始迁移；失败后阻止正常写入
- 可移植恢复：scrypt + AES-256-GCM 包装数据库密钥；目录复制不等于跨机验证
- 已有数据库缺失密封密钥时 fail-closed，不得生成替代密钥
- 对照：`node:sqlite` 无加密；`@journeyapps/sqlcipher` 6.0.0 官方声明不支持 Windows，本实验未安装

## 回滚

实验只存在于审查分支。丢弃 `review/p0-05` 不影响已验收的 `main` P0-04 基线。
