import { DataLayerError } from './errors'

export function sqlStringLiteral(value: string): string {
  if (value.includes('\0')) {
    throw new DataLayerError('INVALID_PATH', 'path contains a NUL byte')
  }
  return `'${value.replaceAll("'", "''")}'`
}
