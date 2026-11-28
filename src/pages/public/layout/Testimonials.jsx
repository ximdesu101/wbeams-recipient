import { Quote } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { useTestimonials } from "@/hooks/useTestimonials";
import StarRating from "@/pages/feedback/layout/StarRating";
import SectionHeading from "./SectionHeading";

const sampleTestimonials = [
    {
        quote: "I got the advisory on my phone before I even opened the app. It made the campus notice feel immediate.",
        initials: "S",
        role: "Student, NwSSU SJC",
    },
    {
        quote: "Being able to attach photos and a location to a report removes the guesswork for responders.",
        initials: "F",
        role: "Faculty member, NwSSU SJC",
    },
    {
        quote: "The acknowledgement status gives our team a clear picture of who has already seen an alert.",
        initials: "T",
        role: "Staff member, NwSSU SJC",
    },
];

const roleLabels = {
    student: "Student, NwSSU SJC",
    faculty: "Faculty member, NwSSU SJC",
    staff: "Staff member, NwSSU SJC",
};

const fallbackCards = sampleTestimonials.map((item, index) => ({
    ...item,
    id: `sample-${index}`,
    rating: null,
}));

const toCard = (item) => ({
    id: `${item.type}-${item.id}`,
    quote: item.comment,
    initials: (item.role || "s").charAt(0).toUpperCase(),
    role: roleLabels[item.role] ?? "NwSSU SJC",
    rating: item.rating,
});

function Testimonials() {
    const featured = useTestimonials();
    const hasFeatured = featured.length > 0;
    const testimonials = hasFeatured ? featured.map(toCard) : fallbackCards;

    return (
        <section id="testimonials" className="scroll-mt-20 border-t bg-background">
            <div className="mx-auto w-full max-w-7xl px-6 py-20">
                <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
                    <SectionHeading
                        eyebrow="Testimonials"
                        title="Trusted by the people it is built for"
                        description="A few perspectives from across the NwSSU San Jose City community."
                    />
                    {!hasFeatured && (
                        <Badge variant="outline" className="w-fit shrink-0 text-xs">
                            Sample quotes — replace with verified testimonials
                        </Badge>
                    )}
                </div>

                <div className="mt-12 grid gap-5 md:grid-cols-3">
                    {testimonials.map(({ id, quote, initials, role, rating }) => (
                        <Card key={id} className="h-full">
                            <CardContent className="flex h-full flex-col gap-6">
                                {rating != null && <StarRating value={rating} readOnly size="sm" />}
                                <Quote className="size-6 text-destructive/70" />
                                <p className="text-sm leading-relaxed text-foreground">“{quote}”</p>
                            </CardContent>
                            <CardFooter className="gap-3">
                                <Avatar size="lg">
                                    <AvatarFallback>{initials}</AvatarFallback>
                                </Avatar>
                                <div className="text-sm">
                                    <div className="font-medium">Anonymous</div>
                                    <div className="text-xs text-muted-foreground">{role}</div>
                                </div>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            </div>
        </section>
    );
}

export default Testimonials;
