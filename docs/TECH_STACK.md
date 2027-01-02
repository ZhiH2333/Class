# 技术栈与候选依赖

状态：方向已确认。P0-04 已在隔离目录对 Electron / React / TypeScript / IPC / Worker / 构建打包做候选实验，并于 2027-01-01 获人工验收，详见 [P0-04-ACCEPTANCE.md](reports/P0-04-ACCEPTANCE.md)。这些版本与工具仍是已验证候选，**尚未锁定**。此表不得当作锁定清单。

| 范围 | 已确认方向 | 待验证项目 |
|---|---|---|
| 应用 | Electron，Windows/macOS 桌面 | 版本、Electron/Node 支持周期、原生依赖打包、CPU 架构 |
| UI | React + TypeScript；Headless UI + 自有系统 | 构建工具、headless 组件候选、快捷键/可访问性 |
| 组织 | 模块化单体、领域分层 | 目录结构、边界约束工具、循环依赖检查 |
| IPC | 类型安全统一契约 | schema 运行时校验、序列化、权限验证、preload 类型与实现一致性 |
| 并发 | Worker Threads + 轻量任务管理 | 打包后 worker 路径、取消、预算、错误传播、资源上限 |
| DB | SQLite | 原生驱动、加密支持、二进制兼容、事务/备份 |
| DB 查询 | 类型安全 SQL 构建器/轻量 ORM | Drizzle/Kysely 候选或满足同等约束方案，迁移控制、加密驱动兼容 |
| 规则 | 类型化声明式规则，渐进式混合求解 | 目标规模、算法组合、无解诊断、可复现性、工作量模型 |
| 编辑 | DOM 优先、必要时高级渲染 | 性能阈值、编辑命令历史和键盘可达性 |
| 测试 | 风险驱动测试 | 单元/属性/集成/IPC/E2E/截图验证工具 |
| CI/CD | 自动 CI、人工发布；GitHub Releases | GitHub Actions 候选、runner、签名、公证、更新元数据、镜像/失败回退 |
| 安全 | 数据库加密、系统密钥保护 | 驱动、OS 密钥库、恢复与迁移策略、无密钥时 fail-closed |
| 诊断 | 本地结构化日志和脱敏报告 | 日志库轮转、崩溃数据隐私、导出预览 |
| 可选 AI/MCP | 可选、BYOK、本地隐私优先、无配置时核心可用 | 具体实现、何时接入、服务权限和外传控制 |

## 选型记录规则

对每个候选：官方文档链接和查阅日期、版本与许可证、用例及约束、合成数据最小实验、Windows/macOS 实际验证状态、替代方案、维护负担、具体风险、是否推荐。通过验证才锁定版本；锁文件必须与已批准构建方案相符。未经验证的依赖禁止标成通过；无法获得实际平台的检查标 NOT_RUN/BLOCKED，而非假定兼容。

Phase 0 不需要一次性安装所有候选，也不允许将临时实验代码直接当作生产骨架。依赖升级需回归测试以及迁移/构建兼容检查。

## P0-04 候选实验记录（已验证，未锁定）

查阅日期：2026-12-31。实验目录：`experiments/p0-04-desktop/`。

| 候选 | 实验版本 | 许可证 | macOS | Windows | 说明 |
|---|---|---|---|---|---|
| Electron | 45.8.3 | MIT | 开发/构建/`.app` 运行 PASS | Actions 打包 exe 运行 PASS | 未签名、未公证 |
| React | 19.3.1 | MIT | 窗口渲染 PASS | 打包窗口渲染 PASS | 仅实验界面 |
| TypeScript | 5.9.3 | Apache-2.0 | typecheck PASS | CI typecheck PASS | 类型检查不替代运行时校验 |
| electron-vite | 6.0.0 | MIT | 开发 HMR 与生产构建 PASS | CI 构建 PASS | 候选构建工具 |
| electron-builder | 26.18.0 | MIT | dir `.app` PASS | dir unpacked PASS | 候选打包工具 |
| Zod | 4.6.7 | MIT | IPC 运行时校验 PASS | 打包自检 PASS | 候选 schema 库 |
| Vitest | 5.1.2 | MIT | 9 测试 PASS | CI 9 测试 PASS | 候选测试库 |
| pnpm | 10.33.0 | — | 本实验优先使用 | CI 使用 | 不是 Q-18 最终决定 |

## P0-05 候选实验记录（已验证，未锁定）

查阅日期：2027-01-02。实验目录：`experiments/p0-05-data/`。详见 [P0-05-VALIDATION.md](reports/P0-05-VALIDATION.md)。这些版本仍是候选，**尚未锁定**。

| 候选 | 实验版本 | 许可证 | macOS | Windows | 说明 |
|---|---|---|---|---|---|
| better-sqlite3-multiple-ciphers | 13.2.0 | MIT | Node / Electron / `.app` PASS | Actions Node / 打包 exe PASS | 主路径候选；使用 N-API prebuild |
| Kysely | 0.29.10 | MIT | 加密连接查询与事务 PASS | CI Node 测试 PASS | 候选 SQL builder |
| Electron safeStorage | 随 Electron 45.8.3 | MIT | Keychain 封装与重启读钥 PASS | DPAPI 封装与重启读钥 PASS | 候选封装，不是已批准方案 |
| node:sqlite | Node 内置 | Node.js | 明文对照 PASS | CI 明文对照 PASS | 无加密，不能满足加密方向 |
| SQLite `VACUUM INTO` | SQLite 备份路径 | — | WAL 未 checkpoint 备份恢复 PASS | CI Node 测试 PASS | `.backup()` 在该加密库上失败 |
| pnpm | 10.33.0 | — | 本实验优先使用 | CI 使用 | 不是 Q-18 最终决定 |
