
"use client"

import * as React from "react"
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
import { AggregatedLoan, Loan } from "@/lib/types";
import { formatCurrency, cn } from "@/lib/utils";
import RepaymentForm from "./repayment-form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../ui/collapsible";
import { ChevronDown, ChevronRight } from "lucide-react";


interface LentTableProps {
  loans: AggregatedLoan[];
}

export default function LentTable({ loans }: LentTableProps) {
  const [openDialogs, setOpenDialogs] = React.useState<Record<string, boolean>>({});
  const [openCollapsibles, setOpenCollapsibles] = React.useState<Record<string, boolean>>({});

  const handleDialogOpenChange = (name: string, open: boolean) => {
    setOpenDialogs(prev => ({ ...prev, [name]: open }));
  };
  
  const handleCollapsibleOpenChange = (name: string, open: boolean) => {
      setOpenCollapsibles(prev => ({...prev, [name]: open }));
  }

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'Repaid':
        return 'bg-green-500/20 text-green-500';
      case 'Partially Repaid':
        return 'bg-blue-500/20 text-blue-500';
      case 'Pending':
      default:
        return 'bg-yellow-500/20 text-yellow-500';
    }
  };

  const allTransactionsForPerson = (person: AggregatedLoan) => {
      const transactions: ({type: 'loan'} & Loan | {type: 'repayment', loanId: string} & NonNullable<Loan['repayments']>[number])[] = [];
      person.loans.forEach(loan => {
          transactions.push({ ...loan, type: 'loan' });
          loan.repayments?.forEach(repayment => {
              transactions.push({ ...repayment, type: 'repayment', loanId: loan.id });
          });
      });
      return transactions.sort((a, b) => new Date(b.date || b.lentDate).getTime() - new Date(a.date || a.lentDate).getTime());
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Lent Money</CardTitle>
        <CardDescription>A summary of money you've lent to others. Click a row to see history.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[50px]"></TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Last Transaction Date</TableHead>
              <TableHead className="text-right">Total Lent</TableHead>
              <TableHead className="text-right">Remaining</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
           <TableBody>
             {loans.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center h-24">
                  No lent money records found.
                </TableCell>
              </TableRow>
            )}
            {loans.map((loan) => (
                <React.Fragment key={loan.name}>
                  <Collapsible asChild open={openCollapsibles[loan.name] || false} onOpenChange={(open) => handleCollapsibleOpenChange(loan.name, open)}>
                    <TableRow>
                      <TableCell colSpan={7} className="p-0 [&_tr]:border-b-0">
                        <CollapsibleTrigger asChild>
                            <TableRow className="cursor-pointer hover:bg-transparent">
                                <TableCell className="w-[50px]">
                                    {openCollapsibles[loan.name] ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                                </TableCell>
                                <TableCell>{loan.name}</TableCell>
                                <TableCell>
                                <Badge variant={'outline'} className={cn(getStatusBadgeClass(loan.status))}>
                                    {loan.status}
                                </Badge>
                                </TableCell>
                                <TableCell>{new Date(loan.lastLentDate).toLocaleDateString()}</TableCell>
                                <TableCell className="text-right">{formatCurrency(loan.totalAmount)}</TableCell>
                                <TableCell className="text-right font-semibold">{formatCurrency(loan.remainingAmount)}</TableCell>
                                <TableCell className="text-right">
                                {loan.status !== 'Repaid' && (
                                    <Dialog open={openDialogs[loan.name] || false} onOpenChange={(open) => handleDialogOpenChange(loan.name, open)}>
                                    <DialogTrigger asChild>
                                        <Button variant="outline" size="sm" onClick={(e) => e.stopPropagation()}>Add Repayment</Button>
                                    </DialogTrigger>
                                    <DialogContent>
                                        <DialogHeader>
                                        <DialogTitle>Add Repayment for {loan.name}</DialogTitle>
                                        </DialogHeader>
                                        <RepaymentForm person={loan} onSuccess={() => handleDialogOpenChange(loan.name, false)} />
                                    </DialogContent>
                                    </Dialog>
                                )}
                                </TableCell>
                            </TableRow>
                        </CollapsibleTrigger>
                        <CollapsibleContent asChild>
                           <tr className="bg-muted/50">
                                <TableCell colSpan={7} className="p-0">
                                    <div className="p-4">
                                    <h4 className="font-semibold mb-2 ml-2">Transaction History for {loan.name}</h4>
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Date</TableHead>
                                                <TableHead>Type</TableHead>
                                                <TableHead className="text-right">Amount</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                        {allTransactionsForPerson(loan).map((tx, index) => (
                                            <TableRow key={index}>
                                                <TableCell>{new Date(tx.type === 'loan' ? tx.lentDate : tx.date).toLocaleDateString()}</TableCell>
                                                <TableCell>
                                                    <Badge variant={tx.type === 'loan' ? 'destructive' : 'default'}>
                                                        {tx.type === 'loan' ? 'Loan Given' : 'Repayment'}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-right">{formatCurrency(tx.amount)}</TableCell>
                                            </TableRow>
                                        ))}
                                        </TableBody>
                                    </Table>
                                    </div>
                                </TableCell>
                            </tr>
                        </CollapsibleContent>
                      </TableCell>
                    </TableRow>
                  </Collapsible>
                </React.Fragment>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
