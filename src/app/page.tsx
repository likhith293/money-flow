
'use client';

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
import { Scale, TrendingUp, TrendingDown, HandCoins, Landmark } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import MonthlySummaryChart from "@/components/dashboard/monthly-summary-chart";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

interface SummaryData {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  totalLent: number;
  totalBorrowed: number;
}

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [recentTransactions, setRecentTransactions] = useState<any[] | null>(null);
  const [monthlySummary, setMonthlySummary] = useState<any[] | null>(null);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);
  
  useEffect(() => {
    if (user) {
      const fetchData = async () => {
        setDataLoading(true);
        const [summaryData, transactionsData, monthlySummaryData] = await Promise.all([
          getSummary(),
          getTransactions({ limit: 5 }),
          getMonthlySummary()
        ]);
        setSummary(summaryData);
        setRecentTransactions(transactionsData);
        setMonthlySummary(monthlySummaryData);
        setDataLoading(false);
      }
      fetchData();
    }
  }, [user]);

  if (loading || dataLoading || !summary || !recentTransactions || !monthlySummary) {
    return (
        <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
          <Skeleton className="h-8 w-48" />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Skeleton className="h-[450px]" />
            <Skeleton className="h-[450px]" />
          </div>
        </div>
    )
  }


  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <SummaryCard 
          title="Balance" 
          amount={formatCurrency(summary.balance)} 
          icon={<Scale className="h-4 w-4 text-muted-foreground" />} 
          description="Your current financial balance."
        />
        <SummaryCard 
          title="Total Income" 
          amount={formatCurrency(summary.totalIncome)} 
          icon={<TrendingUp className="h-4 w-4 text-muted-foreground" />} 
          description="Total income received."
        />
        <SummaryCard 
          title="Total Expenses" 
          amount={formatCurrency(summary.totalExpenses)} 
          icon={<TrendingDown className="h-4 w-4 text-muted-foreground" />}
          description="Total expenses paid."
        />
         <SummaryCard 
          title="Total Lent" 
          amount={formatCurrency(summary.totalLent)} 
          icon={<HandCoins className="h-4 w-4 text-muted-foreground" />}
          description="Total money currently lent out."
        />
         <SummaryCard 
          title="Total Borrowed" 
          amount={formatCurrency(summary.totalBorrowed)} 
          icon={<Landmark className="h-4 w-4 text-muted-foreground" />}
          description="Total money currently borrowed."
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
  )
}
