import { DEFAULT_RECEIPT_PAYLOAD } from '../data/fortunes';
import { DEFAULT_THEME_ID } from '../data/themes';
import type { ReceiptPayload } from '../types/printer';

interface CompactPayload {
  t?: string; // to
  f?: string; // from
  m?: string; // msg
  c?: string; // theme
  // Also support full keys for interoperability with { to, from, msg, theme }
  to?: string;
  from?: string;
  msg?: string;
  theme?: string;
}

const MAX_NAME_LEN = 20;
const MAX_MSG_LEN = 60;

function sanitizeText(input: unknown, maxLen: number): string {
  if (typeof input !== 'string') return '';
  return input.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLen);
}

/**
 * UTF-8 safe Base64URL encode (no '+', '/', or '=' padding so WeChat & SMS never mangle URLs).
 */
export function encodeReceiptPayload(payload: ReceiptPayload): string {
  const clean: ReceiptPayload = {
    to: sanitizeText(payload.to, MAX_NAME_LEN),
    from: sanitizeText(payload.from, MAX_NAME_LEN),
    msg: sanitizeText(payload.msg, MAX_MSG_LEN) || DEFAULT_RECEIPT_PAYLOAD.msg,
    theme: DEFAULT_THEME_ID,
  };

  const json = JSON.stringify(clean);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

/**
 * UTF-8 safe Base64URL decode with defensive validation.
 */
export function decodeReceiptPayload(encoded: string): ReceiptPayload | null {
  try {
    const normalized = encoded
      .trim()
      .replace(/-/g, '+')
      .replace(/_/g, '/');
    const padLen = (4 - (normalized.length % 4)) % 4;
    const padded = normalized + '='.repeat(padLen);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const raw = JSON.parse(json) as CompactPayload;
    if (!raw || typeof raw !== 'object') return null;

    const msg = sanitizeText(raw.msg ?? raw.m, MAX_MSG_LEN);
    if (!msg) return null;

    const to = sanitizeText(raw.to ?? raw.t, MAX_NAME_LEN);
    const from = sanitizeText(raw.from ?? raw.f, MAX_NAME_LEN) || 'A FRIEND';

    return { to, from, msg, theme: DEFAULT_THEME_ID };
  } catch {
    return null;
  }
}

export function readInitialReceiptFromUrl(): {
  payload: ReceiptPayload;
  isShared: boolean;
} {
  try {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('r');
    if (token) {
      const decoded = decodeReceiptPayload(token);
      if (decoded) {
        return { payload: decoded, isShared: true };
      }
    }
  } catch {
    // Ignore malformed query string
  }
  return {
    payload: { ...DEFAULT_RECEIPT_PAYLOAD },
    isShared: false,
  };
}

export function buildShareUrl(payload: ReceiptPayload): string {
  const token = encodeReceiptPayload(payload);
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('r', token);
  return url.toString();
}

export function syncUrlWithPayload(payload: ReceiptPayload): string {
  const shareUrl = buildShareUrl(payload);
  try {
    window.history.replaceState(null, '', shareUrl);
  } catch {
    // Some restricted WebViews disallow replaceState on file:// origins
  }
  return shareUrl;
}

/**
 * Clipboard copy with iOS Safari & WeChat WebView fallback.
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy execCommand approach
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '0';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    textarea.style.fontSize = '16px'; // Prevents iOS auto-zoom
    document.body.appendChild(textarea);

    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, text.length);

    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
