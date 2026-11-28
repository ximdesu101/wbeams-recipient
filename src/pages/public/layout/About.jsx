import { useNavigate } from "react-router-dom";
import { BadgeCheck, MessageSquareText, ShieldCheck, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import SectionHeading from "./SectionHeading";

const commitments = [
    {
        icon: ShieldCheck,
        title: "Verified community",
        description: "Accounts are matched against the campus masterlist and confirmed by email.",
    },
    {
        icon: Users,
        title: "Role-based delivery",
        description: "Advisories reach the student, faculty, and staff groups they concern.",
    },
    {
        icon: MessageSquareText,
        title: "Two-way communication",
        description: "Acknowledge alerts, submit reports, and share feedback with operators.",
    },
];

function About() {
    const navigate = useNavigate();

    return (
        <section id="about" className="scroll-mt-20 border-t bg-muted/30">
            <div className="mx-auto grid w-full max-w-7xl gap-12 px-6 py-20 lg:grid-cols-2 lg:items-center">
                <div>
                    <SectionHeading
                        eyebrow="About NwSSU Alerts"
                        title="A safer campus starts with clearer, faster communication."
                        description="NwSSU Alerts is the emergency alert channel of NwSSU San Jorge Campus. It connects verified students, faculty, and staff with timely advisories from campus operators in the app, by email, and by SMS."
                    />
                    <Button variant="outline"  className="mt-8" onClick={() => navigate("/request-access")}>
                        Request access
                    </Button>
                </div>

                <Card className="h-full">
                    <CardHeader>
                        <CardTitle className="text-lg">Built around three commitments</CardTitle>
                        <CardDescription>
                            Every part of the system is designed to make campus safety information
                            trustworthy and actionable.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-5">
                        {commitments.map(({ icon: Icon, title, description }, index) => (
                            <div key={title}>
                                {index > 0 ? <Separator className="mb-5" /> : null}
                                <div className="flex gap-4">
                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
                                        <Icon className="size-4" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2 font-medium">
                                            {title}
                                            {index === 0 ? (
                                                <BadgeCheck className="size-4 text-muted-foreground" />
                                            ) : null}
                                        </div>
                                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                                            {description}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>
        </section>
    );
}

export default About;
