import { useNavigate } from "react-router-dom";
import { ChevronDown, CircleHelp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import SectionHeading from "./SectionHeading";

const faqs = [
    {
        question: "Who can receive alerts?",
        answer: "Registered and verified students, faculty, and staff of NwSSU San Jose City. Access is checked against the campus masterlist before an account is activated.",
    },
    {
        question: "How do I activate my account?",
        answer: "Request access, confirm your email with the six-digit code, then complete registration using the details on your masterlist entry.",
    },
    {
        question: "Which notification channels are available?",
        answer: "In-app, email, and SMS. SMS needs a valid Philippine mobile number in 09xxxxxxxxx or 639xxxxxxxxx format.",
    },
    {
        question: "What should I do if I don’t receive an SMS?",
        answer: "Check the contact number on your profile and make sure it uses a valid Philippine format. Delivery can also depend on your carrier and the SMS provider.",
    },
    {
        question: "Can I report an incident?",
        answer: "Yes. Signed-in recipients can submit a report with details, a location, and photo attachments from the Reports page.",
    },
    {
        question: "How do I know an alert has been seen?",
        answer: "You can mark an alert as read in the app. That acknowledgement is recorded so responders can see who has already received the notice.",
    },
];

function FAQ() {
    const navigate = useNavigate();

    return (
        <section id="faq" className="scroll-mt-20 border-t bg-muted/30">
            <div className="mx-auto w-full max-w-7xl px-6 py-20">
                <SectionHeading
                    align="center"
                    eyebrow="FAQ"
                    title="Frequently asked questions"
                    description="Quick answers about access, notifications, and how to use the system."
                />

                <div className="mx-auto mt-12 max-w-3xl space-y-3">
                    {faqs.map(({ question, answer }) => (
                        <Card key={question} className="gap-0 py-0">
                            <details className="group">
                                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-medium [&::-webkit-details-marker]:hidden">
                                    <span>{question}</span>
                                    <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
                                </summary>
                                <CardContent className="pb-5 text-sm leading-relaxed text-muted-foreground">
                                    {answer}
                                </CardContent>
                            </details>
                        </Card>
                    ))}
                </div>

                <div className="mx-auto mt-10 flex max-w-3xl items-center gap-4 rounded-xl border bg-card px-5 py-4">
                    <CircleHelp className="size-5 shrink-0 text-destructive" />
                    <p className="flex-1 text-sm text-muted-foreground">
                        Still need help? Request access and make sure your contact details are up to date.
                    </p>
                    <Button variant="outline" size="sm" onClick={() => navigate("/request-access")}>
                        Request access
                    </Button>
                </div>
            </div>
        </section>
    );
}

export default FAQ;
