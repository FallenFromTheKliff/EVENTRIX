import axios from "axios";

const axiosClient = axios.create({ baseURL: "http://localhost:8080/api" });

const isAuthRequest = ({ url }) => url.startsWith("/auth/");
const isOutdated = (config) => config && !isAuthRequest(config) && config.headers.Authorization !== `Bearer ${localStorage.getItem("token")}`;

axiosClient.interceptors.request.use((config) => {
  if (!isAuthRequest(config)) config.headers.Authorization = `Bearer ${localStorage.getItem("token")}`;
  return config;
});

axiosClient.interceptors.response.use(
  (response) => isOutdated(response.config) ? new Promise(() => {}) : response,
  (error) => {
    if (isOutdated(error.config)) return new Promise(() => {});

    if (error.response?.status === 401 && !isAuthRequest(error.config)) {
      localStorage.removeItem("token");
      window.dispatchEvent(new Event("auth:unauthorized"));
    }

    return Promise.reject(error);
  }
);

export default axiosClient;