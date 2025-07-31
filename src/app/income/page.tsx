import { getTransactions, getIncomeByCategory } from "@/lib/data";
import TransactionsTable from "@/components/transactions/transactions-table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import CategoryChart from "@/components/transactions/category-chart";
import IncomeCalendar from "@/components/transactions/income-calendar";

export default async function IncomePage() {
  const incomeTransactions = await getTransactions({ type: 'income' });
  const incomeByCategory = await getIncomeByCategory();

  return (
    <div className="container mx-auto py-10">
       <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Income Calendar</CardTitle>
                    <CardDescription>Click a date to add or view income entries.</CardDescription>
                </CardHeader>
                <CardContent>
                   <IncomeCalendar allTransactions={incomeTransactions} />
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Income by Source</CardTitle>
                    <CardDescription>A breakdown of your income sources.</CardDescription>
                </CardHeader>
                <CardContent className="h-[350px]">
                    <CategoryChart data={incomeByCategory} />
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
