export const VALID_CODES = {
  NEXO2026: {
    courseId: "agentes-ia-pro",
    studentName: "Darío · Alumno Presencial",
    cohort: "Edición Sevilla 2026",
    title: "Despliegue y Orquestación de Agentes IA"
  },
  AGENTE01: {
    courseId: "agentes-ia-pro",
    studentName: "Jurado Hackatón",
    cohort: "Acceso Evaluación",
    title: "Despliegue y Orquestación de Agentes IA"
  },
  ALUMNO02: {
    courseId: "agentes-ia-pro",
    studentName: "Laura Martín",
    cohort: "Edición Sevilla 2026",
    title: "Despliegue y Orquestación de Agentes IA"
  }
};

export const FREE_GUIDES = {
  agente: {
    title: "Cómo instalar y configurar tu primer agente local",
    videoUrl: "https://www.youtube.com/watch?v=_iQQaRkWmys",
    steps: [
      "1. Instala Node.js (v20+) o Python 3.11 según el runtime de tu agente.",
      "2. Clona la plantilla base y ejecuta npm install para descargar el SDK.",
      "3. Define tu archivo .env con la clave del modelo y lanza el agente en modo consola."
    ]
  },
  prompts: {
    title: "Estructura de prompts para automatización real",
    videoUrl: "https://www.youtube.com/watch?v=8lMIdrlIWOQ",
    steps: [
      "1. Separa siempre el Rol del sistema, el Contexto dinámico y el Formato de salida.",
      "2. Exige respuestas en JSON estricto cuando el resultado vaya a alimentar otro paso.",
      "3. Añade 2 ejemplos reales (few-shot) para reducir alucinaciones en tareas repetitivas."
    ]
  },
  apis: {
    title: "Conecta APIs externas de forma segura",
    videoUrl: "https://www.youtube.com/watch?v=KOVBu-jn3dQ&pp=ugUHEgVlcy1NWA%3D%3D",
    steps: [
      "1. Nunca subas claves API a GitHub: añade .env a tu archivo .gitignore desde el minuto uno.",
      "2. Usa webhooks con validación de firma para recibir eventos externos.",
      "3. Configura límites de gasto mensuales en tu proveedor antes de hacer pruebas en bucle."
    ]
  }
};