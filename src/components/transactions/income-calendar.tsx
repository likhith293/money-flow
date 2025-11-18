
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
import TransactionForm from "@/components/transactions/transaction-form";
import { Separator } from "../ui/separator";
import { formatCurrency, cn } from "@/lib/utils";
import { Button } from "../ui/button";
import { Pencil, Trash2 } from "lucide-react";
import { deleteTransactionAction } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface IncomeCalendarProps {
    allTransactions: Transaction[];
}

export default function IncomeCalendar({ allTransactions }: IncomeCalendarProps) {
    const [month, setMonth] = React.useState(new Date());
    const [selectedDate, setSelectedDate] = React.useState<Date | undefined>();
    const [isFormOpen, setFormOpen] = React.useState(false);
    const [selectedTransaction, setSelectedTransaction] = React.useState<Transaction | undefined>();
    const { toast } = useToast();
    const [transactionToDelete, setTransactionToDelete] = React.useState<Transaction | null>(null);

    const { paidDays, notPaidDays, mixedDays } = React.useMemo(() => {
        const dailyStatus: Record<string, { paid: boolean, notPaid: boolean }> = {};

        allTransactions.forEach(t => {
            if (t.type === 'income') {
                const day = startOfDay(new Date(t.date)).toISOString();
                if (!dailyStatus[day]) {
                    dailyStatus[day] = { paid: false, notPaid: false };
                }
                if (t.status === 'Paid') {
                    dailyStatus[day].paid = true;
                } else if (t.status === 'Worked but not paid') {
                    dailyStatus[day].notPaid = true;
                }
            }
        });

        const paid: Date[] = [];
        const notPaid: Date[] = [];
        const mixed: Date[] = [];

        Object.entries(dailyStatus).forEach(([dateStr, status]) => {
            const date = new Date(dateStr);
            if (status.paid && status.notPaid) {
                mixed.push(date);
            } else if (status.paid) {
                paid.push(date);
            } else if (status.notPaid) {
                notPaid.push(date);
            }
        });

        return { paidDays: paid, notPaidDays: notPaid, mixedDays: mixed };
    }, [allTransactions]);

    const handleDateSelect = (date: Date | undefined) => {
        if (!date) return;
        setSelectedDate(startOfDay(date));
        setFormOpen(true);
        setSelectedTransaction(undefined);
    }
    
    const handleEdit = (transaction: Transaction) => {
        setSelectedTransaction(transaction);
        setSelectedDate(startOfDay(new Date(transaction.date)));
        setFormOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (!transactionToDelete) return;
        try {
            await deleteTransactionAction(transactionToDelete.id, 'income');
            toast({ title: "Success", description: "Transaction deleted successfully." });
            setTransactionToDelete(null);
            setFormOpen(false);
            setSelectedDate(undefined);
        } catch (error) {
            toast({ variant: 'destructive', title: "Error", description: "Failed to delete transaction." });
        }
    };

    const entriesForSelectedDate = selectedDate ? allTransactions.filter(t => t.type === 'income' && isEqual(startOfDay(new Date(t.date)), selectedDate)) : [];
    
    const isEditing = !!selectedTransaction;
    const dialogTitle = isEditing ? `Edit Income for ${selectedDate ? format(selectedDate, 'PPP') : ''}` : `Income for ${selectedDate ? format(selectedDate, 'PPP') : ''}`;
    const dialogDescription = isEditing ? 'Update the details of your income entry.' : (entriesForSelectedDate.length > 0 ? 'View existing entries or add a new one.' : 'Add a new income entry for this date.');


    return (
        <div className="w-full">
            <AlertDialog open={!!transactionToDelete} onOpenChange={(open) => !open && setTransactionToDelete(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>⚠️ Delete Transaction?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This will permanently remove this income record. This action cannot be undone.
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    {transactionToDelete && (
                        <div className="rounded-lg bg-muted/50 p-4 text-sm">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Category:</span>
                                <span>{transactionToDelete.category}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Amount:</span>
                                <span className="font-semibold">{formatCurrency(transactionToDelete.amount)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Date:</span>
                                <span>{new Date(transactionToDelete.date).toLocaleDateString()}</span>
                            </div>
                        </div>
                    )}
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction 
                            onClick={handleDeleteConfirm}
                            variant="destructive"
                        >
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
            <Dialog open={isFormOpen} onOpenChange={(isOpen) => {
                 setFormOpen(isOpen);
                 if (!isOpen) {
                     setSelectedTransaction(undefined);
                     setSelectedDate(undefined);
                 }
            }}>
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
                        head_row: "flex justify-between px-1",
                        row: "flex w-full mt-2 justify-between",
                        day: cn(
                            "relative h-9 w-9 p-0 font-normal",
                            "focus-within:relative focus-within:z-20"
                        ),
                        day_selected: "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground",
                        day_today: "bg-accent text-accent-foreground",
                    }}
                    modifiers={{
                        paid: paidDays,
                        notPaid: notPaidDays,
                        mixed: mixedDays,
                    }}
                    modifiersClassNames={{
                        paid: "bg-green-500/20 text-green-700",
                        notPaid: "bg-red-500/20 text-red-700",
                        mixed: "day-mixed-gradient text-white",
                    }}
                />
                 <DialogContent className="max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>{dialogTitle}</DialogTitle>
                         <DialogDescription>
                            {dialogDescription}
                        </DialogDescription>
                    </DialogHeader>

                     {selectedDate && !isEditing && entriesForSelectedDate.length > 0 && (
                        <div className="space-y-4">
                            <h4 className="font-semibold text-sm">Existing Entries:</h4>
                             <div className="space-y-2">
                                {entriesForSelectedDate.map(entry => (
                                    <div key={entry.id} className="flex justify-between items-center text-sm p-2 rounded-md bg-muted/50">
                                        <div className="flex-1">
                                            <p className="font-medium">{entry.category}</p>
                                            <p className="text-xs text-muted-foreground">{entry.notes || 'No notes'}</p>
                                        </div>
                                        <div className="text-right pr-2">
                                            <p className={cn("font-semibold", entry.status === 'Paid' ? 'text-green-500' : 'text-yellow-500')}>{formatCurrency(entry.amount)}</p>
                                            <p className="text-xs text-muted-foreground">{entry.status}</p>
                                        </div>
                                         <div className="flex items-center gap-2">
                                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(entry)}>
                                                <Pencil className="h-4 w-4" />
                                            </Button>
                                             <Button variant="ghost" size="icon" className="h-7 w-7 text-red-500 hover:text-red-600" onClick={() => setTransactionToDelete(entry)}>
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <Separator />
                        </div>
                    )}
                    
                    {selectedDate && (
                         <div>
                            <h4 className="font-semibold text-sm mb-2">{isEditing ? 'Edit Entry:' : 'Add New Entry:'}</h4>
                            <TransactionForm 
                                type="income" 
                                transaction={selectedTransaction}
                                date={format(selectedDate, 'yyyy-MM-dd')}
                                onSuccess={() => {
                                    setFormOpen(false);
                                    setSelectedDate(undefined);
                                    setSelectedTransaction(undefined);
                                }}
                            />
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    )
}
