import { getRecurringPayments, getRecurringPaymentsByCategory } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import RecurringPaymentsTable from "@/components/recurring/recurring-table";
import RecurringRadarChart from "@/components/recurring/recurring-radar-chart";

export default async function RecurringPage() {
  const payments = await getRecurringPayments();
  const categoryData = await getRecurringPaymentsByCategory();

  return (
    <div className="container mx-auto py-10">
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3 space-y-6">
           <RecurringPaymentsTable payments={payments} />
        </div>
        <div className="lg:col-span-2">
            <Card>
                <CardHeader>
                    <CardTitle>Annual Spend by Category</CardTitle>
                    <CardDescription>Visual breakdown of your recurring payments.</CardDescription>
                </CardHeader>
                <CardContent className="h-[400px]">
                    <RecurringRadarChart data={categoryData} />
                </CardContent>
            </Card>
        </div>
       </div>
    </div>
  );
}
