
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
import { Transaction } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { Button } from "../ui/button";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "../ui/dialog";
import TransactionForm from "./transaction-form";
import StaffPaymentForm from "../staff/staff-payment-form";
import { useToast } from "@/hooks/use-toast";
import { deleteTransactionAction } from "@/app/actions";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../ui/tooltip";
import { expenseCategoriesConfig, incomeCategoriesConfig } from "@/lib/config";
import { Badge } from "../ui/badge";

interface TransactionsTableProps {
  title: string;
  transactions: Transaction[];
  description: string;
}

export default function TransactionsTable({ title, description, transactions }: TransactionsTableProps) {
  const [isFormOpen, setFormOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | undefined>();
  const [transactionToDelete, setTransactionToDelete] = useState<Transaction | null>(null);

  const { toast } = useToast();

  const handleEdit = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setFormOpen(true);
  };
  
  const handleDeleteConfirm = async () => {
    if (!transactionToDelete) return;
    try {
        await deleteTransactionAction(transactionToDelete.id, transactionToDelete.type);
        toast({ title: "Success", description: "Transaction deleted successfully." });
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Failed to delete transaction.";
        toast({ variant: 'destructive', title: "Error", description: errorMessage });
    } finally {
        setTransactionToDelete(null);
    }
  };

  const getCategoryDisplay = (transaction: Transaction) => {
    const isStaffPayment = transaction.type === 'staff';
    const config = isStaffPayment ? expenseCategoriesConfig : (transaction.type === 'expense' ? expenseCategoriesConfig : incomeCategoriesConfig);
    const categoryKey = isStaffPayment ? 'Staff Payment' : transaction.category;
    const categoryConfig = config[categoryKey];

    const displayName = isStaffPayment ? transaction.name : transaction.category;

    if (!categoryConfig) {
      return <Badge variant="secondary">{displayName}</Badge>;
    }

    const color = categoryConfig.color;
    
    return (
        <span className="inline-flex items-center gap-2 rounded-full px-2 py-1 text-xs font-semibold" style={{ backgroundColor: `${color}1A`, color: color }}>
            {categoryConfig.icon} {displayName}
        </span>
    );
  }

  const isStaffPage = title === "Staff Payments";
  const existingNames = Array.from(new Set(transactions.map(p => p.name).filter(Boolean))) as string[];

  return (
    <>
      <Dialog open={isFormOpen} onOpenChange={(isOpen) => {
          setFormOpen(isOpen);
          if (!isOpen) {
              setSelectedTransaction(undefined);
          }
      }}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Edit {isStaffPage ? "Work Record" : "Transaction"}</DialogTitle>
                <DialogDescription>Update the details of this entry.</DialogDescription>
            </DialogHeader>
            {isStaffPage ? (
                <p>Editing staff records is coming soon!</p>
                // <StaffPaymentForm 
                //     existingNames={existingNames}
                //     transaction={selectedTransaction} 
                //     onSuccess={() => setFormOpen(false)}
                // />
            ) : (
                <TransactionForm 
                    type={selectedTransaction?.type || 'expense'} 
                    transaction={selectedTransaction}
                    onSuccess={() => setFormOpen(false)}
                />
            )}
        </DialogContent>
      </Dialog>
      
      <AlertDialog open={!!transactionToDelete} onOpenChange={(open) => !open && setTransactionToDelete(null)}>
            <AlertDialogContent>
                <AlertDialogHeader>
                <AlertDialogTitle>⚠️ Delete Record?</AlertDialogTitle>
                <AlertDialogDescription>
                    This will permanently remove this record. This action cannot be undone.
                </AlertDialogDescription>
                </AlertDialogHeader>
                {transactionToDelete && (
                    <div className="rounded-lg bg-muted/50 p-4 text-sm">
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">{isStaffPage ? "Staff Name:" : "Category:"}</span>
                            <span>{transactionToDelete.name || transactionToDelete.category}</span>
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

      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table className="min-w-full">
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>{isStaffPage ? "Staff Name" : "Category"}</TableHead>
                   {isStaffPage && <TableHead>Status</TableHead>}
                  <TableHead>Notes</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead><span className="sr-only">Actions</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={isStaffPage ? 6 : 5} className="text-center h-24">
                      No records match the current filters.
                    </TableCell>
                  </TableRow>
                )}
                {transactions.map((transaction) => (
                  <TableRow key={transaction.id}>
                    <TableCell>{new Date(transaction.date).toLocaleDateString()}</TableCell>
                    <TableCell>{getCategoryDisplay(transaction)}</TableCell>
                     {isStaffPage && (
                        <TableCell>
                            <Badge variant={transaction.status === 'Paid' ? 'default' : 'secondary'} className={transaction.status === 'Paid' ? 'bg-green-500/20 text-green-500' : 'bg-yellow-500/20 text-yellow-500'}>
                                {transaction.status}
                            </Badge>
                        </TableCell>
                     )}
                    <TableCell>{transaction.notes || '-'}</TableCell>
                    <TableCell className="text-right">{formatCurrency(transaction.amount)}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <TooltipProvider>
                              <Tooltip>
                                  <TooltipTrigger asChild>
                                      <div className="w-full">
                                          <DropdownMenuItem
                                              onClick={() => handleEdit(transaction)}
                                              disabled={!!transaction.source || isStaffPage}
                                              className={(transaction.source || isStaffPage) ? 'cursor-not-allowed' : ''}
                                          >
                                              <Pencil className="mr-2 h-4 w-4" />
                                              <span>Edit</span>
                                          </DropdownMenuItem>
                                      </div>
                                  </TooltipTrigger>
                                  {(transaction.source || isStaffPage) && (
                                  <TooltipContent>
                                      <p>{isStaffPage ? "Editing coming soon!" : "Linked transactions cannot be edited here."}</p>
                                  </TooltipContent>
                                  )}
                              </Tooltip>
                          </TooltipProvider>

                          <DropdownMenuSeparator />
                          <TooltipProvider>
                              <Tooltip>
                                  <TooltipTrigger asChild>
                                      <div>
                                          <DropdownMenuItem 
                                              onSelect={(e) => {
                                                  e.preventDefault();
                                                  if (!transaction.source) setTransactionToDelete(transaction);
                                              }}
                                              disabled={!!transaction.source}
                                              className={transaction.source ? 'text-red-500/50 cursor-not-allowed' : 'text-red-500 focus:text-red-500'}
                                          >
                                              <Trash2 className="mr-2 h-4 w-4" />
                                              <span>Delete</span>
                                          </DropdownMenuItem>
                                      </div>
                                  </TooltipTrigger>
                                  {transaction.source && (
                                      <TooltipContent>
                                          <p>This transaction is linked to another source and cannot be deleted here.</p>
                                      </TooltipContent>
                                  )}
                              </Tooltip>
                          </TooltipProvider>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
