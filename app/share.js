import { base64UrlToBytes } from "./base64url.js";
import { inflateState, normalizeState } from "./model.js";
import { decodeCompactState, encodeCompactState } from "./share-compact.js";
import { decodeSharedPaletteState, encodeSharedPaletteState } from "./share-palette.js";

const decoder = new TextDecoder();

function decodeLegacyState(payload) {
  try {
    const json = decoder.decode(base64UrlToBytes(payload));
    return inflateState(JSON.parse(json));
  } catch {
    return null;
  }
}

function buildHashUrl(baseUrl, payload) {
  const nextUrl = new URL(baseUrl, window.location.href);
  nextUrl.hash = `f=${payload}`;
  return nextUrl.toString();
}

/**
 * Encodes a flag state into the shortest supported share payload.
 * @param {object} state - The flag state to encode.
 * @returns {string} The share payload without the URL hash prefix.
 */
export function encodeState(state) {
  const normalized = normalizeState(state);
  const compact = encodeCompactState(normalized);
  const shared = encodeSharedPaletteState(normalized);
  return shared !== null && shared.length < compact.length ? shared : compact;
}

/**
 * Decodes any supported share payload, including links made by earlier versions.
 * @param {string} payload - The share payload without the URL hash prefix.
 * @returns {object | null} The decoded state, or null when the payload is invalid.
 */
export function decodeState(payload) {
  return (
    decodeCompactState(payload) ??
    decodeSharedPaletteState(payload) ??
    decodeLegacyState(payload)
  );
}

export function readStateFromUrl() {
  const match = window.location.hash.match(/^#f=(.+)$/);
  return match ? decodeState(match[1]) : null;
}

export function buildStandaloneSvgUrl(state) {
  return buildHashUrl("./svg/", encodeState(state));
}

export function writeStateToUrl(state) {
  const url = buildHashUrl(window.location.href, encodeState(state));
  try {
    window.history.replaceState(null, "", url);
  } catch {
    return url;
  }
  return url;
}
