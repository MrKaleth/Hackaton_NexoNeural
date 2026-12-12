import { VALID_CODES, FREE_GUIDES } from "./config.js";

const codeForm = document.getElementById("code-form");
const codeInput = document.getElementById("access-code");
const feedback = document.getElementById("code-feedback");
const fillDemoBtn = document.getElementById("fill-demo-btn");

// Rellenar código demo con 1 clic
fillDemoBtn?.addEventListener("click", () => {
    codeInput.value = "NEXO2026";
    codeInput.focus();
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

// Modal de guías abiertas
const modal = document.getElementById("guide-modal");
const modalTitle = document.getElementById("modal-title");
const modalBody = document.getElementById("modal-body");

document.querySelectorAll("[data-guide]").forEach((btn) => {
    btn.addEventListener("click", () => {
        const guide = FREE_GUIDES[btn.dataset.guide];
        if (!guide) return;
        modalTitle.textContent = guide.title;
        modalBody.innerHTML = guide.steps.map((step) => `<p>${step}</p>`).join("");
        modal.showModal();
    });
});

document.getElementById("close-modal")?.addEventListener("click", () => modal.close());
modal?.addEventListener("click", (e) => {
    if (e.target === modal) modal.close();
});