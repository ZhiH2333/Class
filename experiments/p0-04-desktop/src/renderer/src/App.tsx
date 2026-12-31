import { useState } from 'react'
import type { ProbeResult } from '../../shared/contracts'

const TITLE = 'P0-04 隔离实验窗口'

async function invoke(command: string, payload?: unknown, claimedWorkspaceId = 'ws-demo'): Promise<ProbeResult> {
  return window.classProbe.invoke({
    requestId: `${command}-${Date.now()}`,
    claimedWorkspaceId,
    command,
    payload
  })
}

export function App() {
  const [counter, setCounter] = useState(0)
  const [log, setLog] = useState('尚未执行探测。')

  async function run(label: string, task: () => Promise<unknown>) {
    try {
      const result = await task()
      setLog(`${label}\n${JSON.stringify(result, null, 2)}`)
    } catch (error) {
      setLog(`${label}\n${String(error)}`)
    }
  }

  return (
    <main>
      <div className="banner">实验程序，不是正式产品。不含学生数据，不实现业务功能。</div>
      <h1>{TITLE}</h1>
      <p>用于验证 Electron 窗口、React / TypeScript、进程边界、安全 IPC、热更新、Worker 与打包。</p>

      <section>
        <h2>界面响应</h2>
        <button onClick={() => setCounter((value) => value + 1)}>计数 {counter}</button>
        <p>Worker 运行期间仍应能点击此按钮。</p>
      </section>

      <section>
        <h2>安全 IPC</h2>
        <button onClick={() => run('合法 ping', () => invoke('ping', { nonce: 'ui-1' }))}>合法 ping</button>
        <button onClick={() => run('非法参数', () => invoke('ping', { nonce: 1 }))}>非法参数</button>
        <button onClick={() => run('伪造工作空间', () => invoke('ping', { nonce: 'ui-2' }, 'ws-forged'))}>
          伪造工作空间
        </button>
        <button onClick={() => run('未知命令', () => invoke('fs.read', {}))}>未知命令</button>
        <button
          onClick={() =>
            run('Renderer 特权探测', async () => ({
              hasRequire: typeof (globalThis as { require?: unknown }).require !== 'undefined',
              hasNodeProcess: typeof (globalThis as { process?: { versions?: { node?: string } } }).process?.versions
                ?.node !== 'undefined',
              probeKeys: Object.keys(window.classProbe)
            }))
          }
        >
          探测 Renderer 权限
        </button>
      </section>

      <section>
        <h2>Worker</h2>
        <button
          onClick={() =>
            run('启动慢任务', () => invoke('job.start', { jobId: 'job-slow', iterations: 2_400_000 }))
          }
        >
          启动慢任务
        </button>
        <button onClick={() => run('取消慢任务', () => invoke('job.cancel', { jobId: 'job-slow' }))}>取消</button>
        <button
          onClick={() =>
            run('启动更快的新任务以制造过期结果', () =>
              invoke('job.start', { jobId: 'job-fresh', iterations: 80_000 })
            )
          }
        >
          启动新任务
        </button>
        <button onClick={() => run('查看任务快照', () => invoke('job.snapshot'))}>任务快照</button>
        <button onClick={() => run('运行时快照', () => invoke('runtime.snapshot'))}>运行时快照</button>
      </section>

      <section>
        <h2>最近结果</h2>
        <pre>{log}</pre>
      </section>
    </main>
  )
}
