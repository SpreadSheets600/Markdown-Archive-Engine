import fs from "node:fs";
import path from "node:path";
import TurndownService from "turndown";
import { gfm } from "turndown-plugin-gfm";
import { getContentDir, TOOLING_DIRS } from "../src/lib/content-dir.mjs";

/**
 * Quiet (quiet.md) stores documents as DocxXML (.xml). Before the site is
 * built, every .xml document is rendered to a sibling .md so the rest of the
 * engine only ever sees Markdown. The generated files are never committed.
 * An .md that already exists next to an .xml is left alone.
 */
const MARKER = "<!-- generated from Quiet xml -->";
const root = getContentDir();

function findXml(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || TOOLING_DIRS.has(entry.name)) continue;
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) findXml(abs, acc);
    else if (/\.xml$/i.test(entry.name)) acc.push(abs);
  }
  return acc;
}

const files = findXml(root);
const rel = (abs) => path.relative(root, abs).split(path.sep).join("/");
const title = (xml, abs) =>
  xml.match(/<title>([\s\S]*?)<\/title>/)?.[1].trim() || path.basename(abs, ".xml");

// [[wiki]] links name a document by title or path; both resolve to its .md.
const docs = new Map();
for (const abs of files) {
  const md = rel(abs).replace(/\.xml$/i, ".md");
  const xml = fs.readFileSync(abs, "utf8");
  for (const key of [title(xml, abs), md.replace(/\.md$/, ""), path.basename(md, ".md")])
    docs.set(key.toLowerCase(), md);
}

// Quiet links local files as file:///C:/Users/me/Notes/a/b.pdf; on the site
// that is the longest tail of the path that exists in the repository.
function fileInLibrary(absPath) {
  const parts = absPath.split("/");
  for (let i = 0; i < parts.length; i++) {
    const tail = parts.slice(i).join("/");
    if (fs.existsSync(path.join(root, tail))) return tail;
  }
  return null;
}

function converter(fromDir) {
  const td = new TurndownService({ headingStyle: "atx", codeBlockStyle: "fenced", bulletListMarker: "-" });
  td.use(gfm);
  td.addRule("checkbox", {
    filter: "checkbox",
    replacement: (content, node) => `\n- [${node.getAttribute("done") === "true" ? "x" : " "}] ${content.trim()}\n`,
  });
  td.addRule("cellParagraph", {
    filter: (node) => node.nodeName === "P" && /^T[DH]$/.test(node.parentNode.nodeName),
    replacement: (content) => content.trim(),
  });
  td.addRule("latex", {
    filter: "latex",
    replacement: (content) => `$${content}$`,
  });
  td.addRule("codeblock", {
    filter: (node) => node.nodeName === "PRE",
    replacement: (_, node) =>
      `\n\n\`\`\`${node.getAttribute("lang") || ""}\n${node.textContent.replace(/\n$/, "")}\n\`\`\`\n\n`,
  });
  td.addRule("image", {
    filter: "img",
    replacement: (_, node) => {
      const src = node.getAttribute("src") || "";
      const url = /^(?:[a-z][a-z\d+.-]*:|\/)/i.test(src)
        ? src
        : encodeURI(path.posix.relative(fromDir, src));
      return `![${node.getAttribute("alt") || ""}](${url})\n\n`;
    },
  });
  td.addRule("link", {
    filter: (node) => node.nodeName === "A" && node.getAttribute("href"),
    replacement: (content, node) => {
      const href = node.getAttribute("href");
      if (href.startsWith("file:///")) {
        const local = fileInLibrary(decodeURI(href.slice(8)));
        return local ? `[${content}](${encodeURI(path.posix.relative(fromDir, local))})` : content;
      }
      if (!href.startsWith("quiet-wiki:")) return `[${content}](${href})`;
      const key = decodeURIComponent(href.slice(11)).toLowerCase().replace(/\.xml$/, "");
      const target = docs.get(key) ?? [...docs].find(([k]) => k.endsWith(`/${key}`))?.[1];
      return target ? `[${content}](${encodeURI(path.posix.relative(fromDir, target))})` : content;
    },
  });
  return td;
}

let count = 0;
for (const abs of files) {
  const mdPath = abs.replace(/\.xml$/i, ".md");
  if (fs.existsSync(mdPath) && !fs.readFileSync(mdPath, "utf8").startsWith(MARKER)) continue;
  const xml = fs.readFileSync(abs, "utf8");
  const body = xml.replace(/<title>[\s\S]*?<\/title>/, "");
  const md = converter(path.posix.dirname(rel(abs))).turndown(`<div>${body}</div>`);
  fs.writeFileSync(mdPath, `${MARKER}\n# ${title(xml, abs)}\n\n${md}\n`);
  count++;
}
console.log(`Rendered ${count} Quiet document(s) to Markdown.`);
