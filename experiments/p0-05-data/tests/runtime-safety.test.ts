import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { resetExperimentRuntimeDir } from '../src/data/runtime-safety'

const experimentRoot = process.cwd()

describe('experiment runtime cleanup', () => {
  it('resets only allowed experiment runtime directories', () => {
    const runtimeDir = join(experimentRoot, 'tmp-data', 'runtime-safety-ok')
    mkdirSync(runtimeDir, { recursive: true })
    writeFileSync(join(runtimeDir, 'probe.txt'), 'keep-scope')
    resetExperimentRuntimeDir(runtimeDir, experimentRoot)
    expect(existsSync(join(runtimeDir, 'probe.txt'))).toBe(false)
    expect(existsSync(runtimeDir)).toBe(true)
  })

  it('refuses to delete files outside experiment runtime directories', () => {
    const outside = join(experimentRoot, 'src', 'data', 'errors.ts')
    expect(() => resetExperimentRuntimeDir(outside, experimentRoot)).toThrow(/outside/)
    expect(existsSync(outside)).toBe(true)
    expect(() => resetExperimentRuntimeDir(join(experimentRoot, 'src'), experimentRoot)).toThrow(/outside/)
    expect(existsSync(join(experimentRoot, 'package.json'))).toBe(true)
  })
})
