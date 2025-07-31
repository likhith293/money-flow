"use client"

import * as React from "react"
import { Calendar } from "@/components/ui/calendar"
import { Transaction } from "@/lib/types";
import { startOfDay } from 'date-fns';

interface IncomeCalendarProps {
    transactions: Transaction[];
}

export default function IncomeCalendar({ transactions }: IncomeCalendarProps) {
    const [month, setMonth] = React.useState(new Date());

    const incomeDates = React.useMemo(() => {
        return transactions
            .filter(t => t.type === 'income')
            .map(t => startOfDay(new Date(t.date)));
    }, [transactions]);
    
    return (
        <div className="flex justify-center">
            <Calendar
                mode="multiple"
                selected={incomeDates}
                month={month}
                onMonthChange={setMonth}
                className="rounded-md border"
                classNames={{
                    day_selected: "bg-primary text-primary-foreground hover:bg-primary/90 focus:bg-primary/90",
                }}
                modifiersStyles={{
                    selected: {
                        backgroundColor: 'hsl(var(--primary))',
                        color: 'hsl(var(--primary-foreground))'
                    }
                }}
            />
        </div>
    )
}
