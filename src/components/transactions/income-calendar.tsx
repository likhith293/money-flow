"use client"

import * as React from "react"
import { Calendar } from "@/components/ui/calendar"
import { Transaction } from "@/lib/types";
import { startOfDay, format, isEqual } from 'date-fns';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import QuickEntryForm from "../dashboard/quick-entry-form";
import { Separator } from "../ui/separator";
import { formatCurrency, cn } from "@/lib/utils";

interface IncomeCalendarProps {
    allTransactions: Transaction[];
}

export default function IncomeCalendar({ allTransactions }: IncomeCalendarProps) {
    const [month, setMonth] = React.useState(new Date());
    const [selectedDate, setSelectedDate] = React.useState<Date | undefined>();
    const [isDialogOpen, setDialogOpen] = React.useState(false);

    const incomeTransactions = React.useMemo(() => {
        return allTransactions.filter(t => t.type === 'income');
    }, [allTransactions]);

    const { paidDates, workedButUnpaidDates, mixedDates } = React.useMemo(() => {
        const dateStatus: Record<string, Set<Transaction['status']>> = {};
        
        incomeTransactions.forEach(t => {
            const day = startOfDay(new Date(t.date)).toISOString();
            if (!dateStatus[day]) {
                dateStatus[day] = new Set();
            }
            if(t.status) {
                dateStatus[day].add(t.status);
            }
        });

        const paidDates: Date[] = [];
        const workedButUnpaidDates: Date[] = [];
        const mixedDates: Date[] = [];

        Object.entries(dateStatus).forEach(([dateStr, statuses]) => {
            const date = new Date(dateStr);
            if (statuses.has('Paid') && statuses.has('Worked but not paid')) {
                mixedDates.push(date);
            } else if (statuses.has('Paid')) {
                paidDates.push(date);
            } else if (statuses.has('Worked but not paid')) {
                workedButUnpaidDates.push(date);
            }
        });
        
        return { paidDates, workedButUnpaidDates, mixedDates };
    }, [incomeTransactions]);

    const handleDateSelect = (date: Date | undefined) => {
        if (!date) return;
        setSelectedDate(startOfDay(date));
        setDialogOpen(true);
    }

    const entriesForSelectedDate = selectedDate ? incomeTransactions.filter(t => isEqual(startOfDay(new Date(t.date)), selectedDate)) : [];
    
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
                        day: cn(
                            "relative h-9 w-9 p-0 font-normal",
                            "focus-within:relative focus-within:z-20"
                        ),
                        day_selected: "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground",
                        day_today: "bg-accent text-accent-foreground",
                        day_mixed: "day-mixed-gradient",
                    }}
                    modifiers={{
                        paid: paidDates,
                        worked: workedButUnpaidDates,
                        mixed: mixedDates,
                    }}
                    modifiersClassNames={{
                        paid: "bg-primary/80 text-primary-foreground",
                        worked: "bg-primary/20",
                        mixed: "day-mixed-gradient text-primary-foreground",
                    }}
                />
                 <DialogContent className="max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Income for {selectedDate ? format(selectedDate, 'PPP') : '...'}</DialogTitle>
                         <DialogDescription>
                            {entriesForSelectedDate.length > 0 ? 'View existing entries or add a new one.' : 'Add a new income entry for this date.'}
                        </DialogDescription>
                    </DialogHeader>

                    {entriesForSelectedDate.length > 0 && (
                        <div className="space-y-4">
                            <h4 className="font-semibold text-sm">Existing Entries:</h4>
                             <div className="space-y-2">
                                {entriesForSelectedDate.map(entry => (
                                    <div key={entry.id} className="flex justify-between items-center text-sm p-2 rounded-md bg-muted/50">
                                        <div>
                                            <p className="font-medium">{entry.category}</p>
                                            <p className="text-xs text-muted-foreground">{entry.notes || 'No notes'}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className={cn("font-semibold", entry.status === 'Paid' ? 'text-green-500' : 'text-yellow-500')}>{formatCurrency(entry.amount)}</p>
                                            <p className="text-xs text-muted-foreground">{entry.status}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <Separator />
                        </div>
                    )}
                    
                    {selectedDate && (
                         <div>
                            <h4 className="font-semibold text-sm mb-2">Add New Entry:</h4>
                            <QuickEntryForm 
                                type="income" 
                                date={format(selectedDate, 'yyyy-MM-dd')}
                                onSuccess={() => {
                                    setDialogOpen(false);
                                    setSelectedDate(undefined);
                                }}
                            />
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    )
}
