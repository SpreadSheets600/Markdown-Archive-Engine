import { useState } from "react";

interface Note { file: string; title: string; path: string; body: string; code?: string; outline: string[] }

const dirs: { dir: string; files: Note[] }[] = [
  { dir: "notes", files: [
    { file: "README.md", title: "Notes", path: "notes", body: "Every folder can have its own README.md. It becomes the page for that folder.", outline: ["Notes", "Index", "Linking"] },
    { file: "sorting.md", title: "Sorting", path: "notes / sorting", body: "Merge sort splits the list, sorts each half, and merges them back. See complexity for the cost.", code: "void merge_sort(int *a, int n) {\n    if (n < 2) return;\n    ...\n}", outline: ["Sorting", "Merge sort", "Complexity", "Exercises"] },
    { file: "graphs.md", title: "Graphs", path: "notes / graphs", body: "Diagrams are plain fenced mermaid blocks. They render in both light and dark themes.", code: "```mermaid\ngraph TD\n  A --> B\n  A --> C\n```", outline: ["Graphs", "BFS", "DFS"] },
  ] },
  { dir: "labs", files: [
    { file: "lab-1.pdf", title: "Lab 1", path: "labs / lab-1", body: "PDFs, images and source files are published as they are and listed beside their note.", outline: ["Lab 1", "Files"] },
  ] },
];

export default function Reader() {
  const [active, setActive] = useState("sorting.md");
  const note = dirs.flatMap((d) => d.files).find((f) => f.file === active)!;

  return (
    <div role="group" aria-label="Interactive illustration of the three-pane reader"
      className="grid min-h-[420px] overflow-hidden rounded-2xl border border-line bg-[#12161c] text-sm shadow-[0_40px_90px_-40px_rgba(0,0,0,0.8)] md:grid-cols-[210px_1fr_190px]">
      <aside className="hidden border-r border-line bg-panel p-4 md:block">
        <p className="mb-3 text-xs font-semibold text-dim">Files</p>
        {dirs.map((d) => (
          <div key={d.dir} className="mb-2">
            <p className="px-2 py-1 font-semibold">{d.dir}</p>
            {d.files.map((f) => (
              <button key={f.file} onClick={() => setActive(f.file)} aria-current={active === f.file}
                className={`block w-full truncate rounded-md px-2 py-1 pl-5 text-left transition-colors ${active === f.file ? "bg-[#222a36] font-semibold text-ink" : "text-dim hover:text-ink"}`}>{f.file}</button>
            ))}
          </div>
        ))}
      </aside>
      <main className="p-6 md:p-8">
        <h4 className="text-3xl font-semibold tracking-tight">{note.title}</h4>
        <p className="mt-1 text-xs text-dim">{note.path}</p>
        <p className="my-5 max-w-prose text-[15px] text-[#c9cfd8]">{note.body}</p>
        {note.code && <pre className="overflow-auto rounded-lg bg-[#0b0e13] p-4 font-mono text-[13px] leading-6 text-[#d5dae2]">{note.code}</pre>}
      </main>
      <aside className="hidden border-l border-line bg-panel p-4 md:block">
        <p className="mb-3 text-xs font-semibold text-dim">On this page</p>
        <ul className="border-l-2 border-line">
          {note.outline.map((o, i) => (
            <li key={o} className={`-ml-0.5 border-l-2 py-1 pl-3 ${i === 0 ? "border-blue font-semibold text-ink" : "border-transparent text-dim"}`}>{o}</li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
