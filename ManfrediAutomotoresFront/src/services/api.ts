import axios from "axios";
let csrfToken: string | null = null;

export function establecerTokenCsrf(token: string | null) {
  csrfToken = token;
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const metodo = config.method?.toLowerCase();

  if (csrfToken && ["post", "put", "patch", "delete"].includes(metodo ?? "")) {
    config.headers.set("X-CSRF-TOKEN", csrfToken);
  }

  return config;
});

export default api;
