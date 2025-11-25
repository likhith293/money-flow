
"use client";

import * as React from "react";
import { getTransactions, getExpenseByCategory } from "@/lib/data";
import TransactionsTable from "@/components/transactions/transactions-table";
import { Card, CardContent } from "@/components/ui/card";
import { SectionHeader } from "@/components/shared/section-header";
import { List, PlusCircle, Users } from "lucide-react";
import type { Transaction } from "@/lib/types";
import { ExpensesFilter, Filters } from "@/components/expenses/expenses-filter";
import { sub, startOfMonth, subMonths } from "date-fns";
import StaffPaymentForm from "@/components/staff/staff-payment-form";

const defaultFilters: Filters = {
    dateRange: 'all',
    category: 'all',
    minAmount: '',
    maxAmount: '',
    sortBy: 'date-desc',
};


export default function StaffPage() {
  const [allStaffPayments, setAllStaffPayments] = React.useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [filters, setFilters] = React.useState<Filters>(defaultFilters);

  const fetchData = async () => {
    setIsLoading(true);
    try {
        const staffData = await getTransactions({ type: 'staff' });
        setAllStaffPayments(staffData);
    } catch (error) {
        console.error("Failed to fetch staff payment data:", error);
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

  const filteredStaffPayments = React.useMemo(() => {
    let filtered = [...allStaffPayments];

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
            case 'date-asc': return new Date(a.date).getTime() - new Date(a.date).getTime();
            case 'amount-desc': return b.amount - a.amount;
            case 'amount-asc': return a.amount - b.amount;
            case 'category-asc': return (a.name || '').localeCompare(b.name || ''); // Sort by name for staff
            case 'date-desc':
            default: return new Date(b.date).getTime() - new Date(a.date).getTime();
        }
    });

    return filtered;
  }, [allStaffPayments, filters]);

  const existingNames = Array.from(new Set(allStaffPayments.map(p => p.name).filter(Boolean))) as string[];

  return (
    <div className="container mx-auto py-10">
       <div className="space-y-8">
            <div className="grid gap-6 lg:grid-cols-5">
                <div className="lg:col-span-2 space-y-6">
                    <div className="space-y-3">
                         <SectionHeader 
                            icon={<PlusCircle className="h-6 w-6 text-primary" />}
                            title="Add Staff Payment"
                            description="Record a payment made to a staff member."
                        />
                        <Card>
                            <CardContent className="pt-6">
                                <StaffPaymentForm existingNames={existingNames} />
                            </CardContent>
                        </Card>
                    </div>
                </div>

                <div className="lg:col-span-3 space-y-6">
                    <div className="space-y-3">
                        <SectionHeader 
                            icon={<List className="h-6 w-6 text-primary" />}
                            title="Staff Payment History"
                            description="A detailed list of all your staff payments."
                        />
                         <TransactionsTable 
                            title="Staff Payments"
                            description={`Showing ${filteredStaffPayments.length} of ${allStaffPayments.length} total payments.`}
                            transactions={filteredStaffPayments} 
                        />
                    </div>
                </div>
            </div>
       </div>
    </div>
  );
}
