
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
import { AggregatedBorrowed, Borrowed } from "@/lib/types";
import { formatCurrency, cn } from "@/lib/utils";
import BorrowedRepaymentForm from "./borrowed-repayment-form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@/components/ui/collapsible";
import { ChevronDown, ChevronRight } from "lucide-react";


interface BorrowedTableProps {
  borrowed: AggregatedBorrowed[];
}

export default function BorrowedTable({ borrowed }: BorrowedTableProps) {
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
        return 'bg-green-500/20 text-green-500 hover:bg-green-500/30';
      case 'Partially Repaid':
        return 'bg-blue-500/20 text-blue-500 hover:bg-blue-500/30';
      case 'Pending':
      default:
        return 'bg-yellow-500/20 text-yellow-500 hover:bg-yellow-500/30';
    }
  };
  
  const allTransactionsForPerson = (person: AggregatedBorrowed) => {
      const transactions: ({type: 'borrowed'} & Borrowed | {type: 'repayment', borrowedId: string} & NonNullable<Borrowed['repayments']>[number])[] = [];
      person.borrowed.forEach(item => {
          transactions.push({ ...item, type: 'borrowed' });
          item.repayments?.forEach(repayment => {
              transactions.push({ ...repayment, type: 'repayment', borrowedId: item.id });
          });
      });
      return transactions.sort((a, b) => new Date(b.date || b.borrowedDate).getTime() - new Date(a.date || a.borrowedDate).getTime());
  }


  return (
    <Card>
      <CardHeader>
        <CardTitle>Borrowed Money</CardTitle>
        <CardDescription>A list of money you've borrowed from others.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table className="min-w-full">
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px]"></TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last Borrowed</TableHead>
                <TableHead className="text-right">Total Borrowed</TableHead>
                <TableHead className="text-right">Remaining</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {borrowed.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center h-24">
                    No borrowed money records found.
                  </TableCell>
                </TableRow>
              )}
              {borrowed.map((item) => (
                <React.Fragment key={item.name}>
                  <TableRow className="cursor-pointer" onClick={() => handleCollapsibleOpenChange(item.name, !openCollapsibles[item.name])}>
                      <TableCell className="w-[50px]">
                          {openCollapsibles[item.name] ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                      </TableCell>
                      <TableCell>{item.name}</TableCell>
                      <TableCell>
                        <Badge variant={'outline'}
                          className={cn("border-transparent", getStatusBadgeClass(item.status))}
                        >
                          {item.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{new Date(item.lastBorrowedDate).toLocaleDateString()}</TableCell>
                      <TableCell className="text-right">{formatCurrency(item.totalAmount)}</TableCell>
                      <TableCell className="text-right font-semibold">{formatCurrency(item.remainingAmount)}</TableCell>
                      <TableCell className="text-right">
                        {item.status !== 'Repaid' && (
                            <Dialog open={openDialogs[item.name] || false} onOpenChange={(open) => handleDialogOpenChange(item.name, open)}>
                            <DialogTrigger asChild>
                                <Button variant="outline" size="sm" onClick={(e) => e.stopPropagation()}>Make Payment</Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                <DialogTitle>Add Repayment for {item.name}</DialogTitle>
                                </DialogHeader>
                                <BorrowedRepaymentForm person={item} onSuccess={() => handleDialogOpenChange(item.name, false)} />
                            </DialogContent>
                            </Dialog>
                        )}
                      </TableCell>
                  </TableRow>
                  {openCollapsibles[item.name] && (
                      <TableRow className="bg-muted/50">
                          <TableCell colSpan={7} className="p-0">
                              <div className="p-4">
                              <h4 className="font-semibold mb-2 ml-2">Transaction History for {item.name}</h4>
                              <Table>
                                  <TableHeader>
                                      <TableRow>
                                          <TableHead>Date</TableHead>
                                          <TableHead>Type</TableHead>
                                          <TableHead className="text-right">Amount</TableHead>
                                      </TableRow>
                                  </TableHeader>
                                  <TableBody>
                                  {allTransactionsForPerson(item).map((tx, index) => (
                                      <TableRow key={index}>
                                          <TableCell>{new Date(tx.type === 'borrowed' ? tx.borrowedDate : tx.date).toLocaleDateString()}</TableCell>
                                          <TableCell>
                                              <Badge variant={tx.type === 'borrowed' ? 'destructive' : 'default'}>
                                                  {tx.type === 'borrowed' ? 'Borrowed' : 'Repayment'}
                                              </Badge>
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
        </div>
      </CardContent>
    </Card>
  );
}
