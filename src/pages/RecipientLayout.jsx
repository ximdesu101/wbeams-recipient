import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
    Bell,
    LogOut,
    MessageSquare,
    FileText,
    UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "@/components/ui/avatar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import PendingAlertsDialog from "@/pages/alerts/layout/PendingAlert";
import { useRecipientSSEReady } from "@/hooks/sseChannels";
import { cn } from "@/lib/utils";

import ThemeIcon from "@/components/styles/theme/ThemeIcon"
import ThemeSwitch from "@/components/styles/theme/ThemeSwitch"
import ThemeText from "@/components/styles/theme/ThemeText"

function getRecipientUser() {
    try {
        const raw = localStorage.getItem("recipient");
        if (!raw) return null;
        return JSON.parse(raw);
    } catch {
        return null;
    }
}

function getInitials(name, email) {
    if (name && typeof name === "string") {
        const parts = name.trim().split(/\s+/);
        if (parts.length >= 2) {
            return (parts[0][0] + parts[1][0]).toUpperCase();
        }
        return name.slice(0, 2).toUpperCase();
    }
    if (email) return email.slice(0, 2).toUpperCase();
    return "U";
}

const navItems = [
    { to: "/alert", label: "Alerts", icon: Bell },
    { to: "/reports", label: "Reports", icon: FileText },
    { to: "/feedback", label: "Feedback", icon: MessageSquare },
    { to: "/profile", label: "Profile", icon: UserRound },
];

export default function RecipientLayout() {
    const navigate = useNavigate();
    const [loggingOut, setLoggingOut] = useState(false);
    // One multiplexed SSE connection for the whole recipient app
    useRecipientSSEReady(1200);

    const [user, setUser] = useState(getRecipientUser);

    useEffect(() => {
        const syncUser = () => setUser(getRecipientUser());

        window.addEventListener("recipient-profile-updated", syncUser);
        window.addEventListener("storage", syncUser);

        return () => {
            window.removeEventListener("recipient-profile-updated", syncUser);
            window.removeEventListener("storage", syncUser);
        };
    }, []);

    const displayName =
        user?.name ||
        user?.full_name ||
        [user?.first_name, user?.last_name].filter(Boolean).join(" ") ||
        "Recipient";
    const displayEmail = user?.email || "";

    const handleLogout = () => {
        setLoggingOut(true);
        localStorage.removeItem("recipient_token");
        localStorage.removeItem("recipient");
        navigate("/", { replace: true });
    };

    return (
        <div className="flex min-h-svh flex-col bg-background">
            <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
                <div className="relative mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                    <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-white text-sidebar-primary-foreground">
                        <img                                                                                                                   
                            src="/favicon/favicon-96x96.png"                                                                                   
                            alt="NwSSU Alert"                                                                                                  
                            className="size-6 object-contain"                                                                                  
                        />                                                                                                                     
                    </div>                                                                                                                     
                    <div className="grid flex-1 text-left text-sm leading-tight">                                                              
                        <span className="truncate font-semibold">NwSSU Alert</span>                                                            
                        <span className="truncate text-xs text-muted-foreground">Emergency Alert System</span>                                 
                    </div>                                                                                                                     
                    <nav className="pointer-events-none absolute inset-x-0 top-0 hidden h-14 items-center justify-center sm:flex">
                        <div className="pointer-events-auto flex items-center gap-1 overflow-x-auto">
                            {navItems.map(({ to, label, icon: Icon }) => (
                                <NavLink
                                    key={to}
                                    to={to}
                                    className={({ isActive }) =>
                                        cn(
                                            "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                                            isActive
                                                ? "bg-muted text-foreground"
                                                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                                        )
                                    }
                                >
                                    <Icon className="size-4 shrink-0" />
                                    <span>{label}</span>
                                </NavLink>
                            ))}
                        </div>
                    </nav>

                    <div className="relative z-10 flex shrink-0 items-center">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="ghost"
                                    className="h-10 gap-2 px-2 data-[state=open]:bg-muted"
                                >
                                    <Avatar className="size-7">
                                        <AvatarImage
                                            src={user?.photo_url || undefined}
                                            alt={displayName}
                                        />
                                        <AvatarFallback>
                                            {getInitials(displayName, displayEmail)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <span className="hidden max-w-[10rem] truncate text-sm font-medium md:inline">
                                        {displayName}
                                    </span>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="min-w-56">
                                <DropdownMenuLabel className="font-normal">
                                    <div className="flex flex-col gap-0.5">
                                        <span className="text-sm font-medium">{displayName}</span>
                                        {displayEmail ? (
                                            <span className="text-xs text-muted-foreground">
                                                {displayEmail}
                                            </span>
                                        ) : null}
                                    </div>
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                    className="gap-2"
                                    onClick={() => navigate("/profile")}
                                >
                                    <UserRound className="size-4" />
                                    Profile
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                    className="gap-2 cursor-default"
                                    onSelect={(e) => e.preventDefault()}
                                >
                                    <div className="flex w-full items-center justify-between gap-3">
                                        <div className="flex items-center gap-2">
                                            <ThemeIcon />
                                            <ThemeText />
                                        </div>
                                        <ThemeSwitch />
                                    </div>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                    variant="destructive"
                                    className="gap-2"
                                    disabled={loggingOut}
                                    onClick={handleLogout}
                                >
                                    <LogOut className="size-4" />
                                    {loggingOut ? "Signing out…" : "Sign out"}
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>
            </header>

            <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 overflow-y-auto px-4 pb-24 pt-6 sm:px-6 sm:pb-6 sm:pt-6 lg:px-8">
                <PendingAlertsDialog />
                <Outlet />
            </main>

            <nav
                aria-label="Main navigation"
                className="fixed inset-x-0 bottom-0 z-50 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 sm:hidden"
            >
                <div
                    className="mx-auto grid max-w-md grid-cols-4 gap-1 px-2 pt-2"
                    style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
                >
                    {navItems.map(({ to, label, icon: Icon }) => (
                        <NavLink
                            key={to}
                            to={to}
                            className={({ isActive }) =>
                                cn(
                                    "flex flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[11px] font-medium transition-colors",
                                    isActive
                                        ? "text-primary"
                                        : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                                )
                            }
                        >
                            {({ isActive }) => (
                                <>
                                    <span
                                        className={cn(
                                            "flex size-9 items-center justify-center rounded-full transition-colors",
                                            isActive ? "bg-primary/10" : "bg-transparent"
                                        )}
                                    >
                                        <Icon className="size-5 shrink-0" />
                                    </span>
                                    <span>{label}</span>
                                </>
                            )}
                        </NavLink>
                    ))}
                </div>
            </nav>
        </div>
    );
}