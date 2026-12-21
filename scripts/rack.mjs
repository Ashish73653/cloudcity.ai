// Build one untextured mesh with vertex colors. Reuse it for all three servers.
import { writeFileSync } from "node:fs";
import { Color } from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { MeshoptEncoder } from "meshoptimizer/encoder";
const positions = [],
  normals = [],
  colors = [];
function box(x, y, z, w, h, d, r, tint) {
  const geo = new RoundedBoxGeometry(w, h, d, 1, r).translate(x, y, z);
  const { position, normal } = geo.attributes;
  positions.push(...position.array);
  normals.push(...normal.array);
  const rgb = new Color(tint).toArray();
  for (let i = 0; i < position.count; i++) colors.push(...rgb);
}
box(0, 0, 0, 1.15, 1.68, 1, 0.13, "#2666ff");
for (const y of [-0.48, 0, 0.48]) {
  box(0, y, 0.45, 1.06, 0.43, 0.26, 0.08, "#e1efff");
  box(0, y, 0.582, 0.86, 0.23, 0.04, 0.02, "#101a42");
  box(-0.16, y, 0.608, 0.4, 0.08, 0.02, 0.01, "#45eaff");
  box(0.26, y, 0.608, 0.12, 0.12, 0.02, 0.01, "#ceff48");
}
await MeshoptEncoder.ready;
const extension = "EXT_meshopt_compression",
  count = positions.length / 3;
const blocks = [],
  views = [],
  accessors = [];
let offset = 0;
for (const [i, data] of [positions, normals, colors].entries()) {
  const raw = new Uint8Array(new Float32Array(data).buffer);
  const block = MeshoptEncoder.encodeGltfBuffer(raw, count, 12, "ATTRIBUTES");
  const padded = Buffer.alloc((block.length + 3) & ~3);
  padded.set(block);
  blocks.push(padded);
  views.push({
    buffer: 1,
    byteOffset: i * raw.length,
    byteLength: raw.length,
    byteStride: 12,
    extensions: {
      [extension]: {
        buffer: 0,
        byteOffset: offset,
        byteLength: block.length,
        byteStride: 12,
        count,
        mode: "ATTRIBUTES",
      },
    },
  });
  offset += padded.length;
  const bounds = i
    ? {}
    : {
        min: [0, 1, 2].map((j) =>
          Math.min(...data.filter((_, k) => k % 3 === j)),
        ),
        max: [0, 1, 2].map((j) =>
          Math.max(...data.filter((_, k) => k % 3 === j)),
        ),
      };
  accessors.push({
    bufferView: i,
    componentType: 5126,
    type: "VEC3",
    count,
    ...bounds,
  });
}
const json = JSON.stringify({
  asset: { version: "2.0" },
  extensionsUsed: [extension],
  extensionsRequired: [extension],
  scene: 0,
  scenes: [{ nodes: [0] }],
  nodes: [{ mesh: 0 }],
  meshes: [
    {
      primitives: [
        { attributes: { POSITION: 0, NORMAL: 1, COLOR_0: 2 }, material: 0 },
      ],
    },
  ],
  materials: [
    { pbrMetallicRoughness: { metallicFactor: 0, roughnessFactor: 0.44 } },
  ],
  buffers: [
    { byteLength: offset },
    { byteLength: count * 36, extensions: { [extension]: { fallback: true } } },
  ],
  bufferViews: views,
  accessors,
});
const meta = Buffer.from(json.padEnd((json.length + 3) & ~3));
const words = (...arr) => Buffer.from(new Uint32Array(arr).buffer);
writeFileSync(
  "public/rack.glb",
  Buffer.concat([
    words(0x46546c67, 2, 28 + offset + meta.length, meta.length, 0x4e4f534a),
    meta,
    words(offset, 0x004e4942),
    ...blocks,
  ]),
);
