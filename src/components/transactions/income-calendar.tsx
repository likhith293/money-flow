"use client"

import * as React from "react"
import { Calendar } from "@/components/ui/calendar"
import { Transaction } from "@/lib/types";
import { startOfDay, format } from 'date-fns';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import QuickEntryForm from "../dashboard/quick-entry-form";

interface IncomeCalendarProps {
    transactions: Transaction[];
}

// TODO: Replace with dynamic data
const workedButUnpaidDates: Date[] = [
    startOfDay(new Date(new Date().setDate(new Date().getDate() - 4))),
    startOfDay(new Date(new Date().setDate(new Date().getDate() - 5))),
    startOfDay(new Date(new Date().setDate(new Date().getDate() - 6))),
];

export default function IncomeCalendar({ transactions }: IncomeCalendarProps) {
    const [month, setMonth] = React.useState(new Date());
    const [selectedDate, setSelectedDate] = React.useState<Date | undefined>();
    const [isDialogOpen, setDialogOpen] = React.useState(false);

    const incomeDates = React.useMemo(() => {
        return transactions
            .filter(t => t.type === 'income')
            .map(t => startOfDay(new Date(t.date)));
    }, [transactions]);

    const handleDateSelect = (date: Date | undefined) => {
        if (!date) return;
        setSelectedDate(date);
        setDialogOpen(true);
    }
    
    return (
        <div className="w-full">
            <Dialog open={isDialogOpen} onOpenChange={setDialogOpen}>
                <Calendar
                    mode="single"
                    onSelect={handleDateSelect}
                    selected={selectedDate}
                    month={month}
                    onMonthChange={setMonth}
                    className="rounded-md border p-0"
                    classNames={{
                        months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0",
                        month: "space-y-4 w-full",
                        table: "w-full border-collapse space-y-1",
                        head_row: "flex justify-between",
                        row: "flex w-full mt-2 justify-between",
                        day_selected: "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground",
                        day_today: "bg-accent text-accent-foreground",
                    }}
                    modifiers={{
                        paid: incomeDates,
                        worked: workedButUnpaidDates,
                    }}
                    modifiersClassNames={{
                        paid: "bg-primary text-primary-foreground",
                        worked: "bg-primary/20 text-primary",
                    }}
                />
                 <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add Income</DialogTitle>
                    </DialogHeader>
                    {selectedDate && (
                        <QuickEntryForm 
                            type="income" 
                            date={format(selectedDate, 'yyyy-MM-dd')}
                            onSuccess={() => setDialogOpen(false)}
                        />
                    )}
                </DialogContent>
            </Dialog>
        </div>
    )
}
