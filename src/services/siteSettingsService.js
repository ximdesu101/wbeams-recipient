import api from "@/lib/axios";

export const getPublicSiteSettings = async () => {
    const response = await api.get("/public/settings");
    return response.data?.data ?? {};
};
