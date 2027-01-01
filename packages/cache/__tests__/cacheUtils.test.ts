import {promises as fs} from 'fs'
import * as path from 'path'
import * as cacheUtils from '../src/internal/cacheUtils'

beforeEach(() => {
  jest.resetModules()
})

test('getArchiveFileSizeInBytes returns file size', () => {
  const filePath = path.join(__dirname, '__fixtures__', 'helloWorld.txt')

  const size = cacheUtils.getArchiveFileSizeInBytes(filePath)

  expect(size).toBe(11)
})

test('unlinkFile unlinks file', async () => {
  const testDirectory = await fs.mkdtemp('unlinkFileTest')
  const testFile = path.join(testDirectory, 'test.txt')
  await fs.writeFile(testFile, 'hello world')

  await expect(fs.stat(testFile)).resolves.not.toThrow()

  await cacheUtils.unlinkFile(testFile)

  // This should throw as testFile should not exist
  await expect(fs.stat(testFile)).rejects.toThrow()

  await fs.rmdir(testDirectory)
})

test('assertDefined throws if undefined', () => {
  expect(() => cacheUtils.assertDefined('test', undefined)).toThrowError()
})

test('assertDefined returns value', () => {
  expect(cacheUtils.assertDefined('test', 5)).toBe(5)
})

test('resolvePaths works on github workspace directory', async () => {
  const workspace = process.env['GITHUB_WORKSPACE'] ?? '.'
  const paths = await cacheUtils.resolvePaths([workspace])
  expect(paths.length).toBeGreaterThan(0)
})

test('getCompressionMethod falls back to gzip without zstd binaries', async () => {
  const originalPath = process.env['PATH']
  process.env['PATH'] = __dirname
  try {
    await expect(cacheUtils.getCompressionMethod()).resolves.toBe('gzip')
  } finally {
    process.env['PATH'] = originalPath
  }
})

test('getCompressionMethod uses zstd when its binaries are on PATH', async () => {
  const originalPath = process.env['PATH']
  const tools =
    process.platform === 'win32' ? ['zstd.cmd'] : ['zstdmt', 'unzstd']
  const dir = await fs.mkdtemp('zstdToolsTest')
  try {
    for (const tool of tools) {
      await fs.writeFile(path.join(dir, tool), '', {mode: 0o755})
    }
    process.env['PATH'] = dir
    await expect(cacheUtils.getCompressionMethod()).resolves.toBe(
      'zstd-without-long'
    )
  } finally {
    process.env['PATH'] = originalPath
    await fs.rm(dir, {recursive: true, force: true})
  }
})
