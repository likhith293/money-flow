import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

interface SummaryCardProps {
  title: string;
  amount: string;
  icon: React.ReactNode;
  description: string;
}

export default function SummaryCard({ title, amount, icon, description }: SummaryCardProps) {
  return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
          {icon}
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{amount}</div>
          <p className="text-xs text-muted-foreground">{description}</p>
        </CardContent>
      </Card>
  );
}
