// Pictures in the seed (content/sanity/import.ndjson). For Sanity's own import, an image block carries
// `_sanityAsset: "image@file:///…"` and Sanity uploads the file. The local stand-ins (npm run studio:demo, the
// public /cms-preview/, npm run test:cms) have no importer, so this does the same for them: it reads each file,
// makes the asset document Sanity would (same id scheme: image-<sha1>-<w>x<h>-<ext>) and points the block at it.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { imageSize, sha1, DEMO_PROJECT } from "./demo-api.mjs";

/**
 * @param {object[]} docs  the seed
 * @param {(bytes: Uint8Array, name: string, type: string) => string} store  keeps the file, answers its URL
 * @returns {object[]} the seed with asset documents added and every `_sanityAsset` image resolved
 */
export async function resolveSeedAssets(docs, store) {
  const assets = new Map();
  const at = new Date(0).toISOString();
  async function resolve(ref) {
    const m = /^image@(file:\/\/.+)$/.exec(ref);
    if (!m) throw new Error(`seed-assets: only local images are supported, not ${ref}`);
    if (assets.has(ref)) return assets.get(ref);
    const u8 = new Uint8Array(fs.readFileSync(fileURLToPath(m[1])));
    const meta = imageSize(u8);
    if (!meta) throw new Error(`seed-assets: not an image: ${m[1]}`);
    const hash = await sha1(u8);
    const ext = meta.format === "jpeg" ? "jpg" : meta.format;
    const type = ext === "jpg" ? "image/jpeg" : `image/${ext}`;
    const { width, height } = meta;
    const doc = {
      _id: `image-${hash}-${width}x${height}-${ext}`, _type: "sanity.imageAsset", _createdAt: at, _updatedAt: at, _rev: "seed",
      url: store(u8, `${hash}.${ext}`, type), path: `images/${DEMO_PROJECT}/production/${hash}-${width}x${height}.${ext}`,
      originalFilename: fileURLToPath(m[1]).split(/[\\/]/).pop(), extension: ext, mimeType: type, size: u8.length, sha1hash: hash,
      metadata: { dimensions: { width, height, aspectRatio: width / height } },
    };
    assets.set(ref, doc);
    return doc;
  }
  async function walk(v) {
    if (Array.isArray(v)) return Promise.all(v.map(walk));
    if (!v || typeof v !== "object") return v;
    const o = {};
    for (const [k, x] of Object.entries(v)) if (k !== "_sanityAsset") o[k] = await walk(x);
    if (v._sanityAsset) o.asset = { _type: "reference", _ref: (await resolve(v._sanityAsset))._id };
    return o;
  }
  const out = await walk(docs);
  return [...assets.values(), ...out];
}
