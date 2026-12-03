// Tests for share links that list each custom colour once and refer to it by index.
import assert from "node:assert/strict";
import test from "node:test";

import { decodeState, encodeState } from "../app/share.js";
import { normalizeState } from "../app/model.js";
import { encodeCompactState } from "../app/share-compact.js";

function simplify(state) {
  return {
    baseColor: state.baseColor,
    layers: state.layers.map(({ assetId, color, offsetX, offsetY, scaleX, scaleY, rotation }) => ({
      assetId,
      color,
      offsetX,
      offsetY,
      scaleX,
      scaleY,
      rotation
    }))
  };
}

test("encodeState lists a repeated custom color once and round-trips", () => {
  const state = {
    baseColor: "#ffffff",
    layers: [
      { id: "a", assetId: "triangle_t", color: "#abcdef" },
      { id: "b", assetId: "triangle_b", color: "#abcdef" },
      { id: "c", assetId: "center_star", color: "#c1121f" }
    ]
  };
  const payload = encodeState(state);

  assert.equal(payload.startsWith("*"), true);
  assert.ok(payload.length < encodeCompactState(normalizeState(state)).length);
  assert.deepEqual(simplify(decodeState(payload)), simplify({
    baseColor: "#ffffff",
    layers: state.layers.map((layer) => ({
      ...layer,
      offsetX: 0,
      offsetY: 0,
      scaleX: 100,
      scaleY: 100,
      rotation: 0
    }))
  }));
});

test("encodeState keeps the compact format when a single custom color is used", () => {
  const payload = encodeState({
    baseColor: "#ffffff",
    layers: [{ id: "a", assetId: "triangle_t", color: "#abcdef" }]
  });

  assert.equal(payload.startsWith("!"), true);
});

test("encodeState keeps transform controls with shared colors", () => {
  const state = {
    baseColor: "#123456",
    layers: [
      { id: "a", assetId: "center_star", color: "#abcdef", offsetX: 8, offsetY: -6, scaleX: 140, scaleY: 90, rotation: 18 },
      { id: "b", assetId: "triangle_t", color: "#abcdef" }
    ]
  };
  const decoded = simplify(decodeState(encodeState(state)));

  assert.deepEqual(decoded.layers[0], {
    assetId: "center_star",
    color: "#abcdef",
    offsetX: 8,
    offsetY: -6,
    scaleX: 140,
    scaleY: 90,
    rotation: 18
  });
  assert.equal(decoded.layers[1].color, "#abcdef");
});

test("decodeState rejects a shared payload with a dangling color reference", () => {
  assert.equal(decodeState("*0BAAAAA~Z"), null);
});
