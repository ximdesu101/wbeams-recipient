import axios from "axios";

import {
    isMaintenanceActive,
    markMaintenanceActive,
} from "@/lib/maintenance";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    headers: {
        Accept: "application/json",
    },
    // Default timeout; media uploads override this
    timeout: 30000,
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("recipient_token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    // FormData: must NOT set Content-Type manually.
    // The browser needs to add the multipart boundary.
    // Axios 1.x uses AxiosHeaders — delete both ways to be safe.
    if (typeof FormData !== "undefined" && config.data instanceof FormData) {
        if (typeof config.headers.set === "function") {
            config.headers.set("Content-Type", undefined);
        } else {
            delete config.headers["Content-Type"];
            delete config.headers["content-type"];
        }
    } else if (!config.headers["Content-Type"] && !config.headers["content-type"]) {
        // JSON requests only
        if (typeof config.headers.set === "function") {
            config.headers.set("Content-Type", "application/json");
        } else {
            config.headers["Content-Type"] = "application/json";
        }
    }

    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (
            error.response?.status === 401 &&
            !error.config?.url?.includes("/login") &&
            !isMaintenanceActive()
        ) {
            localStorage.removeItem("recipient_token");
            localStorage.removeItem("recipient");
            if (window.location.pathname !== "/") {
                window.location.assign("/");
            }
        }

        if (
            error.response?.status === 503 &&
            !error.config?.url?.includes("/public/maintenance-status")
        ) {
            markMaintenanceActive();
        }

        return Promise.reject(error);
    }
);

export default api;
