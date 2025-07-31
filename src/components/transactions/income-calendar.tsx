"use client"

import * as React from "react"
import { Calendar } from "@/components/ui/calendar"
import { Transaction } from "@/lib/types";
import { startOfDay } from 'date-fns';

interface IncomeCalendarProps {
    transactions: Transaction[];
}

// TODO: Replace with dynamic data
const workedButUnpaidDates: Date[] = [
    new Date(new Date().setDate(new Date().getDate() - 4)),
    new Date(new Date().setDate(new Date().getDate() - 5)),
    new Date(new Date().setDate(new Date().getDate() - 6)),
];

export default function IncomeCalendar({ transactions }: IncomeCalendarProps) {
    const [month, setMonth] = React.useState(new Date());

    const incomeDates = React.useMemo(() => {
        return transactions
            .filter(t => t.type === 'income')
            .map(t => startOfDay(new Date(t.date)));
    }, [transactions]);
    
    return (
        <div className="w-full">
            <Calendar
                mode="multiple"
                selected={incomeDates}
                month={month}
                onMonthChange={setMonth}
                className="rounded-md border p-0"
                classNames={{
                    months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0",
                    month: "space-y-4 w-full",
                    table: "w-full border-collapse space-y-1",
                    head_row: "flex justify-between",
                    row: "flex w-full mt-2 justify-between",
                }}
                modifiers={{
                   worked: workedButUnpaidDates,
                }}
                modifiersStyles={{
                    selected: {
                        backgroundColor: 'hsl(var(--primary))',
                        color: 'hsl(var(--primary-foreground))'
                    },
                    worked: {
                        backgroundColor: 'hsla(var(--primary) / 0.2)',
                        color: 'hsl(var(--primary))'
                    }
                }}
            />
        </div>
    )
}
