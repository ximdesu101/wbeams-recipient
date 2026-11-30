import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
    Card,
    CardDescription,
    CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import useDocumentTitle from "@/hooks/useDocumentTitle";
import Metrics from "./layout/Metrics";
import AlertFeedCard from "./layout/AlertFeedCard";
import AlertSkeleton from "./layout/AlertSkeleton";
import EmptyAlerts from "./layout/EmptyAlerts";
import { getRecipientAlerts } from "@/services/alertService";

const AlertPage = () => {
    useDocumentTitle("NwSSU Alerts | Alerts")
    const [page, setPage] = useState(1);
    const {
        data,
        isLoading,
        isError,
        error,
    } = useQuery({
        queryKey: ["recipient-alerts", page],
        queryFn: () => getRecipientAlerts(page),
        placeholderData: (previousData) => previousData,
    });

    const alerts = data?.data ?? [];
    const currentPage = data?.current_page ?? page;
    const lastPage = data?.last_page ?? 1;

    if (isError) {
        return (
            <Card className="flex flex-col items-center justify-center py-16 text-center">
                <CardTitle className="text-lg text-destructive">
                    Failed to load alerts
                </CardTitle>
                <CardDescription className="mt-1 max-w-xs">
                    {error?.message ?? "Something went wrong. Please refresh the page."}
                </CardDescription>
            </Card>
        );
    }

    return (
        <div className="flex min-w-0 flex-1 flex-col gap-4">
            <Metrics/>
            <div className="grid gap-4">
                {isLoading ? (
                    <div className="grid gap-4">
                        <AlertSkeleton />
                        <AlertSkeleton />
                        <AlertSkeleton />
                    </div>
                ) : alerts.length === 0 ? (
                    <EmptyAlerts />
                ) : (
                    <div className="grid gap-4">
                        {alerts.map((alert) => (
                            <AlertFeedCard key={alert.id} alert={alert} />
                        ))}
                        {lastPage > 1 ? (
                            <div className="flex items-center justify-between gap-2">
                                <Button
                                    variant="outline"
                                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                                    disabled={currentPage <= 1}
                                >
                                    Previous
                                </Button>
                                <span className="text-sm text-muted-foreground">
                                    Page {currentPage} of {lastPage}
                                </span>
                                <Button
                                    variant="outline"
                                    onClick={() => setPage((p) => Math.min(lastPage, p + 1))}
                                    disabled={currentPage >= lastPage}
                                >
                                    Next
                                </Button>
                            </div>
                        ) : null}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AlertPage;