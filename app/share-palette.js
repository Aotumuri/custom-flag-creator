// Encodes and decodes share links that list each custom colour once and refer to it by index.
import { bytesToBase64Url, base64UrlToBytes } from "./base64url.js";
import { getAssetShareCode } from "./catalog.js";
import { readAssetToken } from "./share-asset.js";
import { inflateState, isDefaultLayerTransform } from "./model.js";
import { getPresetCode } from "./palette.js";
import {
  bytesToHexColor,
  colorToToken,
  readColorToken,
  readTransformToken
} from "./share-compact.js";
import { BASE64URL_ALPHABET, encodeTransformToken, TRANSFORM_MARKER } from "./share-transform.js";

const SHARED_PALETTE_PREFIX = "*";
const PALETTE_REFERENCE_MARKER = "~";
const MAX_PALETTE_SIZE = BASE64URL_ALPHABET.length - 1;
const PALETTE_COLOR_LENGTH = 4;

function paletteIndexToChar(index) {
  return BASE64URL_ALPHABET[index];
}

function encodePaletteColor(color) {
  const hex = color.slice(1);
  const bytes = Uint8Array.from(
    [0, 2, 4].map((offset) => Number.parseInt(hex.slice(offset, offset + 2), 16))
  );
  return bytesToBase64Url(bytes);
}

function collectCustomPalette(layers) {
  const palette = [];
  const indexByColor = new Map();
  layers.forEach((layer) => {
    const color = layer.color.toLowerCase();
    if (getPresetCode(color) !== null || indexByColor.has(color)) {
      return;
    }
    indexByColor.set(color, palette.length);
    palette.push(color);
  });
  return { palette, indexByColor };
}

/**
 * Encodes a state with each custom colour listed once in the header.
 * Returns null when the state has no custom colours or too many of them.
 * @param {object} state - A normalized flag state.
 * @returns {string | null} The payload, or null when this format does not apply.
 */
export function encodeSharedPaletteState(state) {
  const { palette, indexByColor } = collectCustomPalette(state.layers);
  if (palette.length === 0 || palette.length > MAX_PALETTE_SIZE) {
    return null;
  }

  const layerTokens = state.layers
    .map((layer) => {
      const assetCode = getAssetShareCode(layer.assetId);
      if (assetCode === null) {
        throw new Error("Unknown asset");
      }

      const color = layer.color.toLowerCase();
      const presetCode = getPresetCode(color);
      const colorToken =
        presetCode !== null
          ? presetCode
          : `${PALETTE_REFERENCE_MARKER}${paletteIndexToChar(indexByColor.get(color))}`;
      const transformToken = isDefaultLayerTransform(layer)
        ? ""
        : `${TRANSFORM_MARKER}${encodeTransformToken(layer)}`;
      return `${assetCode}${colorToken}${transformToken}`;
    })
    .join("");

  const paletteToken = palette.map(encodePaletteColor).join("");
  return `${SHARED_PALETTE_PREFIX}${colorToToken(state.baseColor)}${paletteIndexToChar(palette.length)}${paletteToken}${layerTokens}`;
}

/**
 * Decodes a payload produced by encodeSharedPaletteState.
 * @param {string} payload - The share payload without the URL hash prefix.
 * @returns {object | null} The decoded state, or null when the payload is not in this format.
 */
export function decodeSharedPaletteState(payload) {
  try {
    if (!payload.startsWith(SHARED_PALETTE_PREFIX)) {
      return null;
    }

    const baseToken = readColorToken(payload, 1);
    if (!baseToken) {
      return null;
    }

    let cursor = baseToken.nextCursor;
    const paletteSize = BASE64URL_ALPHABET.indexOf(payload[cursor]);
    if (paletteSize < 0) {
      return null;
    }
    cursor += 1;

    const palette = [];
    for (let index = 0; index < paletteSize; index += 1) {
      const color = bytesToHexColor(
        base64UrlToBytes(payload.slice(cursor, cursor + PALETTE_COLOR_LENGTH))
      );
      if (!color) {
        return null;
      }
      palette.push(color);
      cursor += PALETTE_COLOR_LENGTH;
    }

    const layers = [];
    while (cursor < payload.length) {
      const asset = readAssetToken(payload, cursor);
      if (!asset) {
        return null;
      }
      const assetId = asset.assetId;
      cursor = asset.nextCursor;

      let color;
      if (payload[cursor] === PALETTE_REFERENCE_MARKER) {
        color = palette[BASE64URL_ALPHABET.indexOf(payload[cursor + 1])];
        if (!color) {
          return null;
        }
        cursor += 2;
      } else {
        const colorToken = readColorToken(payload, cursor);
        if (!colorToken) {
          return null;
        }
        color = colorToken.color;
        cursor = colorToken.nextCursor;
      }

      const layer = { assetId, color };
      const transformToken = readTransformToken(payload, cursor);
      if (!transformToken) {
        return null;
      }
      if (transformToken.transform) {
        Object.assign(layer, transformToken.transform);
      }
      cursor = transformToken.nextCursor;
      layers.push(layer);
    }

    return inflateState({ baseColor: baseToken.color, layers });
  } catch {
    return null;
  }
}
