// Reads asset codes from share payloads, where a code is one character or an escape marker plus two.
import { getAssetByShareCode } from "./catalog.js";

export const ASSET_ESCAPE_MARKER = "@";
const SHORT_ASSET_CODE_LENGTH = 1;
const LONG_ASSET_CODE_LENGTH = 3;

/**
 * Reads the asset code that starts at a cursor.
 * @param {string} payload - The share payload.
 * @param {number} cursor - Index of the asset code's first character.
 * @returns {{ assetId: string, nextCursor: number } | null} The asset and the cursor after its code, or null when no asset matches.
 */
export function readAssetToken(payload, cursor) {
  const length =
    payload[cursor] === ASSET_ESCAPE_MARKER ? LONG_ASSET_CODE_LENGTH : SHORT_ASSET_CODE_LENGTH;
  const asset = getAssetByShareCode(payload.slice(cursor, cursor + length));
  return asset ? { assetId: asset.id, nextCursor: cursor + length } : null;
}
