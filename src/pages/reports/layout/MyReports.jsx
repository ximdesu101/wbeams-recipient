import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
    deleteRecipientReport,
    getRecipientReports,
} from "@/services/reportService";
import ReportCard from "./ReportCard";
import ReportSkeleton from "./ReportSkeleton";
import EmptyReports from "./EmptyReports";

const MyReports = () => {
    const queryClient = useQueryClient();
    const [page, setPage] = useState(1);

    const { data, isLoading } = useQuery({
        queryKey: ["recipient-reports", page],
        queryFn: () => getRecipientReports(page),
        placeholderData: (previousData) => previousData,
    });

    const deleteMutation = useMutation({
        mutationFn: (reportId) => deleteRecipientReport(reportId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["recipient-reports"] });
            toast.success("Report deleted successfully.");
        },
        onError: (err) => {
            toast.error(
                err.response?.data?.message ||
                    "Failed to delete report. Please try again."
            );
        },
    });

    const reports = useMemo(() => data?.data ?? [], [data]);
    const currentPage = data?.current_page ?? page;
    const lastPage = data?.last_page ?? 1;

    return (
        <Card>
            <CardHeader>
                <CardTitle>My Reports</CardTitle>
                <CardDescription>Your submitted reports</CardDescription>
            </CardHeader>
            <Separator />
            <CardContent className="grid gap-3">
                {isLoading ? (
                    <ReportSkeleton />
                ) : reports.length === 0 ? (
                    <EmptyReports />
                ) : (
                    <>
                        {reports.map((report) => (
                            <ReportCard
                                key={report.id}
                                report={report}
                                isDeleting={
                                    deleteMutation.isPending &&
                                    deleteMutation.variables === report.id
                                }
                                onDelete={(r) => deleteMutation.mutate(r.id)}
                            />
                        ))}
                        {lastPage > 1 ? (
                            <div className="flex items-center justify-between gap-2 pt-2">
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
                    </>
                )}
            </CardContent>
        </Card>
    );
};

export default MyReports;