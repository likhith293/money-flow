import { cn } from "@/lib/utils";

interface SectionHeaderProps {
    icon: React.ReactNode;
    title: string;
    description: string;
    iconBgColor?: string;
}

export function SectionHeader({ icon, title, description, iconBgColor = "bg-primary/10" }: SectionHeaderProps) {
    return (
        <div className="space-y-3">
            <div className="flex items-center gap-4">
                <div className={cn("flex h-12 w-12 items-center justify-center rounded-full", iconBgColor)}>
                    {icon}
                </div>
                <div>
                    <h3 className="text-2xl font-bold tracking-tight">{title}</h3>
                    <p className="text-sm text-gray-400">{description}</p>
                </div>
            </div>
            <div className="h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent"></div>
        </div>
    );
}
