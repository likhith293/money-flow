import { getTransactions } from "@/lib/data";
import TransactionsTable from "@/components/transactions/transactions-table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import QuickEntryForm from "@/components/dashboard/quick-entry-form";

export default async function IncomePage() {
  const incomeTransactions = await getTransactions({ type: 'income' });

  return (
    <div className="container mx-auto py-10">
       <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2">
            <Card>
                <CardHeader>
                    <CardTitle>Add Income</CardTitle>
                    <CardDescription>Track a new income.</CardDescription>
                </CardHeader>
                <CardContent>
                    <QuickEntryForm type="income" />
                </CardContent>
            </Card>
        </div>
        <div className="lg:col-span-3">
          <TransactionsTable 
            title="Income"
            transactions={incomeTransactions} 
          />
        </div>
       </div>
    </div>
  );
}
