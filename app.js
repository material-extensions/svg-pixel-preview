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

function drawPixels(canvas, image, size) {
  canvas.width = canvas.height = size;
  canvas.getContext("2d").drawImage(image, 0, 0, size, size);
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
      drawPixels(canvas, image, size);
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

function showStatus(message, { isLoading = false } = {}) {
  status.textContent = message;
  status.classList.toggle("loading", isLoading);
}

async function showIcons(message, readIcons) {
  const load = ++latestLoad;
  showStatus(message, { isLoading: true });
  icons = [];
  previews.replaceChildren();

  try {
    const loadedIcons = await readIcons();
    if (load !== latestLoad) return;
    icons = loadedIcons;
    await renderPreviews();
    if (load !== latestLoad) return;
    showStatus(icons.length ? "" : "No SVG files found.");
  } catch (error) {
    if (load === latestLoad) showStatus(error.message);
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

async function fetchIcon(repository, file) {
  const commit = new URL(file.contents_url).searchParams.get("ref");
  const path = file.filename.split("/").map(encodeURIComponent).join("/");
  const response = await fetchOrFail(`https://raw.githubusercontent.com/${repository}/${commit}/${path}`);
  return { name: file.filename, source: await response.text() };
}

async function fetchPullRequestIcons(repository, number) {
  const files = await fetchChangedFiles(repository, number);
  const svgFiles = files.filter((file) => file.status !== "removed" && file.filename.endsWith(".svg"));

  return Promise.all(svgFiles.map((file) => fetchIcon(repository, file)));
}

function openPullRequest(url) {
  const match = url.trim().match(PULL_REQUEST_URL);
  if (!match) return showStatus("Enter a GitHub pull request URL.");

  const [, repository, number] = match;
  pullRequestInput.value = `https://github.com/${repository}/pull/${number}`;
  history.replaceState(null, "", `?repo=${repository}&pr=${number}`);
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

const setDragging = (isDragging) => document.body.classList.toggle("dragging", isDragging);

document.addEventListener("dragover", (event) => {
  event.preventDefault();
  setDragging(true);
});
document.addEventListener("dragleave", (event) => {
  const hasLeftWindow = !event.relatedTarget;
  if (hasLeftWindow) setDragging(false);
});
document.addEventListener("drop", (event) => {
  event.preventDefault();
  setDragging(false);
  showFiles(event.dataTransfer.files);
});

pullRequestForm.addEventListener("submit", (event) => {
  event.preventDefault();
  openPullRequest(pullRequestInput.value);
});

sizeOptions.addEventListener("change", () => {
  renderPreviews();
});

const parameters = new URLSearchParams(location.search);
const repository = parameters.get("repo");
const number = parameters.get("pr");
if (repository && number) {
  openPullRequest(`https://github.com/${repository}/pull/${number}`);
}
