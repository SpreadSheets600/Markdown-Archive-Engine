import { ArrowUpRight, BookOpen } from "lucide-react";
import StarBorder from "./components/rb/StarBorder";
import Magnet from "./components/rb/Magnet";
import SpotlightCard from "./components/rb/SpotlightCard";
import ScrollReveal from "./components/rb/ScrollReveal";
import TextType from "./components/rb/TextType";
import LogoLoop from "./components/rb/LogoLoop";
import FadeContent from "./components/rb/FadeContent";
import Reader from "./Reader";

const REPO = "https://github.com/SpreadSheets600/Markdown-Archive-Engine";

const steps = [
  { t: "You push", d: "Markdown, code and PDFs to main in your content repo." },
  { t: "CI builds", d: "GitHub Actions checks out the engine and runs Astro." },
  {
    t: "Search indexes",
    d: "Pagefind builds a full-text index of every page.",
  },
  {
    t: "Pages serves",
    d: "The result lands on gh-pages at you.github.io/repo.",
  },
];

const features = [
  {
    t: "Three-pane layout",
    d: "A collapsible file explorer and outline, a frosted header, and sheets on mobile.",
  },
  {
    t: "Search",
    d: "Full-text search with Pagefind, opened with Ctrl K or ⌘K.",
  },
  {
    t: "Code",
    d: "Shiki highlighting in both themes, copy buttons, and no line wrapping.",
  },
  {
    t: "Diagrams",
    d: "Fenced mermaid blocks render as diagrams, in light and dark.",
  },
  {
    t: "Links just work",
    d: "Relative .md links, anchors included, become site routes.",
  },
  {
    t: "Files too",
    d: "Images, PDFs and source files are published and listed beside their note.",
  },
];

const routes = [
  ["README.md at the root", "The homepage"],
  ["notes/sorting.md", "/notes/sorting"],
  ["notes/README.md", "/notes"],
  ["[see](notes/sorting.md#complexity)", "A working link to that heading"],
  ["diagram.png, lab.pdf, main.c", "Published as-is and listed under the note"],
];

const sites = [
  [
    "Operating Systems",
    "https://spreadsheets600.github.io/Operating-Systems-Programs/",
  ],
  ["C and DSA", "https://spreadsheets600.github.io/C-DSA-Programs/"],
  ["Python", "https://spreadsheets600.github.io/Python-Programs/"],
  ["Java", "https://spreadsheets600.github.io/Java-Programs/"],
  [
    "Software Engineering",
    "https://spreadsheets600.github.io/Software-Enginerring-Programs/",
  ],
];

const H2 = ({ children }: { children: React.ReactNode }) => (
  <h2 className="mb-4 max-w-2xl text-4xl font-semibold leading-[1.08] tracking-tight md:text-5xl">
    {children}
  </h2>
);

