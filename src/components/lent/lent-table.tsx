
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
  const [openDialogs, setOpenDialogs] = React.useState<Record<string, boolean>>({});

  const handleDialogOpenChange = (name: string, open: boolean) => {
    setOpenDialogs(prev => ({ ...prev, [name]: open }));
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
        <CardDescription>A summary of money you've lent to others.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Last Transaction Date</TableHead>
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
              <TableRow key={loan.name}>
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
                         <Button variant="outline" size="sm">Add Repayment</Button>
                       </DialogTrigger>
                       <DialogContent>
                         <DialogHeader>
                           <DialogTitle>Add Repayment for {loan.name}</DialogTitle>
                         </DialogHeader>
                         <RepaymentForm person={loan} />
                       </DialogContent>
                     </Dialog>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
