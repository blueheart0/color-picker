const frame = document.querySelector<HTMLIFrameElement>("#demo");
const tabs = document.querySelectorAll<HTMLButtonElement>("[data-fw]");

function show(fw: string) {
  // Relative to the site base, so it works on /color-picker/ and on localhost.
  const base = import.meta.env.BASE_URL;
  if (frame) frame.src = `${base}storybook/${fw}/iframe.html?id=colorpicker--default&viewMode=story`;
  for (const t of tabs) t.setAttribute("aria-selected", String(t.dataset.fw === fw));
}

for (const t of tabs) t.addEventListener("click", () => show(t.dataset.fw ?? "react"));
show("react");
