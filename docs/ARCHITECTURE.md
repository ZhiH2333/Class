# 系统架构

状态：已确认 ADR 03–10、21–25 的概念边界；以下路径、模块名称与接口形状为建议规范，Phase 0 验证后固化。

## 1. 架构目标

模块化单体而非微服务；Desktop-first（Windows/macOS）。React + TypeScript Renderer 与 Electron 特权进程分离；领域规则不依赖 Electron、React 或 UI 库。通过显式服务调用处理命令/查询，用领域事件表达已发生的事实；避免无边界的事件总线和隐式控制流。

```mermaid
flowchart TB
  UI["Renderer: React / UI / 编辑器"] --> P["Preload: 窄、类型化桥接"]
  P --> I["Main: IPC adapter / 输入权限验证"]
  I --> A["应用服务: 命令、查询、事务"]
  A --> D["领域: 组织、任务、安排、规则"]
  A --> R["持久化接口"]
  R --> S["SQLite / 迁移 / 备份"]
  A --> J["任务管理"]
  J --> W["Worker Threads: 求解与计算"]
  W --> J
  D -. "领域事实" .-> A
```

箭头表示概念调用，非实际源码依赖。计算结果返回 Main 验证后才应用；取消/过期结果不得覆盖已产生的更新。

## 2. 进程与职责

| 层 | 负责 | 不负责 |
|---|---|---|
| Renderer | 视图、交互、编辑临时状态、命令调用、渲染结果 | 文件系统、SQL、特权操作、复制业务规则 |
| Preload | 暴露白名单接口、DTO 转换 | 任意 IPC 发送器、完整 Node API |
| Main IPC adapter | 信任边界、参数/权限/工作空间上下文校验、结构化错误 | 直接散落业务规则 |
| Application | 用例、事务、领域协调、作业生命周期、版本确认 | UI 布局及平台 SDK 细节 |
| Domain | 实体、值对象、规则、不变量、领域事件 | Electron/React、数据库连接、文件系统 |
| Infrastructure | SQL、迁移、加密适配、备份、日志、更新 | 决定业务语义 |
| Worker | CPU 密集纯计算、结构化结果、预算/取消协作 | 写入正式数据库、访问学生个人资料之外的非必要信息 |

## 3. 建议目录（仅示意，尚未创建）

```text
src/
  main/
    ipc/
    application/
    infrastructure/
    workers/
  preload/
  renderer/
    app/
    features/
    design-system/
    commands/
  domain/
    organization/
    identity/
    grouping/
    responsibilities/
    tasks/
    arrangements/
    rules/
  shared/
    contracts/
    types/
tests/
```

可按已验证构建工具调整；共享层只放稳定传输契约和明确公用类型，不能成为无边界 utils 仓库。模块接口以明确导出为边界，禁止从另一模块私有内部路径导入。依赖方向由适当的 lint/检查工具强制，先在 Phase 0 验证工具。

## 4. IPC 契约

逻辑模型示例：输入含 requestId、已授权工作空间上下文与类型化 payload；输出成功 data 或结构化错误 code、message（适合用户）、details（已脱敏且仅必要）。实际 IPC channel、schema 库及命名尚待验证。静态 TypeScript 类型不构成运行时验证；IPC handler 必须验证 payload、调用上下文、工作空间访问和边界条件。错误与取消需要可识别状态，避免把异常栈直接显示给用户。

建议流程：Renderer command → preload allow-list → runtime input validation → application command/query → transaction/domain → structured result → UI。任何外部文件路径、导入与导出请求都在特权层验证并限制作用范围；不提供任意文件/SQL/shell 接口。

## 5. 状态管理与编辑

按状态性质分离：临时交互（悬停、选中、焦点）、编辑草稿及命令历史、查询/持久化快照、全局应用上下文。正式业务状态以应用/持久化层为事实来源；Renderer 可使用可失效缓存，不形成独立双事实源。网格、表格、看板只是同一安排数据的不同视图，不得各自维护独立业务副本。领域编辑命令具备校验、执行及撤销语义，历史有界；超出历史范围不可假装可恢复。保存与正式化语义见 DOMAIN_MODEL。

命令注册表负责命令 ID、参数、上下文、可用性、键盘入口和执行映射。UI 查询/操作共享命令，不同入口不得实现第二套不一致业务逻辑。

## 6. 数据与并发

每个写入用例指定事务边界；同一工作空间的版本更新使用明确版本检查或等价并发控制，避免编辑冲突。求解任务包含只读快照版本、任务 ID、配置与计算预算；结果应用时验证快照是否过期、业务不变量及用户确认。取消是可观察状态，不能以空结果冒充成功。日志关联 request/job ID，不暴露个人数据。

## 7. 演进与测试

仅在需求证明必要时增加抽象或高级渲染，保持模块边界而非为了目录形式引入大量层。修改架构、引入跨进程 IPC、第三方运行时、数据库驱动或并发机制需关联相应 ADR、测试和 Phase 0 证据。
