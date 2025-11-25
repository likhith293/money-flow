
"use client";

import * as React from "react";
import { getTransactions } from "@/lib/data";
import TransactionsTable from "@/components/transactions/transactions-table";
import { Card, CardContent } from "@/components/ui/card";
import { SectionHeader } from "@/components/shared/section-header";
import { List, PlusCircle } from "lucide-react";
import type { Transaction } from "@/lib/types";
import StaffPaymentForm from "@/components/staff/staff-payment-form";

export default function StaffPage() {
  const [allStaffPayments, setAllStaffPayments] = React.useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  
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
                            description={`Showing ${allStaffPayments.length} of ${allStaffPayments.length} total payments.`}
                            transactions={allStaffPayments} 
                        />
                    </div>
                </div>
            </div>
       </div>
    </div>
  );
}
