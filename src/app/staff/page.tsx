
"use client";

import * as React from "react";
import { getTransactions } from "@/lib/data";
import TransactionsTable from "@/components/transactions/transactions-table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { SectionHeader } from "@/components/shared/section-header";
import { List, PlusCircle } from "lucide-react";
import type { Transaction } from "@/lib/types";
import StaffPaymentForm from "@/components/staff/staff-payment-form";
import { ExpensesFilter, Filters } from "@/components/expenses/expenses-filter";
import { sub, startOfMonth, subMonths } from "date-fns";

const defaultFilters: Filters = {
    dateRange: 'all',
    category: 'all', // Represents staff name in this context
    minAmount: '',
    maxAmount: '',
    sortBy: 'date-desc',
    status: 'all',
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

    // Staff Name (using category filter)
    if (filters.category !== 'all') {
        filtered = filtered.filter(t => t.name === filters.category);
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
            case 'category-asc': return (a.name || '').localeCompare(b.name || '');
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
                            title="Add Staff Work Record"
                            description="Log hours and payments for staff members."
                        />
                        <Card>
                            <CardHeader>
                                <CardTitle>New Work Record</CardTitle>
                                <CardDescription>Enter details about work done by a staff member. You can mark it as paid later.</CardDescription>
                            </CardHeader>
                            <CardContent className="pt-6">
                                <StaffPaymentForm existingNames={existingNames} onSuccess={fetchData}/>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                <div className="lg:col-span-3 space-y-6">
                    <div className="space-y-3">
                        <SectionHeader 
                            icon={<List className="h-6 w-6 text-primary" />}
                            title="Staff Payment History"
                            description="A detailed list of all staff work records and payments."
                        />
                         <ExpensesFilter 
                            type="staff"
                            filters={filters} 
                            setFilters={setFilters}
                            hasActiveFilters={hasActiveFilters}
                            resetFilters={resetFilters}
                            staffNames={existingNames}
                        />
                         <TransactionsTable 
                            title="Staff Payments"
                            description={`Showing ${filteredStaffPayments.length} of ${allStaffPayments.length} total records.`}
                            transactions={filteredStaffPayments} 
                        />
                    </div>
                </div>
            </div>
       </div>
    </div>
  );
}
