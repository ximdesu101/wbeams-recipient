import { useNavigate } from "react-router-dom";
import { BadgeCheck, BellRing, ClipboardCheck, IdCardLanyard } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import SectionHeading from "./SectionHeading";

const steps = [
    {
        icon: IdCardLanyard,
        title: "Request access",
        description: "Submit your details and confirm your email with a one-time code.",
    },
    {
        icon: BadgeCheck,
        title: "Get verified",
        description: "We match your information against the campus masterlist before activating your account.",
    },
    {
        icon: BellRing,
        title: "Choose your channels",
        description: "Pick in-app, email, and SMS. Use a valid PH mobile number for SMS alerts.",
    },
    {
        icon: ClipboardCheck,
        title: "Stay ready",
        description: "Receive role-based alerts, acknowledge them, and send reports when something happens.",
    },
];

function HowItWorks() {
    const navigate = useNavigate();

    return (
        <section id="how" className="scroll-mt-20 border-t bg-muted/30">
            <div className="mx-auto w-full max-w-7xl px-6 py-20">
                <SectionHeading
                    eyebrow="How it works"
                    title="From sign-up to informed in four simple steps"
                    description="No complicated setup. Verify your identity once, then stay connected to the alerts that matter to you."
                />

                <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {steps.map(({ icon: Icon, title, description }, index) => (
                        <Card key={title} className="h-full">
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <Badge variant="outline" className="tabular-nums">
                                        {String(index + 1).padStart(2, "0")}
                                    </Badge>
                                    <Icon className="size-5 text-destructive" />
                                </div>
                                <CardTitle className="mt-4">{title}</CardTitle>
                                <CardDescription>{description}</CardDescription>
                            </CardHeader>
                        </Card>
                    ))}
                </div>

                <div className="mt-10 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-muted-foreground">
                        Already on the masterlist? Activation takes only a few minutes.
                    </p>
                    <Button variant="outline" onClick={() => navigate("/request-access")}>
                        Get started
                    </Button>
                </div>
            </div>
        </section>
    );
}

export default HowItWorks;
