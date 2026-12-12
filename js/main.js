import { VALID_CODES, FREE_GUIDES } from "./config.js";

const codeForm = document.getElementById("code-form");
const codeInput = document.getElementById("access-code");
const feedback = document.getElementById("code-feedback");

// Rellenar código demo con 1 clic (AGENTE01, AGENTE02, NEXO2026)
document.querySelectorAll("[data-demo-code]").forEach((btn) => {
  btn.addEventListener("click", () => {
    codeInput.value = btn.dataset.demoCode;
    codeInput.focus();
  });
});

// Validar código y guardar sesión
codeForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  const code = codeInput.value.trim().toUpperCase();
  const session = VALID_CODES[code];

  if (!session) {
    feedback.textContent = "Código no válido. Revisa el código de tu sesión presencial.";
    feedback.className = "code-feedback error";
    return;
  }

  localStorage.setItem("nexo_session", JSON.stringify({ code, ...session }));
  feedback.textContent = "Código verificado. Cargando entorno interactivo...";
  feedback.className = "code-feedback success";

  setTimeout(() => {
    window.location.href = "pages/curso.html";
  }, 600);
});

// Modal de guías abiertas con vídeo
const modal = document.getElementById("guide-modal");
const modalTitle = document.getElementById("modal-title");
const modalBody = document.getElementById("modal-body");

function getYouTubeEmbedUrl(url) {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtu.be")) {
      return `https://www.youtube.com/embed/${parsed.pathname.slice(1)}`;
    }
    if (parsed.hostname.includes("youtube.com")) {
      if (parsed.pathname.startsWith("/embed/")) return url;
      const videoId = parsed.searchParams.get("v");
      if (videoId) return `https://www.youtube.com/embed/${videoId}`;
    }
  } catch {
    return null;
  }
  return null;
}

function renderVideoPlayer(url) {
  if (!url) return "";
  const embedUrl = getYouTubeEmbedUrl(url);
  if (embedUrl) {
    return `<iframe class="modal__video" src="${embedUrl}" title="Vídeo guía" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
  }
  return `<video class="modal__video" src="${url}" controls autoplay muted playsinline></video>`;
}

document.querySelectorAll("[data-guide]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const guide = FREE_GUIDES[btn.dataset.guide];
    if (!guide) return;

    modalTitle.textContent = guide.title;
    modalBody.innerHTML = `
      ${renderVideoPlayer(guide.videoUrl)}
      <div class="modal__steps">
        ${guide.steps.map((step) => `<p>${step}</p>`).join("")}
      </div>
    `;
    modal.showModal();
  });
});

document.getElementById("close-modal")?.addEventListener("click", () => modal.close());
modal?.addEventListener("click", (e) => {
  if (e.target === modal) modal.close();
});
modal?.addEventListener("close", () => {
  modalBody.innerHTML = "";
});