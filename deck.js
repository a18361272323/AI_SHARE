import { createDeckController, directionFromSwipe } from "./deck-core.js";

const stage = document.querySelector("#stage");
const slides = [...document.querySelectorAll(".slide")];
const progressBar = document.querySelector(".progress-bar");
const current = document.querySelector("#current");
const total = document.querySelector("#total");
const chapterPills = document.querySelector(".chapter-pills");
const toolButton = document.querySelector(".tool-button");
const toolPopover = document.querySelector(".component-popover");
const jumpInput = document.querySelector("#jump-input");
const toast = document.querySelector(".toast");
const controller = createDeckController(slides.length);
globalThis.__deckGoTo = (index) => controller.goTo(index);

function pad(num) {
  return String(num).padStart(2, "0");
}

function fitStage() {
  const scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
  stage.style.setProperty("--scale", scale.toFixed(4));
}

function render(state) {
  slides.forEach((slide, index) => {
    const active = index === state.index;
    slide.classList.toggle("is-active", active);
    if (active) revealActiveSlide(slide);
  });
  progressBar.style.width = `${state.progress * 100}%`;
  current.textContent = pad(state.index + 1);
  total.textContent = pad(state.total);
  [...chapterPills.children].forEach((button, index) => {
    button.classList.toggle("is-active", index === state.index);
  });
}

function revealActiveSlide(slide) {
  const items = slide.querySelectorAll(
    ".timeline article, .value-grid article, .gate-flow article, .meta-workflow article, .workflow-step, .context-sources article, .console-status, .workflow-insights article, .htmlp-panel, .htmlp-panel article, .htmlp-steps article, .htmlp-summary, .amp-card, .amp-side article, .amp-core, .amp-bottom-flow span, .need-dot, .metrics div, .kb-stats div, .impact-card, .road-step, .map-node, .agent-node, .delivery-chain div, .screenshot-frame, .conversion-panel, .quote-panel, .launch-stats, .case-demo-link, .skill-chip, .skill-side article, .skill-green, .skill-card, .skill-core, .skill-process, .skill-resource, .skill-load-row, .skill-benefits article, .xft-platform-card, .platform-scenes article, .operator-bridge, .bridge-card, .bridge-core, .question-list article, .ai-practice-question, .ai-flow i, .dikai-gates article, .dikai-panel article, .dikai-core, .dikai-layers span, .dikai-footer div"
  );
  items.forEach((item, index) => {
    item.style.setProperty("--reveal-delay", `${Math.min(index * 58, 420)}ms`);
    item.classList.remove("is-revealed");
    requestAnimationFrame(() => item.classList.add("is-revealed"));
  });
}

function buildChapters() {
  slides.forEach((slide, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = slide.dataset.section || pad(index + 1);
    button.addEventListener("click", () => controller.goTo(index));
    chapterPills.appendChild(button);
  });
}

function enterFullscreen() {
  const target = document.documentElement;
  if (!document.fullscreenElement && target.requestFullscreen) {
    target.requestFullscreen();
    showToast("已进入全屏演示");
  }
}

function bindInteractions() {
  document.querySelector(".touch-left").addEventListener("click", () => controller.prev());
  document.querySelector(".touch-right").addEventListener("click", () => controller.next());
  document.querySelector('[data-action="prev"]').addEventListener("click", () => controller.prev());
  document.querySelector('[data-action="next"]').addEventListener("click", () => controller.next());
  document.querySelector(".fullscreen").addEventListener("click", enterFullscreen);
  toolButton.addEventListener("click", () => {
    toolPopover.classList.toggle("is-open");
    if (toolPopover.classList.contains("is-open")) jumpInput.focus();
  });

  jumpInput.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    const page = Number.parseInt(jumpInput.value, 10);
    if (!Number.isInteger(page) || page < 1 || page > slides.length) {
      showToast(`请输入 1-${slides.length} 之间的页码`);
      return;
    }
    controller.goTo(page - 1);
    toolPopover.classList.remove("is-open");
    showToast(`已跳转到第 ${pad(page)} 页`);
  });

  window.addEventListener("keydown", (event) => {
    if (event.target === jumpInput) return;
    if (["ArrowRight", "PageDown", " "].includes(event.key)) {
      event.preventDefault();
      controller.next();
    }
    if (["ArrowLeft", "PageUp"].includes(event.key)) {
      event.preventDefault();
      controller.prev();
    }
    if (event.key.toLowerCase() === "f") enterFullscreen();
    if (event.key === "Home") controller.goTo(0);
    if (event.key === "End") controller.goTo(slides.length - 1);
  });

  let touchStartX = 0;
  stage.addEventListener("touchstart", (event) => {
    touchStartX = event.changedTouches[0].clientX;
  }, { passive: true });

  stage.addEventListener("touchend", (event) => {
    const action = directionFromSwipe(touchStartX, event.changedTouches[0].clientX);
    if (action === "next") controller.next();
    if (action === "prev") controller.prev();
  }, { passive: true });
}

let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 1800);
}

function drawAmbient() {
  const canvas = document.querySelector("#ambient");
  const ctx = canvas.getContext("2d");
  const dpr = window.devicePixelRatio || 1;
  const particles = Array.from({ length: 120 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: Math.random() * 1.8 + 0.4,
    v: Math.random() * 0.00055 + 0.00015,
    hue: Math.random() > 0.78 ? 0 : 190,
  }));

  function resize() {
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function frame() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    particles.forEach((p) => {
      p.y -= p.v;
      if (p.y < -0.02) p.y = 1.02;
      ctx.beginPath();
      ctx.fillStyle = p.hue === 0 ? "rgba(239,75,79,.52)" : "rgba(82,226,255,.55)";
      ctx.arc(p.x * window.innerWidth, p.y * window.innerHeight, p.r, 0, Math.PI * 2);
      ctx.fill();
    });
    requestAnimationFrame(frame);
  }

  window.addEventListener("resize", resize);
  resize();
  frame();
}

async function initThreeField() {
  const mount = document.querySelector("#three-field");
  if (!mount) return;

  try {
    const THREE = await import("./assets/vendor/three.module.js");
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 120);
    camera.position.z = 26;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.setSize(window.innerWidth, window.innerHeight);
    mount.appendChild(renderer.domElement);

    const geometry = new THREE.BufferGeometry();
    const count = 580;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 64;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 34;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 36;
    }
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({
      color: 0x86fff0,
      size: 0.045,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
    });
    const particles = new THREE.Points(geometry, material);
    scene.add(particles);

    const ico = new THREE.IcosahedronGeometry(4.2, 1);
    const wire = new THREE.MeshBasicMaterial({
      color: 0x7aa7ff,
      wireframe: true,
      transparent: true,
      opacity: 0.09,
    });
    const shape = new THREE.Mesh(ico, wire);
    shape.position.set(13, -1.2, -3);
    scene.add(shape);

    function resize() {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    }

    function frame() {
      particles.rotation.y += 0.0008;
      particles.rotation.x += 0.00025;
      shape.rotation.x += 0.0012;
      shape.rotation.y += 0.0018;
      renderer.render(scene, camera);
      requestAnimationFrame(frame);
    }

    window.addEventListener("resize", resize);
    frame();
  } catch (error) {
    mount.remove();
  }
}

fitStage();
buildChapters();
bindInteractions();
controller.subscribe(render);
drawAmbient();
initThreeField();
window.addEventListener("resize", fitStage);
