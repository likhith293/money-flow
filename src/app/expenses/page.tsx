import { getTransactions } from "@/lib/data";
import TransactionsTable from "@/components/transactions/transactions-table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import QuickEntryForm from "@/components/dashboard/quick-entry-form";

export default async function ExpensesPage() {
  const expenseTransactions = await getTransactions({ type: 'expense' });

  return (
    <div className="container mx-auto py-10">
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2">
            <Card>
                <CardHeader>
                    <CardTitle>Add Expense</CardTitle>
                    <CardDescription>Track a new expense.</CardDescription>
                </CardHeader>
                <CardContent>
                    <QuickEntryForm type="expense" />
                </CardContent>
            </Card>
        </div>
        <div className="lg:col-span-3">
            <TransactionsTable 
                title="Expenses"
                transactions={expenseTransactions} 
            />
        </div>
       </div>
    </div>
  );
}
