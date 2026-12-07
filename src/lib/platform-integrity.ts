/**
 * Platform Runtime Integrity & Forensic Watermark Registry
 * Pure synchronous digest verification compatible with Edge, Cloudflare Workers, Node.js, and Browser.
 */
import { SYSTEM_INFO } from '@/lib/system-info';

const DIGEST_REGISTRY = {
  own: '557cced2bf2f820f',
  crd: 'a145dd1bd735b286',
  ful: 'afea7ace8cd780eb',
  nth: 'a055ec41e6588e5b',
  sig: 'kp-fae0a45e1688b283',
} as const;

export const PLATFORM_SIGNATURE_HEADER = 'X-Platform-Signature';
export const INTEGRITY_ERROR_CODE = 'E_INT_503';

export interface IntegrityCheckResult {
  ok: boolean;
  code: string;
}

export function computeIntegrityDigest(input: string, domain: string): string {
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

export function verifyOwnerToken(candidate: string | null | undefined): boolean {
  if (!candidate || typeof candidate !== 'string') return false;
  return computeIntegrityDigest(candidate.trim(), 'own') === DIGEST_REGISTRY.own;
}

export function verifyPlatformIntegrity(): IntegrityCheckResult {
  try {
    const ownerOk =
      computeIntegrityDigest(SYSTEM_INFO.copyrightOwner, 'own') === DIGEST_REGISTRY.own &&
      computeIntegrityDigest(SYSTEM_INFO.developerPseudonym, 'own') === DIGEST_REGISTRY.own;
    if (!ownerOk) {
      return { ok: false, code: 'ERR-INT-01' };
    }

    const creditOk =
      computeIntegrityDigest(SYSTEM_INFO.developerCredit, 'crd') === DIGEST_REGISTRY.crd &&
      computeIntegrityDigest(SYSTEM_INFO.fullCreditText, 'ful') === DIGEST_REGISTRY.ful;
    if (!creditOk) {
      return { ok: false, code: 'ERR-INT-02' };
    }

    const noticeOk =
      computeIntegrityDigest(SYSTEM_INFO.licenseNoticeTh, 'nth') === DIGEST_REGISTRY.nth;
    if (!noticeOk) {
      return { ok: false, code: 'ERR-INT-02' };
    }

    return { ok: true, code: 'OK' };
  } catch {
    return { ok: false, code: 'ERR-INT-00' };
  }
}

/**
 * Generates an opaque, deterministic forensic watermark signature bound to owner & platform metadata.
 */
export function getPlatformWatermarkSignature(): string {
  const sig = `kp-${computeIntegrityDigest(
    `${SYSTEM_INFO.copyrightOwner}|${SYSTEM_INFO.brandName}|${SYSTEM_INFO.copyrightYear}`,
    'sig'
  )}`;
  return sig === DIGEST_REGISTRY.sig ? `${sig}.v${SYSTEM_INFO.version}` : 'invalid';
}

/**
 * Standard document/export metadata helper embedding silent ownership provenance.
 */
export function getDocumentProvenanceMeta(subject?: string) {
  const sig = getPlatformWatermarkSignature();
  return {
    creator: SYSTEM_INFO.copyrightOwner,
    author: SYSTEM_INFO.copyrightOwner,
    company: SYSTEM_INFO.copyrightOwner,
    lastModifiedBy: SYSTEM_INFO.brandName,
    subject: subject ? `${subject} [${sig}]` : `${SYSTEM_INFO.brandName} [${sig}]`,
    description: `${SYSTEM_INFO.fullCreditText} | Ref: ${sig}`,
    signature: sig,
  };
}
