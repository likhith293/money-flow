import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { getTransactions, getSummary, getMonthlySummary } from "@/lib/data";
import SummaryCard from "@/components/dashboard/summary-card";
import QuickEntryForm from "@/components/dashboard/quick-entry-form";
import RecentTransactions from "@/components/dashboard/recent-transactions";
import { Scale, TrendingUp, TrendingDown } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import MonthlySummaryChart from "@/components/dashboard/monthly-summary-chart";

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
      <div className="grid gap-4 md:grid-cols-1">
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
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Quick Entry</CardTitle>
            <CardDescription>
              Quickly add a new income or expense entry.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <QuickEntryForm />
          </CardContent>
        </Card>
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Recent Transactions</CardTitle>
            <CardDescription>
              Your most recent income and expense transactions.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RecentTransactions transactions={recentTransactions} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
