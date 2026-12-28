const getBackendUrl = () => {
  // 1. Si estás corriendo en local (npm run dev)
  if (import.meta.env.DEV) {
    return "http://localhost:5000";
  }

  // 2. Si estás en el despliegue de Vercel de la rama dev
  if (typeof window !== "undefined" && window.location.hostname.includes("dev-wolvespage")) {
    return "https://dev-wolvespage.up.railway.app";
  }

  // 3. Producción (wolvespage.vercel.app o dominio principal)
  return "https://wolvespage.up.railway.app";
};

export const BACKEND_URL = getBackendUrl();
