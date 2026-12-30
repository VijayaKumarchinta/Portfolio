// Negative checks for the V10 wall geometry check.
//
// The checker reads the authoritative layout from ../data/v10-layout.ts. A
// doorway that is really wrong must make the checker fail. This harness:
//   - runs the pristine layout and expects PASS
//   - runs seven mutated layouts and expects FAIL
//
// It distinguishes "checker rejected the defect" (correct) from "the child
// process could not run" (harness failure, never counted as detection).
//
// Run: npx tsx app/utils/v10-wall-geometry-negative.cjs
const { execFileSync } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const ROOT = path.resolve(__dirname, '..')
const LAYOUT = path.join(ROOT, 'data', 'v10-layout.ts')
const CHECK = path.join(__dirname, 'v10-wall-geometry-check.ts')

const norm = (text) => text.replace(/\r\n/g, '\n')
const denorm = (text) => text.replace(/\n/g, '\r\n')

// Run one checker against one layout file in an isolated temp folder that
// mirrors the real layout. The checker sits in app/utils and imports
// ../data/v10-layout, so the temp copy lives one level above a 'data' folder.
function runChecker(layoutSource, label) {
  const tmp = path.join(ROOT, '.wall-neg-tmp')
  const utilsDir = path.join(tmp, 'utils')
  const dataDir = path.join(tmp, 'data')
  fs.rmSync(tmp, { recursive: true, force: true })
  fs.mkdirSync(utilsDir, { recursive: true })
  fs.mkdirSync(dataDir, { recursive: true })
  fs.copyFileSync(CHECK, path.join(utilsDir, 'check.ts'))
  fs.writeFileSync(path.join(dataDir, 'v10-layout.ts'), layoutSource)

  // Paths contain no spaces, so no quoting is needed. Nested quotes broke the
  // cmd.exe parse earlier and produced a bogus "app/<path>" error.
  const cmd = `npx tsx ${path.join(utilsDir, 'check.ts')}`
  let result
  try {
    const stdout = execFileSync('cmd.exe', ['/d', '/s', '/c', cmd], {
      encoding: 'utf8',
      cwd: ROOT,
      stdio: ['ignore', 'pipe', 'pipe'],
      timeout: 120000,
    })
    result = { ok: true, code: 0, stdout: String(stdout ?? ''), stderr: '', launchError: null }
  } catch (err) {
    result = {
      ok: false,
      code: typeof err.status === 'number' ? err.status : null,
      stdout: String(err.stdout ?? ''),
      stderr: String(err.stderr ?? ''),
      launchError: err.code ?? null,
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
  return { label, ...result }
}

// Replace the doorway block whose id matches, using whole-line scanning so the
// mutation targets exactly one definition and fails loudly if that is not true.
function mutateDoorway(id, transform) {
  const lines = norm(fs.readFileSync(LAYOUT, 'utf8')).split('\n')
  const start = lines.findIndex((l) => l.includes(`id: '${id}'`))
  if (start === -1) throw new Error(`mutateDoorway: no block found for ${id}`)

  let end = -1
  for (let i = start + 1; i < lines.length; i++) {
    if (lines[i] === '  },') {
      end = i
      break
    }
  }
  if (end === -1) throw new Error(`mutateDoorway: no closing found for ${id}`)

  const block = lines.slice(start, end + 1)
  const next = transform(block, id)
  if (next === undefined) throw new Error(`mutateDoorway: transform returned undefined for ${id}`)
  lines.splice(start, block.length, ...next)
  return denorm(lines.join('\n'))
}

// Set one numeric or string field inside a doorway block. Fails if the field is
// missing or appears more than once, so a silent no-op can never pass.
function setField(block, field, value) {
  const out = []
  let hit = 0
  const quoted = typeof value === 'string'
  const rendered = quoted ? `'${value}'` : String(value)
  for (const line of block) {
    if (new RegExp(`^\\s*${field}:`).test(line)) {
      out.push(line.replace(/:\s*[^,]+,/, `: ${rendered},`))
      hit += 1
    } else {
      out.push(line)
    }
  }
  if (hit !== 1) throw new Error(`setField: expected 1 ${field} in block, found ${hit}`)
  return out
}

const pristineLayout = fs.readFileSync(LAYOUT, 'utf8')

const cases = [
  {
    label: 'off-plane',
    description: 'studio->experience doorway moved from x=2.8 to x=3.2',
    source: mutateDoorway('door-studio-to-experience', (block) => setField(block, 'coord', 3.2)),
  },
  {
    label: 'too-wide',
    description: 'entrance doorway width changed from 2.4 to 24.0',
    source: mutateDoorway('door-entrance-to-studio', (block) => setField(block, 'width', 24.0)),
  },
  {
    label: 'removed',
    description: 'entrance doorway definition deleted',
    source: mutateDoorway('door-entrance-to-studio', () => []),
  },
  {
    label: 'wrong-axis',
    description: 'studio->experience doorway axis changed x -> z (no longer on its wall)',
    source: mutateDoorway('door-studio-to-experience', (block) => setField(block, 'axis', 'z')),
  },
  {
    label: 'negative-width',
    description: 'entrance doorway width set to -2.4',
    source: mutateDoorway('door-entrance-to-studio', (block) => setField(block, 'width', -2.4)),
  },
  {
    label: 'outside-span',
    description: 'entrance doorway centre shifted to 12.0, outside the shared span',
    source: mutateDoorway('door-entrance-to-studio', (block) => setField(block, 'center', 12.0)),
  },
]

let failures = 0

function reportCase(res, expectReject) {
  const ranCleanly = res.launchError == null && res.code !== null
  if (!ranCleanly) {
    failures += 1
    console.error(`EXECUTION FAILURE (${res.label}): child process could not run (code=${res.code}, launchError=${res.launchError})`)
    console.error(`  stdout: ${res.stdout.slice(0, 500)}`)
    console.error(`  stderr: ${res.stderr.slice(0, 500)}`)
    return
  }

  if (expectReject) {
    if (res.ok === false) {
      console.log(`ok   ${res.label} -> checker fails as expected (${res.code})`)
      for (const line of res.stdout.split('\n').filter((l) => l.includes('FAIL'))) console.log(`     ${line.trim()}`)
    } else {
      failures += 1
      console.error(`FAIL ${res.label}: checker reported PASS for a known-bad layout — not detecting a real defect`)
      console.error(`  stdout: ${res.stdout.slice(0, 500)}`)
    }
  } else if (res.ok) {
    console.log(`ok   ${res.label} -> checker passes`)
  } else {
    failures += 1
    console.error(`FAIL ${res.label}: pristine checker rejected valid layout (${res.code})`)
    console.error(`  stdout: ${res.stdout.slice(0, 500)}`)
    console.error(`  stderr: ${res.stderr.slice(0, 500)}`)
  }
}

reportCase(runChecker(pristineLayout, 'pristine'), false)
for (const c of cases) reportCase(runChecker(c.source, c.label), true)

console.log(failures === 0 ? '\nNEGATIVE CHECKS: PASS' : `\nNEGATIVE CHECKS: ${failures} FAILURE(S)`)
process.exit(failures === 0 ? 0 : 1)
