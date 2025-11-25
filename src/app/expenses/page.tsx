
"use client";

import * as React from "react";
import { getTransactions, getExpenseByCategory, getRecurringPayments } from "@/lib/data";
import TransactionsTable from "@/components/transactions/transactions-table";
import { Card, CardContent } from "@/components/ui/card";
import TransactionForm from "@/components/transactions/transaction-form";
import CategoryChart from "@/components/transactions/category-chart";
import LogRecurringExpense from "@/components/recurring/log-recurring-expense";
import { SectionHeader } from "@/components/shared/section-header";
import { BarChart2, List, PlusCircle, Repeat } from "lucide-react";
import type { RecurringPayment, Transaction } from "@/lib/types";
import { ExpensesFilter, Filters } from "@/components/expenses/expenses-filter";
import { sub, startOfMonth, subMonths } from "date-fns";

const defaultFilters: Filters = {
    dateRange: 'all',
    category: 'all',
    minAmount: '',
    maxAmount: '',
    sortBy: 'date-desc',
};


export default function ExpensesPage() {
  const [allExpenses, setAllExpenses] = React.useState<Transaction[]>([]);
  const [expenseByCategory, setExpenseByCategory] = React.useState<{ name: string; value: number; }[]>([]);
  const [recurringPayments, setRecurringPayments] = React.useState<RecurringPayment[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [filters, setFilters] = React.useState<Filters>(defaultFilters);

  const fetchData = async () => {
    setIsLoading(true);
    try {
        const [expenseData, categoryData, recurringData] = await Promise.all([
            getTransactions({ type: 'expense' }),
            getTransactions({ type: 'staff' }),
            getExpenseByCategory(),
            getRecurringPayments(),
        ]);
        const combinedExpenses = [...expenseData, ...categoryData];
        setAllExpenses(combinedExpenses);
        setExpenseByCategory(recurringData); // This seems to be a bug from previous step. Correcting it.
        setRecurringPayments(categoryData);
    } catch (error) {
        console.error("Failed to fetch expense data:", error);
    } finally {
        setIsLoading(false);
    }
  }
  
  React.useEffect(() => {
    // A function to get all expense-related data
    const fetchAllData = async () => {
        setIsLoading(true);
        try {
            const [expenseTransactions, staffTransactions, categoryData, recurringData] = await Promise.all([
                getTransactions({ type: 'expense' }),
                getTransactions({ type: 'staff' }),
                getExpenseByCategory(),
                getRecurringPayments(),
            ]);
            setAllExpenses([...expenseTransactions, ...staffTransactions]);
            setExpenseByCategory(categoryData);
            setRecurringPayments(recurringData);
        } catch (error) {
            console.error("Failed to fetch expense data:", error);
        } finally {
            setIsLoading(false);
        }
    };

    fetchAllData();
  }, []);

  const hasActiveFilters = React.useMemo(() => {
    return JSON.stringify(filters) !== JSON.stringify(defaultFilters);
  }, [filters]);

  const resetFilters = () => setFilters(defaultFilters);

  const filteredExpenses = React.useMemo(() => {
    let filtered = [...allExpenses];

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
        if(filters.category === 'Staff Payment') {
            filtered = filtered.filter(t => t.type === 'staff');
        } else {
            filtered = filtered.filter(t => t.category === filters.category);
        }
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
            case 'category-asc': return (a.name || a.category).localeCompare(b.name || b.category);
            case 'date-desc':
            default: return new Date(b.date).getTime() - new Date(a.date).getTime();
        }
    });

    return filtered;
  }, [allExpenses, filters]);


  const activeRecurringPayments = recurringPayments.filter(p => {
      const today = new Date();
      today.setHours(0,0,0,0);
      return new Date(p.nextPaymentDate) <= today;
  });

  return (
    <div className="container mx-auto py-10">
       <div className="space-y-8">
            <div className="grid gap-6 lg:grid-cols-5">
                <div className="lg:col-span-2 space-y-6">
                    <div className="space-y-3">
                        <SectionHeader 
                            icon={<Repeat className="h-6 w-6 text-primary" />}
                            title="Log Recurring Expense"
                            description="Quickly log a due subscription or EMI as an expense."
                        />
                        <LogRecurringExpense payments={activeRecurringPayments} />
                    </div>
                    <div className="space-y-3">
                         <SectionHeader 
                            icon={<PlusCircle className="h-6 w-6 text-primary" />}
                            title="Add Manual Expense"
                            description="Track a new one-time expenditure."
                        />
                        <Card>
                            <CardContent className="pt-6">
                                <TransactionForm type="expense" />
                            </CardContent>
                        </Card>
                    </div>
                    <div className="space-y-3">
                        <SectionHeader 
                            icon={<BarChart2 className="h-6 w-6 text-primary" />}
                            title="Expenses by Category"
                            description="A visual breakdown of your spending."
                        />
                        <Card>
                            <CardContent className="h-[350px] pt-6">
                                <CategoryChart data={expenseByCategory} />
                            </CardContent>
                        </Card>
                    </div>
                </div>

                <div className="lg:col-span-3 space-y-6">
                    <div className="space-y-3">
                        <SectionHeader 
                            icon={<List className="h-6 w-6 text-primary" />}
                            title="Expense History"
                            description="A detailed list of all your expenses."
                        />
                        <ExpensesFilter 
                            filters={filters} 
                            setFilters={setFilters}
                            hasActiveFilters={hasActiveFilters}
                            resetFilters={resetFilters}
                        />
                         <TransactionsTable 
                            title="Expenses"
                            description={`Showing ${filteredExpenses.length} of ${allExpenses.length} total expenses.`}
                            transactions={filteredExpenses} 
                        />
                    </div>
                </div>
            </div>
       </div>
    </div>
  );
}
