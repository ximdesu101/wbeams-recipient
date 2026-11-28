import { CircleCheckBig, ClipboardCheck, MessageSquareText, Radio, Smartphone, Users } from "lucide-react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import SectionHeading from "./SectionHeading";

const features = [
    {
        icon: Radio,
        title: "Real-time alerts",
        description: "Live in-app updates arrive as soon as an operator sends an advisory.",
    },
    {
        icon: Smartphone,
        title: "Multi-channel delivery",
        description: "Choose in-app, email, and SMS so critical notices reach you where you are.",
    },
    {
        icon: Users,
        title: "Role-based targeting",
        description: "Students, faculty, and staff receive the alerts relevant to them.",
    },
    {
        icon: ClipboardCheck,
        title: "Incident reporting",
        description: "Submit a report with details, location, and photos from any device.",
    },
    {
        icon: CircleCheckBig,
        title: "Clear acknowledgements",
        description: "Mark alerts as read so responders know who has already seen a notice.",
    },
    {
        icon: MessageSquareText,
        title: "Continuous feedback",
        description: "Rate operator responses and share ideas to improve the system.",
    },
];

function Features() {
    return (
        <section id="features" className="scroll-mt-20 border-t bg-background">
            <div className="mx-auto w-full max-w-7xl px-6 py-20">
                <SectionHeading
                    eyebrow="Features"
                    title="Everything you need to stay informed and act"
                    description="One place for alerts, reports, and feedback designed around the way campus safety actually works."
                />

                <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {features.map(({ icon: Icon, title, description }) => (
                        <Card key={title} className="transition-colors hover:bg-muted/40">
                            <CardHeader>
                                <div className="mb-3 flex size-10 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
                                    <Icon className="size-5" />
                                </div>
                                <CardTitle>{title}</CardTitle>
                                <CardDescription>{description}</CardDescription>
                            </CardHeader>
                        </Card>
                    ))}
                </div>
            </div>
        </section>
    );
}

export default Features;
