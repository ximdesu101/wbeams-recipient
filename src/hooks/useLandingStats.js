import { useQuery } from "@tanstack/react-query";
import { getPublicLandingStats } from "@/services/landingStatsService";

const EMPTY_VALUE = "—";

const formatSeconds = (seconds) => {
    if (seconds === null || seconds === undefined) return EMPTY_VALUE;
    return `${Number(seconds).toFixed(1)}s`;
};

const formatPercentage = (value) => {
    if (value === null || value === undefined) return EMPTY_VALUE;
    return `${Number(value).toFixed(1)}%`;
};

export const useLandingStats = () => {
    const { data } = useQuery({
        queryKey: ["public", "landing-stats"],
        queryFn: getPublicLandingStats,
        staleTime: 5 * 60 * 1000,
        retry: 1,
    });

    return {
        alertTypes: data?.alert_types ?? EMPTY_VALUE,
        avgDispatch: formatSeconds(data?.avg_dispatch_seconds),
        deliveryRate: formatPercentage(data?.delivery_rate),
    };
};
