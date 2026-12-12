import { VALID_CODES, COURSE_PACKS } from "./config.js";

const MODULES = [
    {
        id: "mod-1",
        code: "Módulo 01",
        title: "Arquitectura de un Agente con Memoria",
        desc: "Pulsa Reproducir para iniciar la clase. Los nodos interactivos aparecerán en pantalla en los puntos clave de la explicación.",
        duration: 40,
        pointsAvailable: 70,
        aiContext: "En este módulo vemos el bucle Razón-Acción (ReAct): el modelo evalúa la petición, consulta su memoria vectorial y llama a una herramienta solo si le faltan datos.",
        interactions: [
            {
                id: "int-1a",
                label: "Int 1 · Decisión Router",
                time: 10,
                top: "20%",
                left: "14%",
                points: 35,
                question: "El usuario pide el saldo actual de su cuenta. ¿Qué debe hacer el Router del agente?",
                options: [
                    { text: "Responder de memoria con datos de entrenamiento", correct: false },
                    { text: "Invocar la herramienta get_account_balance()", correct: true },
                    { text: "Cerrar la conversación por falta de contexto", correct: false }
                ]
            },
            {
                id: "int-1b",
                label: "Int 2 · Control de bucle",
                time: 26,
                top: "66%",
                left: "68%",
                points: 35,
                question: "¿Qué parámetro evita que un agente llame infinitamente a una API que da error?",
                options: [
                    { text: "max_iterations (límite máximo de pasos)", correct: true },
                    { text: "Aumentar la temperatura a 1.5", correct: false },
                    { text: "Eliminar el system prompt", correct: false }
                ]
            }
        ]
    },
    {
        id: "mod-2",
        code: "Módulo 02",
        title: "Prompts Deterministas y Salida JSON",
        desc: "Garantiza estructuras válidas para conectar tu agente con bases de datos o webhooks sin fallos de sintaxis.",
        duration: 40,
        pointsAvailable: 40,
        aiContext: "Para automatización real usamos Structured Outputs (JSON Schema) y ejemplos few-shot para que el código que recibe la respuesta nunca rompa al hacer JSON.parse().",
        interactions: [
            {
                id: "int-2a",
                label: "Int · Validación Schema",
                time: 14,
                top: "24%",
                left: "65%",
                points: 40,
                question: "¿Cuál es la forma más fiable de asegurar campos obligatorios en la respuesta del LLM?",
                options: [
                    { text: "Pedirlo en mayúsculas al final del prompt", correct: false },
                    { text: "Definir un JSON Schema estricto en la llamada", correct: true }
                ]
            }
        ]
    },
    {
        id: "mod-3",
        code: "Módulo 03",
        title: "RAG Híbrido sobre Documentación Interna",
        desc: "Combina búsqueda semántica por embeddings con búsqueda exacta por palabras clave.",
        duration: 40,
        pointsAvailable: 45,
        aiContext: "El RAG híbrido mezcla similitud coseno (embeddings) con BM25 (palabras clave), ideal cuando los usuarios buscan códigos de referencia o nombres propios.",
        interactions: [
            {
                id: "int-3a",
                label: "Int · Chunking",
                time: 18,
                top: "62%",
                left: "18%",
                points: 45,
                question: "¿Por qué añadimos overlap (solapamiento) entre fragmentos al indexar PDFs?",
                options: [
                    { text: "Para no cortar ideas o frases clave justo en el borde", correct: true },
                    { text: "Para ocupar el doble de espacio en la base vectorial", correct: false }
                ]
            }
        ]
    },
    {
        id: "mod-4",
        code: "Curso Extra",
        title: "Despliegue y Monitorización de Costes",
        desc: "Control de tokens, caché semántica y alertas de consumo en producción.",
        duration: 40,
        pointsAvailable: 50,
        aiContext: "En producción es clave registrar latencia, tokens por petición y activar caché semántica para consultas repetidas.",
        interactions: [
            {
                id: "int-4a",
                label: "Int · Optimización",
                time: 15,
                top: "25%",
                left: "20%",
                points: 50,
                question: "¿Qué técnica reduce coste y latencia ante preguntas idénticas de distintos usuarios?",
                options: [
                    { text: "Caché semántica antes de llamar al modelo", correct: true },
                    { text: "Usar siempre el modelo más grande disponible", correct: false }
                ]
            }
        ]
    }
];

