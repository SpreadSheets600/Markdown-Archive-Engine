import screenImage from "./screen.webp";
import { createRoot } from "react-dom/client";
import { useState } from "react";
import { FileStack as Logo, ArrowUpRight } from "lucide-react";
import "@fontsource-variable/geist";
import "./site.css";
const repo = "https://github.com/SpreadSheets600/Markdown-Archive-Engine";
const download =
  "https://github.com/SpreadSheets600/Markdown-Archive-Engine/blob/main/template/workflow.yml";
function Action() {
  return (
    <a className="action" href={download}>
      Get the workflow
      <ArrowUpRight size={18} />
    </a>
  );
}
function Site() {
  const pages = [
    [
      "Trees",
      "A tree connects nodes without forming a cycle.",
      "A tree with n nodes has n − 1 edges.",
    ],
    [
      "Stacks",
      "The last item you add is the first one you remove.",
      "Push adds an item. Pop removes the top item.",
    ],
    [
      "Queues",
      "Items leave in the order they arrive.",
      "A printer processes queued documents in sequence.",
    ],
  ];
  const [file, choose] = useState(0);
  const [source, toggle] = useState(false);
  const [title, body, note] = pages[file];
  return (
    <>
      <header>
        <strong>
          <Logo aria-hidden="true" size={29} />
          Markdown Archive Engine
        </strong>
        <a href={repo}>
          GitHub <ArrowUpRight size={16} />
        </a>
      </header>
      <main>
        <section className="headline">
          <h1>
            Your notes,
            <br />
            <span>published.</span>
          </h1>
          <div className="copy">
            <p>
              Publish a folder of Markdown as a searchable site on GitHub Pages.
              Every push updates the archive.
            </p>
            <Action />
          </div>
        </section>
        <section className="reader">
          <div className="bar">
            <strong>Example archive</strong>
            <button onClick={() => toggle(!source)}>
              {source ? "View published page" : "View Markdown"}
            </button>
          </div>
          <div className="window">
            <nav aria-label="Example files">
              {pages.map(([name], i) => (
                <button
                  key={name}
                  onClick={() => choose(i)}
                  aria-pressed={i === file}
                >
                  {name}.md
                </button>
              ))}
            </nav>
            <article aria-live="polite">
              {source ? (
                <pre>{`# ${title}

${body}

## Key idea

${note}`}</pre>
              ) : (
                <>
                  <h2>{title}</h2>
                  <p>{body}</p>
                  <h3>Key idea</h3>
                  <p>{note}</p>
                </>
              )}
            </article>
          </div>
        </section>
        <section className="capture">
          <h2>A published lab notebook</h2>
          <figure>
            <div>
              <a target="_blank" rel="noopener" href={screenImage}>
                <img
                  loading="lazy"
                  src={screenImage}
                  alt="OS Lab Archive reader with a CentOS installation guide, file tree and outline"
                />
              </a>
            </div>
            <figcaption>
              An operating systems lab guide built from Markdown. Open the image
              for full size.
            </figcaption>
          </figure>
        </section>
        <section className="split">
          <h2>Write where you already work.</h2>
          <p>
            Keep Markdown, PDFs and code in your own repository. GitHub Actions
            checks out the engine separately, builds the site with Astro and
            publishes it to GitHub Pages.
          </p>
        </section>
        <section className="split">
          <h2>Read across files.</h2>
          <p>
            Browse folders, jump to a heading or press Ctrl K to search with
            Pagefind. Shiki highlights code and Mermaid renders diagrams
            alongside your notes.
          </p>
        </section>
        <section className="split">
          <h2>Publish a folder</h2>
          <div className="copy">
            <p>
              Copy the workflow to <code>.github/workflows/docs.yml</code> in
              your content repository. Follow the setup instructions to enable
              Pages.
            </p>
            <a href={repo + "#readme"}>Read installation instructions ↗</a>
          </div>
        </section>
      </main>
      <footer>
        <a href={repo}>Markdown Archive Engine on GitHub</a>
        <Action />
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<Site />);