export default function App() {
  return (
    <>
      <header className="mast">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5 text-[15px]">
          <a className="brand" href="#">
            <BookOpen size={26} />
            Markdown Archive Engine
          </a>
          <div className="hidden gap-6 text-dim md:flex">
            <a href="#how" className="hover:text-ink">
              How it works
            </a>
            <a href="#write" className="hover:text-ink">
              Writing
            </a>
            <a href="#start" className="hover:text-ink">
              Start
            </a>
            <a href={REPO} className="hover:text-ink">
              GitHub
            </a>
          </div>
        </nav>
        <div className="spread">
          <div className="intro">
            <div className="edition">Markdown Archive Engine / Astro</div>
            <h1>
              From folder
              <br />
              to <em>published.</em>
            </h1>
            <p>
              Turn Markdown notes into a searchable reading site on GitHub
              Pages. Keep your folders, links and diagrams intact.
            </p>
            <div className="actions">
              <a href={"#start"}>
                Start publishing <ArrowUpRight size={18} />
              </a>
              <a href="#reader">Open the reader ↓</a>
            </div>
          </div>
          <div className="art" aria-hidden="true">
            <div className="book">
              <small>THE ARCHIVE &nbsp; / &nbsp; VOL. 01</small>
              <strong>
                Markdown
                <br />
                Archive
                <br />
                Engine
              </strong>
              <svg viewBox="0 0 300 180">
                {Array.from({ length: 32 }, (_, i) => (
                  <ellipse
                    key={i}
                    cx="150"
                    cy="90"
                    rx="137"
                    ry="41"
                    transform={`rotate(${i * 2 - 31} 150 90)`}
                  />
                ))}
              </svg>
              <b>↓ M &nbsp; / &nbsp; .md</b>
            </div>
          </div>
        </div>
      </header>
      <div id="reader" className="mx-auto max-w-6xl px-6 pt-10">
        <Reader />
      </div>

      <main className="mx-auto max-w-6xl px-6">
        <section id="how" className="pt-24">
          <H2>Content in one repo, engine in another.</H2>
          <p className="mb-10 max-w-xl text-dim">
            Your notes repository holds only Markdown and files. Each push
            rebuilds its site, and the engine is checked out fresh by CI, so
            every site picks up engine updates on its next build.
          </p>
          <ol className="grid gap-4 md:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.t}>
                <SpotlightCard
                  className="h-full rounded-2xl border border-line bg-panel p-6"
                  spotlightColor={
                    i === 3 ? "rgba(240,180,41,0.2)" : "rgba(77,163,255,0.18)"
                  }
                >
                  <h3 className="mb-1 text-lg font-semibold">{s.t}</h3>
                  <p className="text-[15px] text-dim">{s.d}</p>
                </SpotlightCard>
              </li>
            ))}
          </ol>
        </section>

        <section className="pt-28">
          <H2>A reader that stays out of the way.</H2>
          <p className="mb-10 max-w-xl text-dim">
            Files on the left, the note in the middle, its outline on the right.
            Light and dark.
          </p>
          <div className="grid gap-x-14 gap-y-9 md:grid-cols-2">
            {features.map((f) => (
              <div key={f.t} className="border-t border-line pt-5">
                <h3 className="mb-1 text-lg font-semibold">{f.t}</h3>
                <p className="text-dim">{f.d}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="write" className="pt-28">
          <H2>Write files, get routes.</H2>
          <ScrollReveal
            baseOpacity={0.15}
            blurStrength={4}
            textClassName="!text-3xl md:!text-4xl !leading-snug !font-medium"
          >
            The root README.md is the homepage, and its # heading names the
            site. Everything else maps from where the file sits.
          </ScrollReveal>
          <div className="mt-10 overflow-x-auto">
            <table className="w-full text-[15px]">
              <thead>
                <tr className="text-left text-sm text-dim">
                  <th className="py-2 pr-6 font-medium">You write</th>
                  <th className="py-2 font-medium">You get</th>
                </tr>
              </thead>
              <tbody>
                {routes.map(([a, b]) => (
                  <tr key={a} className="border-t border-line align-top">
                    <td className="py-3 pr-6">
                      <code>{a}</code>
                    </td>
                    <td className="py-3 text-dim">{b}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="start" className="pt-28">
          <H2>Up in two minutes.</H2>
          <p className="mb-8 max-w-xl text-dim">
            Scaffold a new archive, or adopt a repo you already have.
          </p>
          <div className="rounded-2xl border border-line bg-[#0b0e13] p-6 font-mono text-[14.5px] leading-7 text-[#e6e9ee]">
            <div className="text-dim"># new archive</div>
            <div className="break-all">
              <span className="text-gold">$ </span>
              <TextType
                as="span"
                text={[
                  "curl -fsSL https://raw.githubusercontent.com/SpreadSheets600/markdown-archive-engine/main/install.sh | bash -s -- my-archive",
                ]}
                typingSpeed={22}
                loop={false}
                cursorCharacter="▍"
                startOnVisible
              />
            </div>
          </div>
          <p className="mt-6 max-w-3xl text-dim">
            For an existing Markdown repo, copy{" "}
            <code>template/workflow.yml</code> to{" "}
            <code>.github/workflows/docs.yml</code>, push to <code>main</code>,
            then choose the <code>gh-pages</code> branch in Settings, Pages. Pin
            the workflow's <code>ref:</code> to a release tag to freeze the
            engine version.
          </p>
        </section>

        <section className="pt-28">
          <H2>Already running on it.</H2>
          <p className="mb-8 text-dim">
            Course notes and programs from the same author.
          </p>
          <FadeContent blur duration={800}>
            <div className="rounded-2xl border border-line bg-panel py-5">
              <LogoLoop
                logos={sites.map(([n, href]) => ({
                  node: (
                    <span className="px-2 text-lg font-medium text-ink">
                      {n}
                    </span>
                  ),
                  href,
                  title: n,
                }))}
                speed={45}
                gap={64}
                logoHeight={28}
                fadeOut
                fadeOutColor="#151a21"
                ariaLabel="Sites built with the engine"
              />
            </div>
          </FadeContent>
        </section>

        <section className="py-28">
          <div className="rounded-3xl border border-line bg-panel px-8 py-20 text-center">
            <h2 className="mx-auto mb-4 max-w-xl text-4xl font-semibold tracking-tight md:text-5xl">
              Keep writing. It publishes itself.
            </h2>
            <p className="mx-auto mb-8 max-w-md text-dim">
              MIT licensed. The engine is a normal Astro project, so you can
              read every line.
            </p>
            <Magnet
              magnetStrength={0.3}
              padding={60}
              wrapperClassName="inline-block"
            >
              <StarBorder
                as="a"
                href={REPO}
                color="#f0b429"
                backgroundColor="#f0b429"
                textColor="#201503"
                className="font-semibold"
              >
                Get it on GitHub
              </StarBorder>
            </Magnet>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-6xl flex-wrap justify-between gap-3 px-6 pb-12 text-sm text-dim">
        <span>Markdown Archive Engine by SpreadSheets600</span>
        <span>MIT license</span>
      </footer>
    </>
  );
}
