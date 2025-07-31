import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatCurrency } from "@/lib/utils";

const savingsGoals = [
    {
        name: "Buy Gold",
        targetAmount: 50000,
        savedAmount: 15000,
        dueDate: "December 2024",
    },
    {
        name: "Vacation Fund",
        targetAmount: 100000,
        savedAmount: 75000,
        dueDate: "June 2025",
    }
];

export default function SavingsPage() {
  return (
    <div className="container mx-auto py-10">
      <h2 className="text-3xl font-bold tracking-tight mb-6">Savings Goals</h2>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {savingsGoals.map((goal, index) => (
            <Card key={index}>
                <CardHeader>
                    <CardTitle>{goal.name}</CardTitle>
                    <CardDescription>Due by {goal.dueDate}</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <Progress value={(goal.savedAmount / goal.targetAmount) * 100} />
                        <div className="flex justify-between text-sm text-muted-foreground">
                            <span>{formatCurrency(goal.savedAmount)}</span>
                            <span>{formatCurrency(goal.targetAmount)}</span>
                        </div>
                    </div>
                </CardContent>
            </Card>
        ))}
      </div>
    </div>
  );
}
