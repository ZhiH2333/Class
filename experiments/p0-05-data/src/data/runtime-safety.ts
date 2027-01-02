import { mkdirSync, rmSync } from 'node:fs'
import { isAbsolute, relative, resolve, sep } from 'node:path'

const ALLOWED_ROOTS = new Set(['runtime', 'runtime-ci', 'tmp-data'])

export function assertSafeExperimentRuntimeDir(runtimeDir: string, experimentRoot: string): string {
  const resolvedRoot = resolve(experimentRoot)
  const resolvedRuntime = resolve(runtimeDir)
  if (!isAbsolute(resolvedRuntime)) {
    throw new Error('runtime directory must resolve to an absolute path')
  }

  const relativePath = relative(resolvedRoot, resolvedRuntime)
  if (!relativePath || relativePath.startsWith('..') || relativePath.includes(`..${sep}`)) {
    throw new Error('refusing to clean a path outside the P0-05 experiment directory')
  }

  const top = relativePath.split(sep)[0]
  if (!ALLOWED_ROOTS.has(top)) {
    throw new Error('refusing to clean a path outside experiment runtime directories')
  }
  return resolvedRuntime
}

export function resetExperimentRuntimeDir(runtimeDir: string, experimentRoot: string): string {
  const safeDir = assertSafeExperimentRuntimeDir(runtimeDir, experimentRoot)
  rmSync(safeDir, { recursive: true, force: true })
  mkdirSync(safeDir, { recursive: true })
  return safeDir
}
