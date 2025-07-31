"use client"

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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button";
import { MoreHorizontal } from "lucide-react";
import { AggregatedLoan } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { updateLoanStatusAction } from "@/app/actions";
import { useTransition } from "react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface LentTableProps {
  loans: AggregatedLoan[];
}

export default function LentTable({ loans }: LentTableProps) {
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const handleStatusUpdate = (name: string, status: 'Pending' | 'Repaid') => {
    startTransition(async () => {
      try {
        await updateLoanStatusAction(name, status);
        toast({ title: 'Success', description: 'Loan status updated.'});
      } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'Failed to update status.'});
      }
    });
  };
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Lent Money</CardTitle>
        <CardDescription>A list of money you've lent to others.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Last Lent Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Total Amount</TableHead>
              <TableHead><span className="sr-only">Actions</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
             {loans.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center">
                  No lent money records found.
                </TableCell>
              </TableRow>
            )}
            {loans.map((loan) => (
              <TableRow key={loan.name}>
                <TableCell>{loan.name}</TableCell>
                <TableCell>{new Date(loan.lastLentDate).toLocaleDateString()}</TableCell>
                <TableCell>
                  <Badge variant={'outline'}
                     className={cn(loan.status === 'Repaid' ? 'bg-green-500/20 text-green-500' : 'bg-yellow-500/20 text-yellow-500')}
                  >
                    {loan.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">{formatCurrency(loan.totalAmount)}</TableCell>
                <TableCell className="text-right">
                   {loan.status === 'Pending' && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem 
                          onClick={() => handleStatusUpdate(loan.name, 'Repaid')}
                          disabled={isPending}
                        >
                          Mark all as Repaid
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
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