// Recuperar sesión del alumno (por defecto AGENTE01 si se abre directo)
const storedSession = JSON.parse(localStorage.getItem("nexo_session") || "null");
const activeCode = storedSession?.code && VALID_CODES[storedSession.code] ? storedSession.code : "AGENTE01";
const activeUser = VALID_CODES[activeCode];
const activePack = COURSE_PACKS[activeUser.packCode] || COURSE_PACKS.NEXO2026;
const PROGRESS_KEY = `nexo_progress_${activeCode}`;

function loadUserProgress() {
    const saved = JSON.parse(localStorage.getItem(PROGRESS_KEY) || "null");
    return saved || { points: 0, completedIds: [] };
}

function saveUserProgress() {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify({
        points: state.points,
        completedIds: state.completedIds
    }));
}

// Calcular media real únicamente entre los alumnos (AGENTE01 y AGENTE02)
function getRealGroupAverage() {
    const studentCodes = Object.keys(VALID_CODES).filter((code) => VALID_CODES[code].countsInAverage);
    if (studentCodes.length === 0) return 0;

    const totalPoints = studentCodes.reduce((sum, code) => {
        const saved = JSON.parse(localStorage.getItem(`nexo_progress_${code}`) || "null");
        return sum + (saved?.points || 0);
    }, 0);

    return Math.round(totalPoints / studentCodes.length);
}

const initialProgress = loadUserProgress();
const MAX_POINTS_SCALE = MODULES.reduce((sum, mod) => sum + mod.pointsAvailable, 0);

let state = {
    currentModuleIndex: 0,
    points: initialProgress.points,
    completedIds: initialProgress.completedIds,
    currentTime: 0,
    isPlaying: false,
    timerId: null
};

// Pintar datos del pack de cursos (NEXO2026) y del agente activo en cabecera y perfil
document.getElementById("profile-name").textContent = activeUser.studentName;
document.getElementById("profile-code").textContent = activeCode;
document.getElementById("header-course-title").textContent = activePack.title;
document.getElementById("header-cohort").textContent = activePack.edition;

// Marcador de puntos vs media real del grupo
function renderScore() {
    const groupAvg = getRealGroupAverage();

    document.getElementById("user-points").textContent = `${state.points} pts`;
    document.getElementById("avg-points").textContent = `${groupAvg} pts`;

    const diff = state.points - groupAvg;
    const badge = document.getElementById("points-diff-badge");
    if (diff >= 0) {
        badge.textContent = `+${diff} pts sobre media`;
        badge.className = "score-badge score-badge--ahead";
    } else {
        badge.textContent = `${diff} pts vs media`;
        badge.className = "score-badge score-badge--behind";
    }

    const userPct = Math.min(100, (state.points / MAX_POINTS_SCALE) * 100);
    const avgPct = Math.min(100, (groupAvg / MAX_POINTS_SCALE) * 100);
    document.getElementById("user-score-bar").style.width = `${userPct}%`;
    document.getElementById("avg-score-marker").style.left = `${avgPct}%`;
}

// Barra derecha desplegable de módulos/cursos
function renderCoursesDrawer() {
    const list = document.getElementById("courses-list");
    list.innerHTML = MODULES.map((mod, idx) => {
        const activeClass = idx === state.currentModuleIndex ? "active" : "";
        const doneCount = mod.interactions.filter((i) => state.completedIds.includes(i.id)).length;
        const totalCount = mod.interactions.length;
        const isAllDone = doneCount === totalCount;

        return `
      <button type="button" class="course-item ${activeClass}" data-mod-index="${idx}">
        <div class="course-item__top">
          <span>${mod.code}</span>
          <span class="${isAllDone ? "done-tag" : ""}">
            ${isAllDone ? "&#10003; Completado" : `${doneCount}/${totalCount} retos`}
          </span>
        </div>
        <h3>${mod.title}</h3>
      </button>
    `;
    }).join("");

    list.querySelectorAll("[data-mod-index]").forEach((btn) => {
        btn.addEventListener("click", () => {
            loadModule(Number(btn.dataset.modIndex));
        });
    });
}

// Cargar módulo en el reproductor
function loadModule(index) {
    pauseVideo();
    state.currentModuleIndex = index;
    state.currentTime = 0;

    const mod = MODULES[index];
    document.getElementById("lesson-tag").textContent = `${mod.code} · Interactivo`;
    document.getElementById("lesson-title").textContent = mod.title;
    document.getElementById("lesson-desc").textContent = mod.desc;
    document.getElementById("interaction-overlay").hidden = true;

    renderTimelineMarkers(mod);
    updateTimelineUI();
    renderCoursesDrawer();
}

