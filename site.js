const scene = document.querySelector("#scene");
const frames = [...scene.querySelectorAll(".sprite")];
const steps = [...document.querySelectorAll(".steps i")];
const tapHint = document.querySelector("#tap-hint");
const scrollLink = document.querySelector("#scroll-link");
const sceneStatus = document.querySelector("#scene-status");
const soundtrack = document.querySelector("#soundtrack");
const gifs = document.querySelector("#gifs");
const gifGrid = document.querySelector("#gif-grid");
const galleryStatus = document.querySelector("#gallery-status");

const kisses = [
  { holdMs: 680, message: "Первый поцелуй" },
  { holdMs: 680, message: "Ответный поцелуй" },
  { holdMs: 1550, message: "Поцелуй вдвоём" },
];

let taps = 0;
let visibleFrame = 0;
let returnToRest;

function showFrame(index) {
  frames[visibleFrame].hidden = true;
  frames[index].hidden = false;
  visibleFrame = index;
}

async function loadGifs() {
  if (location.protocol === "file:") {
    galleryStatus.textContent = "Гифки доступны в локальном предпросмотре.";
    return;
  }

  try {
    const response = await fetch("./assets/gifs/index.json", { cache: "no-cache" });
    if (!response.ok) throw new Error("GIF index request failed");
    const filenames = (await response.json())
      .filter(name => typeof name === "string" && /^[^./\\][^/\\]*\.gif$/i.test(name))
      .sort((a, b) => a.localeCompare(b, "ru", { numeric: true, sensitivity: "base" }));

    if (filenames.length === 0) {
      galleryStatus.textContent = "Здесь будут гифки";
      return;
    }

    for (const filename of filenames) {
      const item = document.createElement("li");
      const image = document.createElement("img");
      image.alt = filename.slice(0, -4).replace(/[_-]+/g, " ").trim() || "Гифка";
      image.loading = "lazy";
      image.decoding = "async";
      image.src = "./assets/gifs/" + encodeURIComponent(filename);
      item.append(image);
      gifGrid.append(item);
    }

    gifGrid.hidden = false;
    galleryStatus.hidden = true;
  } catch {
    galleryStatus.textContent = "Не удалось загрузить гифки";
  }
}

scene.addEventListener("click", () => {
  taps += 1;
  const stage = Math.min(taps, kisses.length);
  const kiss = kisses[stage - 1];

  clearTimeout(returnToRest);
  showFrame(stage);
  returnToRest = setTimeout(() => showFrame(0), kiss.holdMs);

  const repeatTaps = taps - stage;
  const heartScale = Math.min(1.7, 0.64 + stage * 0.29 + repeatTaps * 0.055);
  const heartOpacity = Math.min(0.82, 0.49 + taps * 0.075);
  scene.style.setProperty("--heart-scale", heartScale);
  scene.style.setProperty("--heart-opacity", heartOpacity);
  steps[stage - 1].classList.add("is-filled");

  if (taps === 1) tapHint.textContent = "ищо";

  if (taps === kisses.length) {
    tapHint.hidden = true;
    scrollLink.hidden = false;
    gifs.hidden = false;
    loadGifs();
  }

  sceneStatus.textContent = kiss.message;
});

soundtrack.volume = 0.48;

function startSoundtrack() {
  if (!soundtrack.paused) return;

  soundtrack.play().catch(() => {
    // Keep listening for a click if the browser rejects playback.
  });
}

document.addEventListener("click", startSoundtrack);
soundtrack.addEventListener("playing", () => {
  document.removeEventListener("click", startSoundtrack);
}, { once: true });
