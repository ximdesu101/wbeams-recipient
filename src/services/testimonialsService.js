import api from "@/lib/axios";

export const getPublicTestimonials = async () => {
    const response = await api.get("/public/testimonials");
    return response.data?.data ?? [];
};
