#!/usr/bin/env node
/**
 * Remove disposable generated audit artifacts from scripts/.audit/.
 * Reusable audit evidence is retained in scripts/.audit-evidence/ before
 * the generated artifacts are removed from the working tree.
 *
 * Intended run:
 *   node scripts/clean-audit-artifacts.cjs
 *
 * This script is itself reusable for future audit cleanups.
 */
const fs = require('fs');
const path = require('path');

const AUDIT_DIR = path.join(__dirname, '..', 'scripts', '.audit');
const EVIDENCE_DIR = path.join(__dirname, '..', 'scripts', '.audit-evidence');

if (!fs.existsSync(AUDIT_DIR)) {
  console.log('No scripts/.audit/ directory found; nothing to clean.');
  process.exit(0);
}

if (!fs.existsSync(EVIDENCE_DIR)) {
  fs.mkdirSync(EVIDENCE_DIR, { recursive: true });
}

const generatedNames = new Set([
  'manifest.txt',
  'console-errors.txt',
  'audit-error.txt',
  'initial-1500.png',
  'initial-390.png',
  'mobile-bottom-390.png',
  'reducedmotion-1500.png',
  'scrolled-30-1500.png',
  'scrolled-70-1500.png',
  'scrolled-bottom-1500.png',
  'scrolled-top-1500.png',
]);

let removed = 0;
let kept = 0;
let movedToEvidence = 0;

for (const name of fs.readdirSync(AUDIT_DIR)) {
  const filePath = path.join(AUDIT_DIR, name);
  if (!fs.statSync(filePath).isFile()) {
    continue;
  }
  if (generatedNames.has(name)) {
    const destPath = path.join(EVIDENCE_DIR, name);
    if (!fs.existsSync(destPath)) {
      fs.copyFileSync(filePath, destPath);
      movedToEvidence++;
    }
    fs.rmSync(filePath, { force: true });
    removed++;
  } else {
    kept++;
  }
}

console.log(`Removed ${removed} disposable artifact(s) from scripts/.audit/`);
console.log(`Moved ${movedToEvidence} artifact(s) to reusable evidence in scripts/.audit-evidence/`);
console.log(`Kept ${kept} other file(s) in scripts/.audit/ (if any)`);
