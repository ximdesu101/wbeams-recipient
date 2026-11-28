import api from "@/lib/axios";

export const getPublicLandingStats = async () => {
    const response = await api.get("/public/stats");
    return response.data?.data ?? {};
};
