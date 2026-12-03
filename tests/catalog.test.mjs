// Tests for the asset catalog's share codes and their round trip through share links.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { assets } from "../app/catalog.js";
import { decodeState, encodeState } from "../app/share.js";

test("every asset has a unique share code of one character or an escape plus two", () => {
  const codes = assets.map((asset) => asset.shareCode);
  assert.equal(new Set(codes).size, codes.length);
  codes.forEach((code) => {
    if (code.length === 3) {
      assert.equal(code[0], "@");
    } else {
      assert.equal(code.length, 1);
    }
  });
});

test("every asset has a matching SVG file in custom/", () => {
  assets.forEach((asset) => {
    const path = fileURLToPath(new URL(`../custom/${asset.id}.svg`, import.meta.url));
    assert.equal(existsSync(path), true, `missing custom/${asset.id}.svg`);
  });
});

test("every asset survives a share link round trip", () => {
  const layers = assets.map((asset, index) => ({ id: `l${index}`, assetId: asset.id, color: "#c1121f" }));
  const decoded = decodeState(encodeState({ baseColor: "#ffffff", layers }));

  assert.deepEqual(
    decoded.layers.map((layer) => layer.assetId),
    assets.map((asset) => asset.id)
  );
});

test("two-character asset codes are written with the escape marker", () => {
  const longAsset = assets.find((asset) => asset.shareCode.length === 3);
  const payload = encodeState({
    baseColor: "#ffffff",
    layers: [{ id: "a", assetId: longAsset.id, color: "#c1121f" }]
  });

  assert.ok(payload.includes(longAsset.shareCode));
  assert.equal(decodeState(payload).layers[0].assetId, longAsset.id);
});
