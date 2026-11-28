//Alert Helper
export const SEVERITY_VARIANT = {
    low: "secondary",
    medium: "default",
    high: "destructive",
    critical: "destructive",
};

export const timeAgo = (dateString) => {
    const diffMs = Date.now() - new Date(dateString).getTime();
    const minutes = Math.floor(diffMs / 60000);
    if (minutes < 1) return "just now";
    if (minutes < 60) return `${minutes} min${minutes === 1 ? "" : "s"} ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
    const days = Math.floor(hours / 24);
    return `${days} day${days === 1 ? "" : "s"} ago`;
};

//Report Helper
export const urgencies = [
    { value: "low", title: "Low" },
    { value: "medium", title: "Medium" },
    { value: "high", title: "High" },
    { value: "critical", title: "Critical" },
];

export const urgencyStyles = {
    low: {
        option:
            "border-green-200 bg-green-50 text-green-700 hover:border-green-400 hover:bg-green-100 dark:border-green-900 dark:bg-green-950/40 dark:text-green-300 dark:hover:bg-green-900/40",
        selected:
            "border-green-500 bg-green-100 text-green-800 ring-1 ring-green-500 dark:border-green-500 dark:bg-green-900/50 dark:text-green-200",
        radio: "data-checked:border-green-600 data-checked:bg-green-600 [&_span]:bg-white",
        text: "text-green-700 dark:text-green-300",
    },
    medium: {
        option:
            "border-yellow-200 bg-yellow-50 text-yellow-700 hover:border-yellow-400 hover:bg-yellow-100 dark:border-yellow-900 dark:bg-yellow-950/40 dark:text-yellow-300 dark:hover:bg-yellow-900/40",
        selected:
            "border-yellow-500 bg-yellow-100 text-yellow-800 ring-1 ring-yellow-500 dark:border-yellow-500 dark:bg-yellow-900/50 dark:text-yellow-200",
        radio: "data-checked:border-yellow-600 data-checked:bg-yellow-500 [&_span]:bg-white",
        text: "text-yellow-700 dark:text-yellow-300",
    },
    high: {
        option:
            "border-orange-200 bg-orange-50 text-orange-700 hover:border-orange-400 hover:bg-orange-100 dark:border-orange-900 dark:bg-orange-950/40 dark:text-orange-300 dark:hover:bg-orange-900/40",
        selected:
            "border-orange-500 bg-orange-100 text-orange-800 ring-1 ring-orange-500 dark:border-orange-500 dark:bg-orange-900/50 dark:text-orange-200",
        radio: "data-checked:border-orange-600 data-checked:bg-orange-600 [&_span]:bg-white",
        text: "text-orange-700 dark:text-orange-300",
    },
    critical: {
        option:
            "border-red-200 bg-red-50 text-red-700 hover:border-red-400 hover:bg-red-100 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-900/40",
        selected:
            "border-red-500 bg-red-100 text-red-800 ring-1 ring-red-500 dark:border-red-500 dark:bg-red-900/50 dark:text-red-200",
        radio: "data-checked:border-red-600 data-checked:bg-red-600 [&_span]:bg-white",
        text: "text-red-700 dark:text-red-300",
    },
};

export const initialFormState = {
    location: "",
    title: "",
    urgency: "low",
};

export const statusVariant = {
    pending: "secondary",
    approved: "success",
    rejected: "destructive",
};