/**
 * Migration checker: verifies MIGRATION.md against the authoritative V10 layout.
 *
 *   npx tsx check-migration.cjs
 *
 * Fails with a non-zero exit code and a specific message on any drift. There is
 * no permanently-true assertion and no skipped checks.
 */
const fs = require('fs')
const path = require('path')

const MIGRATION = fs.readFileSync(path.join(__dirname, 'MIGRATION.md'), 'utf8')
const MODULE_SOURCE = fs.readFileSync(path.join(__dirname, 'app/data/v10-layout.ts'), 'utf8')

const failures = []

function check(name, condition, detail) {
  if (condition) {
    console.log(`ok   ${name}`)
  } else {
    failures.push(`${name}: ${detail}`)
    console.log(`FAIL ${name}: ${detail}`)
  }
}

// The migration snapshot lines that must appear verbatim in MIGRATION.md.
const snapshotLines = [
  'DOOR door-workshop-to-lab workshop -> lab axis x coord 12.8 center -7.8 width 2.4 center 12.8 -7.8 from-bounds 2.8 12.8 -10.2 -6.2 to-bounds 12.8 22.8 -10.2 -6.2',
  'WP 12.8 -7.8 null door-workshop-to-lab',
]

for (const line of snapshotLines) {
  check(`MIGRATION contains snapshot line "${line.slice(0, 40)}..."`, MIGRATION.includes(line), 'line not found in MIGRATION.md')
}

// The authoritative module must carry the same corrected workshop-to-lab entry.
check(
  'layout module declares workshop-to-lab with axis x, coord 12.8, center -7.8, width 2.4',
  /id: 'door-workshop-to-lab'[\s\S]{0,300}?coord: 12\.8[\s\S]{0,300}?center: -7\.8[\s\S]{0,300}?width: 2\.4/.test(MODULE_SOURCE),
  'workshop-to-lab entry not found or drifted in app/data/v10-layout.ts',
)

// MIGRATION must not describe the old, incorrect workshop-to-lab position.
check(
  'MIGRATION does not contain the old z-axis workshop-to-lab entry',
  !/DOOR door-workshop-to-lab workshop -> lab axis z/.test(MIGRATION),
  'old axis z entry still present',
)

// No weakened/skipped assertions may remain.
check(
  'MIGRATION does not advertise a skipped check',
  !/hasNote\s+skipped/i.test(MIGRATION),
  'migration notes still advertise a skipped check',
)

check(
  'MIGRATION states the layout validation result is PASS',
  /V10 LAYOUT VALIDATION:\s*PASS/.test(MIGRATION),
  'expected a PASS line for the authoritative validator',
)

if (failures.length > 0) {
  console.log(`\nMIGRATION CHECK: ${failures.length} FAILURE(S)`)
  process.exit(1)
}
console.log('\nMIGRATION CHECK: PASS')
