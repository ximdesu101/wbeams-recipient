import { useQuery } from "@tanstack/react-query";
import { getPublicTestimonials } from "@/services/testimonialsService";

export const useTestimonials = () => {
    const { data } = useQuery({
        queryKey: ["public", "testimonials"],
        queryFn: getPublicTestimonials,
        staleTime: 5 * 60 * 1000,
        retry: 1,
    });

    return data ?? [];
};
