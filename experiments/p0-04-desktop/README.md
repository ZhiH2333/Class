# P0-04 隔离实验：Electron / React / TypeScript / IPC

本目录是 **Phase 0 隔离实验**，不是 Class 正式应用骨架，也不实现任何教师业务功能。实验中的 Electron、React、electron-vite、electron-builder、Zod、Vitest、pnpm 均为候选选择，**尚未锁定为正式技术选型**。

## 环境

- macOS（本任务必测）
- Node.js 20.19+（本机实测见阶段报告）
- 优先使用 pnpm

## 安装

```bash
cd experiments/p0-04-desktop
pnpm install
pnpm exec electron --version
```

若 `pnpm install` 后 Electron 二进制尚未下载（pnpm 可能忽略依赖 build script），再执行：

```bash
node node_modules/electron/install.js
pnpm exec electron --version
```

如 pnpm 在当前环境阻塞，可改用 `npm install`，并在报告中记录。这仍不是正式包管理器锁定。

## 统一命令

在 `experiments/p0-04-desktop` 下执行：

| 目的 | 命令 |
|---|---|
| 开发运行（含 Renderer 热更新） | `pnpm dev` |
| 类型检查 | `pnpm typecheck` |
| 自动化测试 | `pnpm test` |
| 生产构建 | `pnpm build` |
| 预览生产构建 | `pnpm preview` |
| 打包 macOS `.app`（不签名、不公证） | `pnpm run pack` |
| 开发模式自检 | `pnpm exec electron-vite dev -- --p0-04-self-test` |
| 构建后自检 | `pnpm self-test` |
| 打包后自检 | `pnpm self-test:pack` |
| 自检失败负向验证 | `pnpm self-test:negative` |
| Renderer 热更新检查 | `pnpm hmr-check` |

自检命令在断言失败时以非零退出码结束，并保留 JSON / PNG 诊断证据。`pnpm self-test:negative` 会故意注入错误结果，用于证明失败路径确实失败。

Product Owner 可自行 `pnpm dev` 打开实验窗口，使用界面按钮调试合法 IPC、非法参数、伪造工作空间、未知命令、Worker 启动/取消/过期结果。

## 调试建议

1. `pnpm dev` 后打开真实桌面窗口，不要用浏览器代替。
2. 开发者工具：在实验窗口中使用 Electron 默认快捷键（macOS 为 `Alt+Command+I`）。
3. Main 进程日志输出在启动该命令的终端。
4. 修改 `src/renderer/src/App.tsx` 中的标题，观察窗口是否无需整应用重启即可更新。
5. 打包后启动：

```bash
open release/mac-arm64/ClassP04Experiment.app
```

或运行 `pnpm self-test:pack`。

## 安全边界

- Renderer 无 Node integration，启用 context isolation 与 sandbox。
- Preload 只暴露 `window.classProbe.invoke`。
- Main 独立校验参数、调用窗口和自持有的可信工作空间 `ws-demo`。
- Renderer 传入的 `claimedWorkspaceId` 只是声明，不能当作授权证明。

## 回滚

删除本目录或丢弃 `review/p0-04` 审查分支即可。不要把本实验合并进 `main`，除非后续人工验收批准。`main` 应保持 P0-03 已验收文档基线。