// Solo muestra los nodos cuyo segundo ya ha llegado en el vídeo
function renderHotspots(mod) {
    const layer = document.getElementById("hotspots-layer");
    const visibleInteractions = mod.interactions.filter((item) => state.currentTime >= item.time);

    layer.innerHTML = visibleInteractions.map((item) => {
        const done = state.completedIds.includes(item.id);
        return `
      <button 
        type="button" 
        class="hotspot-pin ${done ? "completed" : ""}" 
        style="top: ${item.top}; left: ${item.left};"
        data-int-id="${item.id}"
      >
        ${done ? "&#10003;" : "&#9889;"} ${item.label}
      </button>
    `;
    }).join("");

    layer.querySelectorAll("[data-int-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const interaction = mod.interactions.find((i) => i.id === btn.dataset.intId);
            if (interaction) openInteraction(interaction);
        });
    });
}

// Marcadores clicables en la línea de tiempo
function renderTimelineMarkers(mod) {
    const markers = document.getElementById("timeline-markers");
    markers.innerHTML = mod.interactions.map((item) => {
        const pct = (item.time / mod.duration) * 100;
        const done = state.completedIds.includes(item.id);
        return `
      <button
        type="button"
        class="timeline-marker ${done ? "completed" : ""}"
        style="left: ${pct}%"
        data-jump-time="${item.time}"
        title="Saltar a ${item.label} (00:${String(item.time).padStart(2, "0")})"
      ></button>
    `;
    }).join("");

    markers.querySelectorAll("[data-jump-time]").forEach((marker) => {
        marker.addEventListener("click", (e) => {
            e.stopPropagation();
            const targetTime = Number(marker.dataset.jumpTime);
            state.currentTime = targetTime;
            updateTimelineUI();
            const hit = mod.interactions.find((i) => i.time === targetTime);
            if (hit) openInteraction(hit);
        });
    });
}

// Abrir reto interactivo sobre el vídeo
function openInteraction(item) {
    pauseVideo();
    const overlay = document.getElementById("interaction-overlay");
    const optionsEl = document.getElementById("int-options");
    const feedbackEl = document.getElementById("int-feedback");

    document.getElementById("int-points-tag").textContent = `+${item.points} PTS`;
    document.getElementById("int-question").textContent = item.question;
    feedbackEl.textContent = "";

    optionsEl.innerHTML = item.options.map((opt, idx) => `
    <button type="button" class="int-option-btn" data-opt-idx="${idx}">${opt.text}</button>
  `).join("");

    optionsEl.querySelectorAll(".int-option-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            const chosen = item.options[Number(btn.dataset.optIdx)];
            if (chosen.correct) {
                btn.classList.add("correct");
                if (!state.completedIds.includes(item.id)) {
                    state.completedIds.push(item.id);
                    state.points += item.points;
                    saveUserProgress();
                    renderScore();
                    renderHotspots(MODULES[state.currentModuleIndex]);
                    renderTimelineMarkers(MODULES[state.currentModuleIndex]);
                    renderCoursesDrawer();
                    feedbackEl.style.color = "var(--notice-success)";
                    feedbackEl.textContent = `¡Correcto! Has sumado +${item.points} puntos.`;
                } else {
                    feedbackEl.style.color = "var(--notice-success)";
                    feedbackEl.textContent = "Reto ya completado anteriormente.";
                }
            } else {
                btn.classList.add("wrong");
                feedbackEl.style.color = "var(--notice-error)";
                feedbackEl.textContent = "No es la opción óptima. Prueba de nuevo o pregunta al Chat IA.";
            }
        });
    });

    overlay.hidden = false;
}

document.getElementById("close-interaction-btn").addEventListener("click", () => {
    document.getElementById("interaction-overlay").hidden = true;
});

// Reproducción y disparo en el segundo exacto
function playVideo() {
    if (state.isPlaying) return;
    state.isPlaying = true;
    document.getElementById("play-pause-btn").innerHTML = "&#10074;&#10074; Pausar";

    state.timerId = setInterval(() => {
        const mod = MODULES[state.currentModuleIndex];
        state.currentTime += 1;
        updateTimelineUI();

        const autoPause = document.getElementById("setting-autopause").checked;
        const hit = mod.interactions.find((i) => i.time === state.currentTime && !state.completedIds.includes(i.id));
        if (hit && autoPause) {
            openInteraction(hit);
        }

        if (state.currentTime >= mod.duration) {
            pauseVideo();
        }
    }, 1000);
}

