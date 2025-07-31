import { getAggregatedLoans, getSummary } from "@/lib/data";
import LentForm from "@/components/lent/lent-form";
import LentTable from "@/components/lent/lent-table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import SummaryCard from "@/components/dashboard/summary-card";
import { formatCurrency } from "@/lib/utils";
import { Scale } from "lucide-react";

export default async function LentPage() {
  const loans = await getAggregatedLoans();
  const summary = await getSummary();
  const existingNames = Array.from(new Set(loans.map(l => l.name)));

  return (
    <div className="container mx-auto py-10">
       <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2 space-y-6">
            <SummaryCard 
              title="Current Balance" 
              amount={formatCurrency(summary.balance)} 
              icon={<Scale className="h-4 w-4 text-muted-foreground" />} 
              description="Your available funds to lend."
            />
            <Card>
                <CardHeader>
                    <CardTitle>Add Lent Money</CardTitle>
                    <CardDescription>Track money you have lent to others.</CardDescription>
                </CardHeader>
                <CardContent>
                    <LentForm existingNames={existingNames}/>
                </CardContent>
            </Card>
        </div>
        <div className="lg:col-span-3">
            <LentTable loans={loans} />
        </div>
       </div>
    </div>
  );
}
