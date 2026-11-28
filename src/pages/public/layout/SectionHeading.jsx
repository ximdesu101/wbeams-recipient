import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

function SectionHeading({ eyebrow, title, description, align = "left", className }) {
    const centered = align === "center";

    return (
        <div className={cn(centered ? "mx-auto max-w-2xl text-center" : "max-w-2xl", className)}>
            {eyebrow ? (
                <Badge variant="outline" className="mb-4 text-xs uppercase tracking-wider">
                    {eyebrow}
                </Badge>
            ) : null}
            <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
                {title}
            </h2>
            {description ? (
                <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                    {description}
                </p>
            ) : null}
        </div>
    );
}

export default SectionHeading;
