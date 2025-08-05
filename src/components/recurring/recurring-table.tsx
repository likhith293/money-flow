
"use client";

import * as React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency, cn } from "@/lib/utils";
import { RecurringPayment, Transaction } from "@/lib/types";
import { MoreHorizontal, Pencil, PlusCircle, Trash2, ChevronDown, ChevronRight, DollarSign } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import RecurringPaymentForm from "./recurring-form";
import { useToast } from "@/hooks/use-toast";
import { deleteRecurringPaymentAction, logRecurringPaymentExpenseAction } from "@/app/actions";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { getTransactions } from "@/lib/data";
import { differenceInDays, isPast, isToday } from "date-fns";

interface RecurringPaymentsTableProps {
  payments: RecurringPayment[];
}

export default function RecurringPaymentsTable({ payments }: RecurringPaymentsTableProps) {
  const [isFormOpen, setFormOpen] = React.useState(false);
  const [selectedPayment, setSelectedPayment] = React.useState<RecurringPayment | undefined>();
  const [openCollapsibles, setOpenCollapsibles] = React.useState<Record<string, boolean>>({});
  const [transactionHistory, setTransactionHistory] = React.useState<Record<string, Transaction[]>>({});
  const { toast } = useToast();

  const handleCollapsibleOpenChange = async (paymentId: string, paymentName: string, open: boolean) => {
    setOpenCollapsibles(prev => ({...prev, [paymentId]: open }));
    if (open && !transactionHistory[paymentId]) {
      // Fetch history only when opening for the first time
      const allExpenses = await getTransactions({ type: 'expense' });
      const history = allExpenses.filter(t => t.source === 'Recurring Payment' && t.notes?.includes(paymentName));
      setTransactionHistory(prev => ({ ...prev, [paymentId]: history }));
    }
  }

  const handleEdit = (payment: RecurringPayment) => {
    setSelectedPayment(payment);
    setFormOpen(true);
  };
  
  const handleAddNew = () => {
    setSelectedPayment(undefined);
    setFormOpen(true);
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteRecurringPaymentAction(id);
      toast({ title: "Success", description: "Recurring payment deleted successfully." });
    } catch (error) {
      toast({ variant: 'destructive', title: "Error", description: "Failed to delete payment." });
    }
  };

  const handleLogPayment = async (id: string) => {
    try {
        await logRecurringPaymentExpenseAction(id);
        toast({ title: "Success", description: "Payment logged as an expense." });
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Failed to log payment.";
        toast({ variant: 'destructive', title: "Error", description: errorMessage });
    }
  }

  const onFormSuccess = () => {
    setFormOpen(false);
    setSelectedPayment(undefined);
  }

  const getPaymentStatus = (nextPaymentDate: string) => {
    const date = new Date(nextPaymentDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Compare dates only
    const paymentDate = new Date(date);
    paymentDate.setHours(0,0,0,0);

    if (paymentDate < today) {
        return { text: 'Overdue', color: 'text-red-500', dot: 'bg-red-500' };
    }
    const daysDiff = differenceInDays(paymentDate, today);

    if (daysDiff <= 7) {
        return { text: 'Due Soon', color: 'text-yellow-500', dot: 'bg-yellow-500' };
    }
    return { text: 'Scheduled', color: 'text-green-500', dot: 'bg-green-500' };
  }

  return (
    <>
      <Dialog open={isFormOpen} onOpenChange={(isOpen) => {
        setFormOpen(isOpen);
        if (!isOpen) setSelectedPayment(undefined);
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedPayment ? 'Edit' : 'Add'} Recurring Payment</DialogTitle>
            <DialogDescription>
              {selectedPayment ? 'Update the details of your payment.' : 'Track a new subscription or EMI.'}
            </DialogDescription>
          </DialogHeader>
          <RecurringPaymentForm payment={selectedPayment} onSuccess={onFormSuccess} />
        </DialogContent>
      </Dialog>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recurring Payments</CardTitle>
            <CardDescription>A list of your subscriptions and EMIs. Click a row to see payment history.</CardDescription>
          </div>
          <Button onClick={handleAddNew}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add New
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px]"></TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Next Payment</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead><span className="sr-only">Actions</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.length === 0 ? (
                <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center">No recurring payments found.</TableCell>
                </TableRow>
              ) : (
                payments.map((payment) => {
                  const status = getPaymentStatus(payment.nextPaymentDate);
                  return (
                  <React.Fragment key={payment.id}>
                    <TableRow 
                      className="cursor-pointer"
                      onClick={() => handleCollapsibleOpenChange(payment.id, payment.name, !openCollapsibles[payment.id])}
                    >
                      <TableCell>
                        {openCollapsibles[payment.id] ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                      </TableCell>
                      <TableCell className="font-medium">{payment.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{payment.category}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                           <span className={cn("h-2 w-2 rounded-full", status.dot)}></span>
                           <span className={status.color}>{new Date(payment.nextPaymentDate).toLocaleDateString()}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">{formatCurrency(payment.amount)}</TableCell>
                      <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0" onClick={(e) => e.stopPropagation()}>
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                           <DropdownMenuItem onClick={() => handleLogPayment(payment.id)}>
                            <DollarSign className="mr-2 h-4 w-4" />
                            <span>Log Payment</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleEdit(payment)}>
                            <Pencil className="mr-2 h-4 w-4" />
                            <span>Edit</span>
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <AlertDialog>
                              <AlertDialogTrigger asChild>
                                  <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-red-500 focus:text-red-500">
                                      <Trash2 className="mr-2 h-4 w-4" />
                                      <span>Delete</span>
                                  </DropdownMenuItem>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                  <AlertDialogHeader>
                                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                      This action cannot be undone. This will permanently delete this payment.
                                  </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction className="bg-destructive hover:bg-destructive/90" onClick={() => handleDelete(payment.id)}>Delete</AlertDialogAction>
                                  </AlertDialogFooter>
                              </AlertDialogContent>
                          </AlertDialog>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                    </TableRow>
                    {openCollapsibles[payment.id] && (
                        <TableRow className="bg-muted/50">
                            <TableCell colSpan={8} className="p-0">
                                <div className="p-4">
                                <h4 className="font-semibold mb-2 ml-2">Payment History for {payment.name}</h4>
                                {transactionHistory[payment.id] && transactionHistory[payment.id].length > 0 ? (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Date</TableHead>
                                            <TableHead>Notes</TableHead>
                                            <TableHead className="text-right">Amount</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                    {transactionHistory[payment.id].map((tx) => (
                                        <TableRow key={tx.id}>
                                            <TableCell>{new Date(tx.date).toLocaleDateString()}</TableCell>
                                            <TableCell>{tx.notes || '-'}</TableCell>
                                            <TableCell className="text-right">{formatCurrency(tx.amount)}</TableCell>
                                        </TableRow>
                                    ))}
                                    </TableBody>
                                </Table>
                                ) : (
                                  <div className="text-center text-muted-foreground p-4">
                                    No logged payment history found in your expenses.
                                  </div>
                                )}
                                </div>
                            </TableCell>
                        </TableRow>
                    )}
                  </React.Fragment>
                )})
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}

    