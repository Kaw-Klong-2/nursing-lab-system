#!/usr/bin/env node
/**
 * Build-time Platform Integrity Verification Gate
 * Aborts production builds if ownership metadata, LICENSE, or runtime guards are altered or removed.
 */
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const EXPECTED = {
  ownerDigest: '557cced2bf2f820f',
  creditDigest: 'a145dd1bd735b286',
  fullDigest: 'afea7ace8cd780eb',
  noticeDigest: 'a055ec41e6588e5b',
  licenseSha256: '53bf17dd416a71e6c66ba191e291204b71c21daec275d21cb728e7bccc2808e3',
};

function computeDigest(input, domain) {
  const str = `${domain}\u001f${input}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b1;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 ^= c + ((i * 31) & 0xff);
    h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
    h2 = ((h2 << 13) | (h2 >>> 19)) >>> 0;
  }
  h1 ^= h2 >>> 7;
  h1 = Math.imul(h1, 0x27d4eb2d) >>> 0;
  h2 ^= h1 >>> 11;
  h2 = Math.imul(h2, 0x165667b1) >>> 0;
  return h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0');
}

function fail(code) {
  console.error(`\n[ERR] Build integrity verification failed (${code}). Build aborted.\n`);
  process.exit(1);
}

function readProjectFile(relPath, code) {
  const absPath = path.join(ROOT_DIR, relPath);
  if (!fs.existsSync(absPath)) {
    fail(code);
  }
  return fs.readFileSync(absPath, 'utf8');
}

function extractSingleQuotedField(content, fieldName) {
  const regex = new RegExp(`${fieldName}\\s*:\\s*(?:\\r?\\n\\s*)?'([^']*)'`);
  const match = content.match(regex);
  return match ? match[1] : null;
}

// 1. Verify LICENSE file SHA-256 (line-ending normalized)
const licenseRaw = readProjectFile('LICENSE', 'BLD-INT-01');
const licenseNorm = licenseRaw.replace(/\r\n/g, '\n').trim();
const licenseHash = crypto.createHash('sha256').update(licenseNorm, 'utf8').digest('hex');
if (licenseHash !== EXPECTED.licenseSha256) {
  fail('BLD-INT-01');
}

// 2. Verify package.json author & license fields
const pkg = JSON.parse(readProjectFile('package.json', 'BLD-INT-02'));
if (pkg.license !== 'UNLICENSED') {
  fail('BLD-INT-02');
}
const authorStr = typeof pkg.author === 'string' ? pkg.author.trim() : pkg.author?.name?.trim() || '';
if (computeDigest(authorStr, 'own') !== EXPECTED.ownerDigest) {
  fail('BLD-INT-02');
}

// 3. Verify src/lib/system-info.ts digest values
const sysInfo = readProjectFile('src/lib/system-info.ts', 'BLD-INT-03');
const ownerVal = extractSingleQuotedField(sysInfo, 'copyrightOwner');
const pseudoVal = extractSingleQuotedField(sysInfo, 'developerPseudonym');
const creditVal = extractSingleQuotedField(sysInfo, 'developerCredit');
const fullVal = extractSingleQuotedField(sysInfo, 'fullCreditText');
const noticeVal = extractSingleQuotedField(sysInfo, 'licenseNoticeTh');

if (
  !ownerVal ||
  !pseudoVal ||
  !creditVal ||
  !fullVal ||
  !noticeVal ||
  computeDigest(ownerVal, 'own') !== EXPECTED.ownerDigest ||
  computeDigest(pseudoVal, 'own') !== EXPECTED.ownerDigest ||
  computeDigest(creditVal, 'crd') !== EXPECTED.creditDigest ||
  computeDigest(fullVal, 'ful') !== EXPECTED.fullDigest ||
  computeDigest(noticeVal, 'nth') !== EXPECTED.noticeDigest
) {
  fail('BLD-INT-03');
}

// 4. Verify runtime guards & UI bindings remain wired
const wiringChecks = [
  {
    file: 'src/lib/platform-integrity.ts',
    tokens: [EXPECTED.ownerDigest, EXPECTED.creditDigest, EXPECTED.fullDigest, EXPECTED.noticeDigest],
    code: 'BLD-INT-04',
  },
  {
    file: 'src/middleware.ts',
    tokens: ['verifyPlatformIntegrity', 'PLATFORM_SIGNATURE_HEADER'],
    code: 'BLD-INT-05',
  },
  {
    file: 'src/lib/session.ts',
    tokens: ['verifyPlatformIntegrity'],
    code: 'BLD-INT-06',
  },
  {
    file: 'src/components/layout/AppLayout.tsx',
    tokens: ['PlatformCopyrightFooter', 'PlatformIntegrityGuard'],
    code: 'BLD-INT-07',
  },
  {
    file: 'src/components/layout/PlatformCopyrightFooter.tsx',
    tokens: ['data-platform-footer="1"', 'data-platform-owner="1"', 'SYSTEM_INFO.copyrightOwner'],
    code: 'BLD-INT-08',
  },
  {
    file: 'src/app/login/page.tsx',
    tokens: ['data-platform-footer="1"', 'data-platform-owner="1"', 'SYSTEM_INFO.copyrightOwner'],
    code: 'BLD-INT-09',
  },
  {
    file: 'src/components/profile/ProfileModal.tsx',
    tokens: ['SYSTEM_INFO.licenseNoticeTh', 'SYSTEM_INFO.copyrightOwner'],
    code: 'BLD-INT-10',
  },
];

for (const check of wiringChecks) {
  const src = readProjectFile(check.file, check.code);
  for (const token of check.tokens) {
    if (!src.includes(token)) {
      fail(check.code);
    }
  }
}

console.log('✅ Platform integrity verification passed.');
