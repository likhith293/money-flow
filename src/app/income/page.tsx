
"use client";

import * as React from "react";
import { getTransactions, getIncomeByCategory } from "@/lib/data";
import TransactionsTable from "@/components/transactions/transactions-table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import CategoryChart from "@/components/transactions/category-chart";
import IncomeCalendar from "@/components/transactions/income-calendar";
import { SectionHeader } from "@/components/shared/section-header";
import { BarChart2, Calendar, List } from "lucide-react";
import type { Transaction } from "@/lib/types";
import { ExpensesFilter, Filters } from "@/components/expenses/expenses-filter";
import { sub, startOfMonth, subMonths } from "date-fns";

const defaultFilters: Filters = {
    dateRange: 'all',
    category: 'all',
    minAmount: '',
    maxAmount: '',
    sortBy: 'date-desc',
    status: 'all',
};

export default function IncomePage() {
  const [allIncome, setAllIncome] = React.useState<Transaction[]>([]);
  const [incomeByCategory, setIncomeByCategory] = React.useState<{ name: string; value: number; }[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [filters, setFilters] = React.useState<Filters>(defaultFilters);

  const fetchData = async () => {
    setIsLoading(true);
    try {
        const [incomeData, categoryData] = await Promise.all([
            getTransactions({ type: 'income' }),
            getIncomeByCategory(),
        ]);
        setAllIncome(incomeData);
        setIncomeByCategory(categoryData);
    } catch (error) {
        console.error("Failed to fetch income data:", error);
    } finally {
        setIsLoading(false);
    }
  }

  React.useEffect(() => {
    fetchData();
  }, []);

  const hasActiveFilters = React.useMemo(() => {
    return JSON.stringify(filters) !== JSON.stringify(defaultFilters);
  }, [filters]);

  const resetFilters = () => setFilters(defaultFilters);

  const filteredIncome = React.useMemo(() => {
    let filtered = [...allIncome];

    // Date Range
    if (filters.dateRange !== 'all') {
        const now = new Date();
        let startDate: Date;
        if (filters.dateRange === 'this-month') {
            startDate = startOfMonth(now);
        } else if (filters.dateRange === 'last-30-days') {
            startDate = sub(now, { days: 30 });
        } else { // last-3-months
            startDate = subMonths(now, 3);
        }
        filtered = filtered.filter(t => new Date(t.date) >= startDate);
    }

    // Category
    if (filters.category !== 'all') {
        filtered = filtered.filter(t => t.category === filters.category);
    }
    
    // Status
    if (filters.status !== 'all') {
        filtered = filtered.filter(t => t.status === filters.status);
    }

    // Amount
    if (filters.minAmount !== '') {
        filtered = filtered.filter(t => t.amount >= Number(filters.minAmount));
    }
    if (filters.maxAmount !== '') {
        filtered = filtered.filter(t => t.amount <= Number(filters.maxAmount));
    }
    
    // Sort
    filtered.sort((a, b) => {
        switch (filters.sortBy) {
            case 'date-asc': return new Date(a.date).getTime() - new Date(b.date).getTime();
            case 'amount-desc': return b.amount - a.amount;
            case 'amount-asc': return a.amount - b.amount;
            case 'category-asc': return a.category.localeCompare(b.category);
            case 'date-desc':
            default: return new Date(b.date).getTime() - new Date(a.date).getTime();
        }
    });

    return filtered;
  }, [allIncome, filters]);

  return (
    <div className="container mx-auto py-10 space-y-8">
       <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2 space-y-6">
            <div className="space-y-3">
                <SectionHeader 
                    icon={<Calendar className="h-6 w-6 text-primary" />}
                    title="Income Calendar"
                    description="Click a date to add or view income entries."
                />
                <Card>
                    <CardContent className="pt-6">
                        <IncomeCalendar allTransactions={filteredIncome} />
                    </CardContent>
                </Card>
            </div>
            <div className="space-y-3">
                 <SectionHeader 
                    icon={<BarChart2 className="h-6 w-6 text-primary" />}
                    title="Income by Source"
                    description="A breakdown of your income sources."
                />
                <Card>
                    <CardContent className="h-[350px] pt-6">
                        <CategoryChart data={incomeByCategory} type="income" />
                    </CardContent>
                </Card>
            </div>
        </div>
        <div className="lg:col-span-3 space-y-3">
           <SectionHeader 
                icon={<List className="h-6 w-6 text-primary" />}
                title="Income History"
                description="A detailed list of all your income."
            />
             <ExpensesFilter 
                type="income"
                filters={filters} 
                setFilters={setFilters}
                hasActiveFilters={hasActiveFilters}
                resetFilters={resetFilters}
            />
            <TransactionsTable 
                title="Income"
                description={`Showing ${filteredIncome.length} of ${allIncome.length} total income records.`}
                transactions={filteredIncome} 
            />
        </div>
       </div>
    </div>
  );
}
