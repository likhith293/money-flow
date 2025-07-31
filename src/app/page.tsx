import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { getTransactions, getSummary, getMonthlySummary } from "@/lib/data";
import SummaryCard from "@/components/dashboard/summary-card";
import RecentTransactions from "@/components/dashboard/recent-transactions";
import { Scale, TrendingUp, TrendingDown } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import MonthlySummaryChart from "@/components/dashboard/monthly-summary-chart";
import QuickEntryForm from "@/components/dashboard/quick-entry-form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default async function DashboardPage() {
  const { totalIncome, totalExpenses, balance } = await getSummary();
  const recentTransactions = await getTransactions({ limit: 5 });
  const monthlySummary = await getMonthlySummary();

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <SummaryCard 
          title="Total Income" 
          amount={formatCurrency(totalIncome)} 
          icon={<TrendingUp className="h-4 w-4 text-muted-foreground" />} 
          description="Total income received."
        />
        <SummaryCard 
          title="Total Expenses" 
          amount={formatCurrency(totalExpenses)} 
          icon={<TrendingDown className="h-4 w-4 text-muted-foreground" />}
          description="Total expenses paid."
        />
        <SummaryCard 
          title="Balance" 
          amount={formatCurrency(balance)} 
          icon={<Scale className="h-4 w-4 text-muted-foreground" />} 
          description="Your current financial balance."
        />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Monthly Summary</CardTitle>
            <CardDescription>
              Income and expenses over the last 30 days.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[350px]">
            <MonthlySummaryChart data={monthlySummary} />
          </CardContent>
        </Card>
        <div className="space-y-4">
            <Card>
                <CardHeader>
                    <CardTitle>Quick Entry</CardTitle>
                    <CardDescription>
                        Quickly add a new income or expense transaction.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Tabs defaultValue="income">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="income">Income</TabsTrigger>
                            <TabsTrigger value="expense">Expense</TabsTrigger>
                        </TabsList>
                        <TabsContent value="income">
                            <QuickEntryForm type="income" />
                        </TabsContent>
                        <TabsContent value="expense">
                            <QuickEntryForm type="expense" />
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Recent Transactions</CardTitle>
                    <CardDescription>
                    Your 5 most recent transactions.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <RecentTransactions transactions={recentTransactions} />
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  )
}