function pauseVideo() {
    state.isPlaying = false;
    clearInterval(state.timerId);
    document.getElementById("play-pause-btn").innerHTML = "&#9654; Reproducir";
}

function updateTimelineUI() {
    const mod = MODULES[state.currentModuleIndex];
    const pct = (state.currentTime / mod.duration) * 100;
    document.getElementById("timeline-progress").style.width = `${pct}%`;
    const sec = String(state.currentTime).padStart(2, "0");
    document.getElementById("time-display").textContent = `00:${sec} / 00:${mod.duration}`;
    renderHotspots(mod);
}

document.getElementById("play-pause-btn").addEventListener("click", () => {
    state.isPlaying ? pauseVideo() : playVideo();
});

document.getElementById("timeline-bar").addEventListener("click", (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const mod = MODULES[state.currentModuleIndex];
    state.currentTime = Math.round(ratio * mod.duration);
    updateTimelineUI();
});

// Pantalla completa del reproductor (incluye retos e interfaz)
const videoPanel = document.getElementById("video-panel");
document.getElementById("fullscreen-btn").addEventListener("click", () => {
    if (!document.fullscreenElement) {
        videoPanel.requestFullscreen?.();
    } else {
        document.exitFullscreen?.();
    }
});

// Chat IA contextual
const chatMessages = document.getElementById("chat-messages");
const chatForm = document.getElementById("chat-form");
const chatInput = document.getElementById("chat-input");

function appendMessage(text, sender) {
    const div = document.createElement("div");
    div.className = `msg msg--${sender}`;
    div.textContent = text;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function askTutor(question) {
    appendMessage(question, "user");
    const mod = MODULES[state.currentModuleIndex];

    setTimeout(() => {
        const q = question.toLowerCase();
        let reply = `${mod.aiContext} Avanza en el vídeo para desbloquear los retos prácticos de este bloque.`;
        if (q.includes("bucle")) {
            reply = "Para evitar bucles infinitos en un agente debes fijar un parámetro max_iterations (por ejemplo 5 pasos) y validar el estado de error de cada herramienta antes de reintentar.";
        } else if (q.includes("resum")) {
            reply = `Resumen de ${mod.title}: 1) ${mod.desc} 2) Usa nodos de decisión claros. 3) Valida cada salida antes de encadenar acciones.`;
        }
        appendMessage(reply, "ai");
    }, 450);
}

chatForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = chatInput.value.trim();
    if (!text) return;
    chatInput.value = "";
    askTutor(text);
});

document.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => askTutor(chip.dataset.prompt));
});

// Plegar / desplegar columna derecha de otros cursos
const workspace = document.getElementById("workspace-grid");
const toggleCoursesBtn = document.getElementById("toggle-courses-btn");
toggleCoursesBtn.addEventListener("click", () => {
    const collapsed = workspace.classList.toggle("drawer-collapsed");
    toggleCoursesBtn.setAttribute("aria-expanded", String(!collapsed));
    toggleCoursesBtn.innerHTML = collapsed ? "&laquo;" : "&raquo;";
});

// Popovers cabecera (Perfil, Accesibilidad, Ajustes)
document.querySelectorAll("[data-popover]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const target = document.getElementById(btn.dataset.popover);
        const isHidden = target.hidden;
        document.querySelectorAll(".header-popover").forEach((p) => (p.hidden = true));
        target.hidden = !isHidden;
    });
});

document.addEventListener("click", (e) => {
    if (!e.target.closest(".header-menu")) {
        document.querySelectorAll(".header-popover").forEach((p) => (p.hidden = true));
    }
});

// Controles reales de accesibilidad y reinicio por código
document.getElementById("a11y-text-toggle").addEventListener("change", (e) => {
    document.body.classList.toggle("a11y-large-text", e.target.checked);
});

document.getElementById("a11y-contrast-toggle").addEventListener("change", (e) => {
    document.body.classList.toggle("a11y-high-contrast", e.target.checked);
});

document.getElementById("reset-progress-btn").addEventListener("click", () => {
    state.points = 0;
    state.completedIds = [];
    localStorage.removeItem(PROGRESS_KEY);
    renderScore();
    loadModule(state.currentModuleIndex);
});

// Inicializar pantalla
renderScore();
loadModule(0);