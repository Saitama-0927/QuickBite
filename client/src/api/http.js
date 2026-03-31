import axios from "axios";

const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

http.interceptors.request.use((config) => {
  const storedAuth = localStorage.getItem("foodAuth");
  const parsedAuth = storedAuth ? JSON.parse(storedAuth) : null;

  if (parsedAuth?.token) {
    config.headers.Authorization = `Bearer ${parsedAuth.token}`;
  }

  return config;
});

export default http;
