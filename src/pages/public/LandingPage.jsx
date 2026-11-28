import useDocumentTitle from "@/hooks/useDocumentTitle";
import { useLandingStats } from "@/hooks/useLandingStats";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { IconSphere } from "@/components/styles/background/IconSphere";
import { Tiles } from "@/components/styles/background/tiles";
import {
    Activity,
    ArrowRight,
    Radio,
    ShieldCheck,
} from "lucide-react";
import About from "./layout/About";
import Features from "./layout/Features";
import HowItWorks from "./layout/HowItWorks";
import Testimonials from "./layout/Testimonials";
import FAQ from "./layout/FAQ";
import Footer from "./layout/Footer";

function Stat({ icon, label, value }) {
    return (
        <div>
            <div className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-muted-foreground">
                {icon}
                {label}
            </div>
            <div className="mt-1 text-2xl font-semibold tracking-tight">{value}</div>
        </div>
    );
}

function LandingPage({ className, ...props }) {
    const { siteName, siteEmail, siteContactNumber } = useSiteSettings();
    const { alertTypes, avgDispatch, deliveryRate } = useLandingStats();
    useDocumentTitle(`${siteName} | Home`);
    const navigate = useNavigate();

    return (
        <>
            {/* Hero Section */}
            <div className={cn("relative min-h-screen overflow-hidden", className)} {...props}>
                {/* Tiles background */}
                <div className="absolute inset-0 z-0">
                    <Tiles rows={50} cols={50} />
                </div>
                <div className="absolute inset-0 bg-muted/80 z-5" />

                {/* Content overlay */}
                <div className="absolute inset-0 flex flex-col z-10">
                    {/* nav */}
                    <header className="relative mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-4">
                        <div className="flex items-center gap-3">
                            <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-white text-sidebar-primary-foreground">
                                <img
                                    src="/favicon/favicon-96x96.png"
                                    alt={siteName}
                                    className="size-6 object-contain"
                                />
                            </div>
                            <div className="grid flex-1 text-left text-sm leading-tight">
                                <span className="truncate font-semibold">{siteName}</span>
                                <span className="truncate text-xs text-muted-foreground">Emergency Alert System</span>
                            </div>
                        </div>
                        <nav className="hidden items-center gap-8 text-sm text-muted-foreground lg:flex">
                            <a href="#about" className="hover:text-foreground transition-colors">
                                About
                            </a>
                            <a href="#features" className="hover:text-foreground transition-colors">
                                Features
                            </a>
                            <a href="#how" className="hover:text-foreground transition-colors">
                                How it works
                            </a>
                            <a href="#testimonials" className="hover:text-foreground transition-colors">
                                Testimonials
                            </a>
                            <a href="#faq" className="hover:text-foreground transition-colors">
                                FAQ
                            </a>
                        </nav>
                        <div className="flex items-center gap-3">
                            <Button variant="outline" onClick={() => navigate("/login")}>
                                Sign in
                            </Button>
                        </div>
                    </header>

                    {/* hero grid */}
                    <section className="relative mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-2 lg:gap-8 flex-1">
                        {/* left */}
                        <div className="relative">
                            <h1 className="text-balance text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
                                {siteName}{" "}
                                <span className="text-destructive">Emergency Alert </span>
                                <span>Platform.</span>
                            </h1>
                            <p className="text-lg leading-relaxed text-muted-foreground sm:text-lg">
                                Keeping the campus informed and safe.
                            </p>
                            <dl className="mt-4 grid max-w-lg grid-cols-3 gap-6 pt-8">
                                <Stat icon={<Radio className="h-4 w-4" />} label="Alert types" value={alertTypes} />
                                <Stat icon={<Activity className="h-4 w-4" />} label="Avg. dispatch" value={avgDispatch} />
                                <Stat icon={<ShieldCheck className="h-4 w-4" />} label="Delivery rate" value={deliveryRate} />
                            </dl>
                            <Button className="mt-10" onClick={() => navigate("/request-access")}>
                                Request access
                                <ArrowRight className="h-4 w-4" />
                            </Button>
                        </div>
                        {/* right — standalone floating 3D icon sphere */}
                        <div className="relative flex h-[520px] items-center justify-center lg:h-[500px]">
                            <IconSphere radius={230} />
                        </div>
                    </section>
                </div>
            </div>

            <About />
            <Features />
            <HowItWorks />
            <Testimonials />
            <FAQ />
            <Footer
                siteName={siteName}
                siteEmail={siteEmail}
                siteContactNumber={siteContactNumber}
            />
        </>
    );
}

export default LandingPage;
