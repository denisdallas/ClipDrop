import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'

const host = '127.0.0.1'
const port = process.env.CLIPDROP_TEST_PORT || '4317'
const origin = `http://${host}:${port}`
const server = spawn(
  process.execPath,
  ['node_modules/next/dist/bin/next', 'start', '--hostname', host, '--port', port],
  {
    env: { ...process.env, RAPIDAPI_KEY: '' },
    stdio: 'ignore',
  },
)

const wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds))

try {
  let ready = false
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (server.exitCode !== null) throw new Error(`Next.js exited early with code ${server.exitCode}`)
    try {
      const response = await fetch(origin)
      if (response.status === 200) {
        ready = true
        break
      }
    } catch {
      // The server is still starting.
    }
    await wait(500)
  }

  assert.equal(ready, true, 'the built ClipDrop home page should respond')

  const response = await fetch(`${origin}/api/download`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url: 'https://youtube.com/watch?v=clipdrop-check' }),
  })
  const payload = await response.json()

  assert.equal(response.status, 503, 'a missing provider key must not return a successful media result')
  assert.equal(payload.ok, false)
  assert.equal(payload.error?.code, 'provider_not_configured')
  assert.equal('data' in payload, false)

  const unsupported = await fetch(`${origin}/api/download`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url: 'https://example.invalid/video' }),
  })
  const unsupportedPayload = await unsupported.json()
  assert.equal(unsupported.status, 400)
  assert.equal(unsupportedPayload.error?.code, 'unsupported')

  console.log('API smoke test passed: provider configuration and unsupported links return truthful errors.')
} finally {
  server.kill('SIGTERM')
  await Promise.race([new Promise((resolve) => server.once('exit', resolve)), wait(2500)])
}
