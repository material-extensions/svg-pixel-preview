const FILES_PER_PAGE = 100;
const PULL_REQUEST_URL = /^https:\/\/github\.com\/([\w.-]+\/[\w.-]+)\/pull\/(\d+)/;

const fileInput = document.querySelector("#file-input");
const pullRequestForm = document.querySelector("#pull-request-form");
const pullRequestInput = document.querySelector("#pull-request-url");
const sizeOptions = document.querySelector("#size-options");
const status = document.querySelector("#status");
const previews = document.querySelector("#previews");
const previewTemplate = document.querySelector("#preview-template");

let icons = [];
let latestLoad = 0;

const selectedSize = () => Number(sizeOptions.querySelector("[name=size]:checked").value);

function toScalableSvg(source) {
  const svg = new DOMParser().parseFromString(source, "image/svg+xml").documentElement;
  if (svg.nodeName !== "svg") throw new Error("Not a valid SVG file.");

  const width = parseFloat(svg.getAttribute("width"));
  const height = parseFloat(svg.getAttribute("height"));
  if (!svg.hasAttribute("viewBox") && width && height) {
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  }
  return svg;
}

async function loadImage(svg, size) {
  svg.setAttribute("width", size);
  svg.setAttribute("height", size);
  const markup = new XMLSerializer().serializeToString(svg);
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
  await image.decode();
  return image;
}

async function createPreview({ name, source }) {
  const preview = previewTemplate.content.firstElementChild.cloneNode(true);
  const caption = preview.querySelector("figcaption");
  caption.textContent = name;

  try {
    const size = selectedSize();
    const image = await loadImage(toScalableSvg(source), size);
    preview.style.setProperty("--size", size);
    for (const canvas of preview.querySelectorAll("canvas")) {
      canvas.width = canvas.height = size;
      canvas.getContext("2d").drawImage(image, 0, 0, size, size);
    }
    for (const original of preview.querySelectorAll(".original")) original.src = image.src;
  } catch {
    caption.textContent = `${name}: could not be displayed`;
    preview.querySelector(".themes").remove();
  }
  return preview;
}

async function renderPreviews() {
  const size = selectedSize();
  const currentIcons = icons;
  const elements = await Promise.all(currentIcons.map(createPreview));
  if (currentIcons === icons && size === selectedSize()) previews.replaceChildren(...elements);
}

async function showIcons(message, readIcons) {
  const load = ++latestLoad;
  status.textContent = message;
  icons = [];
  previews.replaceChildren();

  try {
    const loadedIcons = await readIcons();
    if (load !== latestLoad) return;
    icons = loadedIcons;
    status.textContent = icons.length ? "" : "No SVG files found.";
    await renderPreviews();
  } catch (error) {
    if (load === latestLoad) status.textContent = error.message;
  }
}

async function fetchOrFail(url) {
  const response = await fetch(url);
  if (response.ok) return response;

  if (response.headers.get("x-ratelimit-remaining") === "0") {
    const reset = new Date(response.headers.get("x-ratelimit-reset") * 1000);
    throw new Error(`GitHub's request limit is reached. Try again after ${reset.toLocaleTimeString()}.`);
  }
  throw new Error(`GitHub request failed with status ${response.status}.`);
}

async function fetchChangedFiles(repository, number) {
  const files = [];
  for (let page = 1; ; page++) {
    const url = `https://api.github.com/repos/${repository}/pulls/${number}/files?per_page=${FILES_PER_PAGE}&page=${page}`;
    const batch = await (await fetchOrFail(url)).json();
    files.push(...batch);
    if (batch.length < FILES_PER_PAGE) return files;
  }
}

async function fetchPullRequestIcons(repository, number) {
  const files = await fetchChangedFiles(repository, number);
  const svgFiles = files.filter((file) => file.status !== "removed" && file.filename.endsWith(".svg"));

  return Promise.all(
    svgFiles.map(async (file) => {
      const commit = new URL(file.contents_url).searchParams.get("ref");
      const path = file.filename.split("/").map(encodeURIComponent).join("/");
      const response = await fetchOrFail(`https://raw.githubusercontent.com/${repository}/${commit}/${path}`);
      return { name: file.filename, source: await response.text() };
    }),
  );
}

function showPullRequest(repository, number) {
  pullRequestInput.value = `https://github.com/${repository}/pull/${number}`;
  return showIcons("Loading pull request…", () => fetchPullRequestIcons(repository, number));
}

function showFiles(fileList) {
  const svgFiles = [...fileList].filter((file) => file.name.toLowerCase().endsWith(".svg"));
  history.replaceState(null, "", location.pathname);
  return showIcons("Reading files…", () =>
    Promise.all(svgFiles.map(async (file) => ({ name: file.name, source: await file.text() }))),
  );
}

fileInput.addEventListener("change", () => {
  showFiles(fileInput.files);
  fileInput.value = "";
});

document.addEventListener("dragover", (event) => event.preventDefault());
document.addEventListener("drop", (event) => {
  event.preventDefault();
  showFiles(event.dataTransfer.files);
});

pullRequestForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const match = pullRequestInput.value.trim().match(PULL_REQUEST_URL);
  if (!match) {
    status.textContent = "Enter a GitHub pull request URL.";
    return;
  }
  const [, repository, number] = match;
  history.replaceState(null, "", `?repo=${repository}&pr=${number}`);
  showPullRequest(repository, number);
});

sizeOptions.addEventListener("change", () => {
  renderPreviews();
});

const parameters = new URLSearchParams(location.search);
const repository = parameters.get("repo");
const number = parameters.get("pr");
if (/^[\w.-]+\/[\w.-]+$/.test(repository) && /^\d+$/.test(number)) {
  showPullRequest(repository, number);
}
