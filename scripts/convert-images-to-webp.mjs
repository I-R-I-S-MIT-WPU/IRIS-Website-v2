// One-off: re-encodes every image linked from the database as WebP (max 1920px) and repoints the rows.
// Originals stay in storage; old -> new links are appended to scripts/webp-links.json, for undoing.
// Usage: node --env-file=.env.local scripts/convert-images-to-webp.mjs [--limit=N]
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
const db = createClient(url, key);
const limit = Number(process.argv.find((a) => a.startsWith("--limit="))?.slice(8) ?? Infinity);

const LOG = new URL("./webp-links.json", import.meta.url);
const log = existsSync(LOG) ? JSON.parse(readFileSync(LOG, "utf8")) : [];
const prefix = `${url}/storage/v1/object/public/images/`;
const columns = {
  gallery: ["image"],
  blogs: ["image"],
  projects: ["image", "gallery"],
  newsletters: ["image"],
  members: ["photo"],
  mentors: ["photo"],
};

async function convert(link) {
  const res = await fetch(link);
  if (!res.ok) throw new Error(`download ${res.status}`);
  const original = Buffer.from(await res.arrayBuffer());
  const webp = await sharp(original)
    .rotate() // apply the camera's orientation tag before it is dropped
    .resize(1920, 1920, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer();
  const path = decodeURIComponent(link.slice(prefix.length)).replace(/\.[^./]+$/, "") + ".webp";
  const { data, error } = await db.storage.from("images").upload(path, webp, {
    contentType: "image/webp",
    cacheControl: "31536000",
    upsert: true,
  });
  if (error) throw error;
  const newLink = db.storage.from("images").getPublicUrl(data.path).data.publicUrl;
  const check = await fetch(newLink);
  if (!check.ok || check.headers.get("content-type") !== "image/webp") throw new Error("new file not readable");
  return { newLink, before: original.length, after: webp.length };
}

let done = 0;
for (const [table, cols] of Object.entries(columns)) {
  const { data: rows, error } = await db.from(table).select(["id", ...cols].join(","));
  if (error) throw error;
  for (const row of rows) {
    for (const col of cols) {
      const isList = Array.isArray(row[col]);
      const next = [];
      const entries = [];
      for (const link of isList ? row[col] : [row[col]]) {
        if (!link?.startsWith(prefix) || /\.(webp|svg|gif)$/i.test(link) || done >= limit) {
          next.push(link);
          continue;
        }
        try {
          const r = await convert(link);
          next.push(r.newLink);
          entries.push({ table, id: row.id, column: col, old: link, new: r.newLink });
          done++;
          console.log(`${table}.${col} ${(r.before / 1024) | 0}KB -> ${(r.after / 1024) | 0}KB`);
        } catch (e) {
          next.push(link);
          console.error(`SKIPPED ${table} ${row.id} ${link}: ${e.message}`);
        }
      }
      if (!entries.length) continue;
      log.push(...entries);
      writeFileSync(LOG, JSON.stringify(log, null, 2) + "\n");
      const { data, error: updateError } = await db
        .from(table)
        .update({ [col]: isList ? next : next[0] })
        .eq("id", row.id)
        .select("id");
      if (updateError || data.length !== 1) {
        throw new Error(`update ${table} ${row.id} failed: ${updateError?.message ?? "no row changed"}`);
      }
    }
  }
}
console.log("converted", done);
process.exit(0); // the Supabase client keeps the process alive otherwise
