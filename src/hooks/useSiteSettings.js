import { useQuery } from "@tanstack/react-query";
import { getPublicSiteSettings } from "@/services/siteSettingsService";

const DEFAULT_SITE_SETTINGS = {
    site_name: "NwSSU Alerts",
    site_email: "Wbeams@gmail.com",
    site_contact_number: "09123456789",
};

export const useSiteSettings = () => {
    const { data } = useQuery({
        queryKey: ["public", "site-settings"],
        queryFn: getPublicSiteSettings,
        staleTime: 5 * 60 * 1000,
        retry: 1,
    });

    return {
        siteName: data?.site_name ?? DEFAULT_SITE_SETTINGS.site_name,
        siteEmail: data?.site_email ?? DEFAULT_SITE_SETTINGS.site_email,
        siteContactNumber: data?.site_contact_number ?? DEFAULT_SITE_SETTINGS.site_contact_number,
    };
};
