import fs from "node:fs";
import path from "node:path";
import { slug as githubSlug } from "github-slugger";
import { getContentDir, getSiteBase } from "./content-dir.mjs";

/**
 * Rewrites links inside Markdown so the whole archive works from a
 * GitHub Pages sub-path:
 *
 *   `[Link](03-08-2026/README.md)` -> `/Operating-Systems-Programs/03-08-2026`
 *   `![shot](img/x.png)`           -> `/Operating-Systems-Programs/03-08/img/x.png`
 *   `[Guide](../MIGRATING.md)`     -> `/Operating-Systems-Programs/MIGRATING`
 *
 * Absolute URLs, protocol links and hash links pass through untouched.
 */

/**
 * Page route for a Markdown path. Mirrors Astro's glob-loader ids, which
 * github-slug every segment ("Assignment 1/AGENTS.md" -> "assignment-1/agents"),
 * so the link lands on the page that was actually built.
 */
function routeForDoc(file) {
  const stem = file
    .replace(/\.md$/i, "")
    .split("/")
    .filter(Boolean)
    .map((segment) => githubSlug(segment))
    .join("/")
    .replace(/(^|\/)readme$/, "");
  return `/${stem}`;
}

function normalize(p) {
  const parts = [];
  for (const part of p.split("/")) {
    if (part === "..") parts.pop();
    else if (part !== "." && part !== "") parts.push(part);
  }
  return parts.join("/");
}

/**
 * Quiet links local files as file:///C:/Users/me/Notes/a/b.pdf. On the site
 * that is the longest tail of the path that exists in the content directory;
 * a folder resolves to its README or Index note. Returns null when there is
 * no page to link to.
 */
function localTarget(href) {
  const root = getContentDir();
  const parts = decodeURI(href.slice("file:///".length)).split("/");
  for (let i = 0; i < parts.length; i++) {
    const tail = parts.slice(i).join("/");
    const abs = path.join(root, tail);
    if (!fs.existsSync(abs)) continue;
    if (!fs.statSync(abs).isDirectory()) return tail.replace(/\.xml$/i, ".md");
    const home = fs.readdirSync(abs).find((name) => /^(readme|index)\.(md|xml)$/i.test(name));
    return home ? `${tail}/${home}`.replace(/\.xml$/i, ".md") : null;
  }
  return null;
}

function rewriteHref(href, docId) {
  if (/^file:\/\/\//i.test(href)) {
    const local = localTarget(href);
    if (!local) return null;
    const base = getSiteBase();
    const prefix = !base || base === "/" ? "" : base;
    return /\.md$/i.test(local) ? `${prefix}${routeForDoc(local)}` : `${prefix}/${local}`;
  }
  const [, linkPath = "", suffix = ""] = href.match(/^([^?#]*)([\s\S]*)$/) ?? [];
  if (!linkPath || /^(?:[a-z][a-z\d+.-]*:|\/\/|\/|#)/i.test(linkPath)) {
    // Site-absolute links still need the Pages sub-path.
    const base = getSiteBase();
    if (base && linkPath.startsWith("/") && !(base === "/" || linkPath.startsWith(`${base}/`)))
      return `${base}${href}`;
    return href;
  }
  const dir = docId.includes("/") ? docId.replace(/[^/]+$/, "") : "";
  const resolved = normalize(`${dir}${decodeURI(linkPath)}`);
  const base = getSiteBase();
  const prefix = !base || base === "/" ? "" : base;
  // A folder link ("notes/") opens that folder's README page.
  if (/\.md$/i.test(resolved) || linkPath.endsWith("/"))
    return `${prefix}${routeForDoc(resolved)}${suffix}`;
  // Any other file format: served verbatim next to its document.
  return `${prefix}/${resolved}${suffix}`;
}

function walk(node, visit) {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) {
    node.forEach((child) => walk(child, visit));
    return;
  }
  visit(node);
  if (node.children) walk(node.children, visit);
}

/** @type {import('unified').Plugin<[{ base?: string }]>} */
export function rehypeMdLinks({ base: configuredBase } = {}) {
  const SITE_BASE = configuredBase ?? getSiteBase();
  return (tree, file) => {
    const abs = file?.history?.[0];
    if (!abs) return;
    const docId = path
      .relative(getContentDir(), abs)
      .split(path.sep)
      .join("/");
    walk(tree, (node) => {
      const url = node.type === "element" ? node.properties?.href : null;
      const src =
        node.type === "element" ? node.properties?.src : null;
      if (typeof url === "string") {
        const href = rewriteHref(url, docId);
        // A local link with no page on the site is shown as plain text.
        if (href === null) {
          node.tagName = "span";
          delete node.properties.href;
        } else node.properties.href = href;
      }
      if (typeof src === "string")
        node.properties.src = rewriteHref(src, docId) ?? src;
      // Videos referenced through <source> inside markdown html
      if (node.type === "element" && typeof node.properties?.srcset === "string")
        node.properties.srcset = rewriteHref(node.properties.srcset, docId);
    });
  };
}
