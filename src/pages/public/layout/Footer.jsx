import { useNavigate } from "react-router-dom";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";

const platformLinks = [
    { label: "About", href: "#about" },
    { label: "Features", href: "#features" },
    { label: "How it works", href: "#how" },
    { label: "Testimonials", href: "#testimonials" },
    { label: "FAQ", href: "#faq" },
];

function Footer({ siteName, siteEmail, siteContactNumber }) {
    const navigate = useNavigate();

    return (
        <footer className="border-t bg-background">
            <div className="mx-auto w-full max-w-7xl px-6 py-12">
                <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr]">
                    <div>
                        <div className="flex items-center gap-3">
                            <div className="flex aspect-square size-9 items-center justify-center rounded-lg border bg-card">
                                <img
                                    src="/favicon/favicon-96x96.png"
                                    alt={siteName}
                                    className="size-6 object-contain"
                                />
                            </div>
                            <div className="text-left leading-tight">
                                <div className="font-semibold">{siteName}</div>
                                <div className="text-xs text-muted-foreground">Emergency Alert System</div>
                            </div>
                        </div>
                        <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
                            Keeping the campus informed and safe with timely,
                            role-based emergency communication.
                        </p>
                        <div className="mt-4 flex flex-col gap-1 text-sm text-muted-foreground">
                            <a href={`mailto:${siteEmail}`} className="transition-colors hover:text-foreground">
                                {siteEmail}
                            </a>
                            <a href={`tel:${siteContactNumber}`} className="transition-colors hover:text-foreground">
                                {siteContactNumber}
                            </a>
                        </div>
                    </div>

                    <nav aria-label="Platform links">
                        <div className="text-sm font-medium">Platform</div>
                        <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
                            {platformLinks.map(({ label, href }) => (
                                <li key={href}>
                                    <a href={href} className="transition-colors hover:text-foreground">
                                        {label}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </div>

                <Separator className="my-8" />

                <div className="flex flex-col gap-2 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
                    <span>© {new Date().getFullYear()} {siteName}. All rights reserved.</span>
                    <span>Campus Emergency Alert System</span>
                </div>
            </div>
        </footer>
    );
}

export default Footer;
