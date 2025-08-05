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
import { formatCurrency } from "@/lib/utils";
import { RecurringPayment } from "@/lib/types";
import { MoreHorizontal, Pencil, PlusCircle, Trash2 } from "lucide-react";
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
import { deleteRecurringPaymentAction } from "@/app/actions";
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

interface RecurringPaymentsTableProps {
  payments: RecurringPayment[];
}

export default function RecurringPaymentsTable({ payments }: RecurringPaymentsTableProps) {
  const [isFormOpen, setFormOpen] = React.useState(false);
  const [selectedPayment, setSelectedPayment] = React.useState<RecurringPayment | undefined>();
  const { toast } = useToast();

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

  const onFormSuccess = () => {
    setFormOpen(false);
    setSelectedPayment(undefined);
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
            <CardDescription>A list of your subscriptions and EMIs.</CardDescription>
          </div>
          <Button onClick={handleAddNew}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add New
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Frequency</TableHead>
                <TableHead>Next Payment</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead><span className="sr-only">Actions</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.length === 0 ? (
                <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center">No recurring payments found.</TableCell>
                </TableRow>
              ) : (
                payments.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell className="font-medium">{payment.name}</TableCell>
                    <TableCell>
                      <Badge variant={payment.type === 'EMI' ? 'secondary' : 'default'}>{payment.type}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{payment.category}</Badge>
                    </TableCell>
                    <TableCell>{payment.frequency}</TableCell>
                    <TableCell>{new Date(payment.nextPaymentDate).toLocaleDateString()}</TableCell>
                    <TableCell className="text-right">{formatCurrency(payment.amount)}</TableCell>
                    <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEdit(payment)}>
                          <Pencil className="mr-2 h-4 w-4" />
                          <span>Edit</span>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                    <Trash2 className="mr-2 h-4 w-4 text-red-500" />
                                    <span className="text-red-500">Delete</span>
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
                                <AlertDialogAction onClick={() => handleDelete(payment.id)}>Delete</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
