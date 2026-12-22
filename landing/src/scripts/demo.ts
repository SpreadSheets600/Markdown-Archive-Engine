const reader = document.querySelector<HTMLElement>("#reader")!;
const path = document.querySelector<HTMLElement>("#path")!;
const outline = document.querySelector<HTMLElement>("#outline")!;
const files = reader.querySelectorAll<HTMLButtonElement>("[data-file]");
const views = reader.querySelectorAll<HTMLButtonElement>("[data-view]");
const themes = reader.querySelectorAll<HTMLButtonElement>("[data-theme-pick]");
let file = "README";
let view = "page";

const press = (buttons: NodeListOf<HTMLButtonElement>, on: HTMLButtonElement) =>
  buttons.forEach((button) => button.setAttribute("aria-pressed", String(button === on)));

function show() {
  reader.querySelectorAll<HTMLElement>("[data-note]").forEach((note) => {
    note.hidden = note.dataset.note !== file || note.dataset.as !== view;
  });
  const doc = reader.querySelector(`[data-note="${file}"][data-as="page"]`)!;
  outline.replaceChildren(
    ...[...doc.querySelectorAll("h3")].map((heading) =>
      Object.assign(document.createElement("a"), { textContent: heading.textContent }),
    ),
  );
}
for (const button of files) {
  button.addEventListener("click", () => {
    file = button.dataset.file!;
    path.textContent = `${file}.md`;
    press(files, button);
    show();
  });
}
for (const button of views) {
  button.addEventListener("click", () => {
    view = button.dataset.view!;
    press(views, button);
    show();
  });
}
for (const button of themes) {
  button.addEventListener("click", () => {
    reader.classList.toggle("dark", button.dataset.themePick === "dark");
    press(themes, button);
  });
}

// Publishing: light up each stop in turn.
const track = document.querySelector<HTMLElement>("#track")!;
const line = document.querySelector<HTMLElement>("#line")!;
const push = document.querySelector<HTMLButtonElement>("#push")!;
const says = [
  "$ git push",
  "Actions: checking out your notes and the engine",
  "Build: pages, highlighted code, diagrams and the search index",
  "Live at you.github.io/notes",
];
push.addEventListener("click", async () => {
  push.disabled = true;
  track.querySelectorAll("li").forEach((stop) => stop.classList.remove("lit"));
  for (const [i, text] of says.entries()) {
    track.style.setProperty("--done", String(i));
    track.children[i].classList.add("lit");
    line.textContent = text;
    await new Promise((done) => setTimeout(done, 1000));
  }
  push.disabled = false;
  push.textContent = "Push again";
});
