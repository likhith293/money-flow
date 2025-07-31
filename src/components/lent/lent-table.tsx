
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
import { MoreHorizontal, ChevronDown, ChevronRight, PlusCircle, MinusCircle } from "lucide-react";
import { AggregatedLoan } from "@/lib/types";
import { formatCurrency, cn } from "@/lib/utils";
import RepaymentForm from "./repayment-form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"


interface LentTableProps {
  loans: AggregatedLoan[];
}

export default function LentTable({ loans }: LentTableProps) {
  const [expandedRows, setExpandedRows] = React.useState<Record<string, boolean>>({});

  const toggleRow = (name: string) => {
    setExpandedRows(prev => ({ ...prev, [name]: !prev[name] }));
  };
  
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

  return (
    <Card>
      <CardHeader>
        <CardTitle>Lent Money</CardTitle>
        <CardDescription>A list of money you've lent to others. Click the arrow to see transaction history.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead />
              <TableHead>Name</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Total Lent</TableHead>
              <TableHead className="text-right">Remaining</TableHead>
              <TableHead><span className="sr-only">Actions</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
             {loans.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center">
                  No lent money records found.
                </TableCell>
              </TableRow>
            )}
            {loans.map((loan) => (
              <React.Fragment key={loan.name}>
                <TableRow>
                  <TableCell>
                    <Button variant="ghost" size="icon" onClick={() => toggleRow(loan.name)}>
                      {expandedRows[loan.name] ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    </Button>
                  </TableCell>
                  <TableCell>{loan.name}</TableCell>
                  <TableCell>
                    <Badge variant={'outline'} className={cn(getStatusBadgeClass(loan.status))}>
                      {loan.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">{formatCurrency(loan.totalAmount)}</TableCell>
                  <TableCell className="text-right font-semibold">{formatCurrency(loan.remainingAmount)}</TableCell>
                  <TableCell className="text-right">
                    <Dialog>
                       <DialogTrigger asChild>
                         <Button variant="outline" size="sm" disabled={loan.status === 'Repaid'}>Add Repayment</Button>
                       </DialogTrigger>
                       <DialogContent>
                         <DialogHeader>
                           <DialogTitle>Add Repayment for {loan.name}</DialogTitle>
                         </DialogHeader>
                         <RepaymentForm person={loan} />
                       </DialogContent>
                     </Dialog>
                  </TableCell>
                </TableRow>
                {expandedRows[loan.name] && (
                   <TableRow>
                    <TableCell colSpan={6} className="p-0">
                      <div className="p-4 bg-muted/50">
                        <h4 className="font-semibold mb-2 ml-4">Transaction History for {loan.name}</h4>
                         <Table>
                           <TableHeader>
                             <TableRow>
                               <TableHead>Date</TableHead>
                               <TableHead>Type</TableHead>
                               <TableHead className="text-right">Amount</TableHead>
                             </TableRow>
                           </TableHeader>
                           <TableBody>
                            {loan.loans.flatMap(l => ([
                                { type: 'Lent', date: l.lentDate, amount: l.amount, id: l.id },
                                ...(l.repayments || []).map(r => ({ type: 'Repayment', date: r.date, amount: r.amount, id: r.id }))
                            ])).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                            .map((tx, index) => (
                               <TableRow key={`${tx.id}-${index}`}>
                                <TableCell>{new Date(tx.date).toLocaleDateString()}</TableCell>
                                <TableCell>
                                  <span className={cn("flex items-center gap-2", tx.type === 'Lent' ? 'text-red-400' : 'text-green-400')}>
                                      {tx.type === 'Lent' ? <MinusCircle className="h-4 w-4"/> : <PlusCircle className="h-4 w-4" />}
                                      {tx.type}
                                  </span>
                                </TableCell>
                                <TableCell className="text-right">{formatCurrency(tx.amount)}</TableCell>
                               </TableRow>
                            ))}
                           </TableBody>
                         </Table>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </React.Fragment>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
