"use client";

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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "../ui/button";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "../ui/dialog";
import TransactionForm from "./transaction-form";
import { useToast } from "@/hooks/use-toast";
import { deleteTransactionAction } from "@/app/actions";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../ui/tooltip";

interface TransactionsTableProps {
  title: string;
  transactions: Transaction[];
}

export default function TransactionsTable({ title, transactions }: TransactionsTableProps) {
  const [isFormOpen, setFormOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | undefined>();
  const { toast } = useToast();

  const handleEdit = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setFormOpen(true);
  };
  
  const handleDelete = async (id: string, type: 'income' | 'expense') => {
      try {
          await deleteTransactionAction(id, type);
          toast({ title: "Success", description: "Transaction deleted successfully." });
      } catch (error) {
          const errorMessage = error instanceof Error ? error.message : "Failed to delete transaction.";
          toast({ variant: 'destructive', title: "Error", description: errorMessage });
      }
  };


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
                <DialogTitle>Edit Transaction</DialogTitle>
                <DialogDescription>Update the details of your transaction.</DialogDescription>
            </DialogHeader>
            <TransactionForm 
                type={selectedTransaction?.type || 'expense'} 
                transaction={selectedTransaction}
                onSuccess={() => setFormOpen(false)}
            />
        </DialogContent>
      </Dialog>
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>A list of your recent {title.toLowerCase()}.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Notes</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead><span className="sr-only">Actions</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center">
                    No transactions found.
                  </TableCell>
                </TableRow>
              )}
              {transactions.map((transaction) => (
                <TableRow key={transaction.id}>
                  <TableCell>{new Date(transaction.date).toLocaleDateString()}</TableCell>
                  <TableCell>{transaction.category}</TableCell>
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
                                            disabled={!!transaction.source}
                                            className={transaction.source ? 'cursor-not-allowed' : ''}
                                        >
                                            <Pencil className="mr-2 h-4 w-4" />
                                            <span>Edit</span>
                                        </DropdownMenuItem>
                                    </div>
                                </TooltipTrigger>
                                {transaction.source && (
                                <TooltipContent>
                                    <p>This transaction is linked to another source and cannot be edited here.</p>
                                </TooltipContent>
                                )}
                            </Tooltip>
                        </TooltipProvider>

                        <DropdownMenuSeparator />
                        <AlertDialog>
                            <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <div>
                                            <AlertDialogTrigger asChild>
                                                <DropdownMenuItem 
                                                    onSelect={(e) => e.preventDefault()}
                                                    disabled={!!transaction.source}
                                                    className={transaction.source ? 'text-red-500/50 cursor-not-allowed' : 'text-red-500'}
                                                >
                                                    <Trash2 className="mr-2 h-4 w-4" />
                                                    <span>Delete</span>
                                                </DropdownMenuItem>
                                            </AlertDialogTrigger>
                                        </div>
                                    </TooltipTrigger>
                                     {transaction.source && (
                                        <TooltipContent>
                                            <p>This transaction is linked to another source and cannot be deleted here.</p>
                                        </TooltipContent>
                                    )}
                                </Tooltip>
                            </TooltipProvider>

                             <AlertDialogContent>
                                <AlertDialogHeader>
                                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    This action cannot be undone. This will permanently delete this transaction.
                                </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDelete(transaction.id, transaction.type)}>Delete</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
