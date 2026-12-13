import fs from "node:fs/promises";
import fsSync from "node:fs";
import path from "node:path";
import { slug as githubSlug } from "github-slugger";
import { getContentDir, TOOLING_DIRS, TOOLING_FILES } from "@/lib/content-dir.mjs";
import { folderKey } from "@/lib/tree";

/**
 * Walks the repository and returns every publishable asset
 * (anything that is not Markdown and not tooling).
 * Used at build time by AssetGrid.
 */
export async function listAssets() {
  const walk = async (dir, relative = "", acc = []) => {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name.startsWith(".")) continue;
      const rel = path.posix.join(relative, entry.name);
      const abs = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!TOOLING_DIRS.has(entry.name)) await walk(abs, rel, acc);
      } else if (
        !TOOLING_FILES.has(entry.name) &&
        !/\.md$/i.test(entry.name) &&
        !(/\.xml$/i.test(entry.name) && fsSync.existsSync(abs.replace(/\.xml$/i, ".md")))
      ) {
        const stat = await fs.stat(abs);
        acc.push({
          path: rel,
          name: entry.name,
          ext: path.posix.extname(entry.name).replace(/^\./, ""),
          bytes: stat.size,
        });
      }
    }
    return acc;
  };
  return walk(getContentDir());
}

/**
 * Maps slugified folder paths to their real on-disk paths,
 * e.g. { "assignment/assignment-1": "Assignment/Assignment 1" }.
 * Doc ids are slugified but asset paths keep their casing, so the
 * sidebar needs this to display one merged folder with its real name.
 */
export async function listDirNames() {
  const map = new Map();
  const walk = async (dir, realRel = "", slugRel = "") => {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name.startsWith(".")) continue;
      if (!entry.isDirectory() || TOOLING_DIRS.has(entry.name)) continue;
      const real = path.posix.join(realRel, entry.name);
      const slug = slugRel
        ? `${slugRel}/${folderKey(entry.name)}`
        : folderKey(entry.name);
      map.set(slug, real);
      await walk(path.join(dir, entry.name), real, slug);
    }
    return map;
  };
  return walk(getContentDir());
}

/**
 * Maps slugified content-collection ids to the real on-disk filenames,
 * e.g. { "migrating": "MIGRATING.md", "10-08-2026/readme": "README.md" }.
 */
export async function listMarkdownNames() {
  const map = new Map();
  const root = getContentDir();
  const walk = async (dir, relative = "") => {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name.startsWith(".")) continue;
      const rel = path.posix.join(relative, entry.name);
      if (entry.isDirectory()) {
        if (!TOOLING_DIRS.has(entry.name)) await walk(path.join(dir, entry.name), rel);
      } else if (/\.md$/i.test(entry.name) && !TOOLING_FILES.has(entry.name)) {
        // Same key Astro's generateId (content.config.ts) gives the document.
        const id = rel
          .replace(/\.(md|markdown)$/i, "")
          .split("/")
          .map((segment) => githubSlug(segment))
          .join("/");
        map.set(id, entry.name);
      }
    }
    return map;
  };
  return walk(getContentDir());
}
