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
import { Loan } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { updateLoanStatusAction } from "@/app/actions";
import { useTransition } from "react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface LentTableProps {
  loans: Loan[];
}

export default function LentTable({ loans }: LentTableProps) {
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const handleStatusUpdate = (id: string, status: 'Pending' | 'Repaid') => {
    startTransition(async () => {
      try {
        await updateLoanStatusAction(id, status);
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
              <TableHead>Due Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Amount</TableHead>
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
              <TableRow key={loan.id}>
                <TableCell>{loan.name}</TableCell>
                <TableCell>{new Date(loan.dueDate).toLocaleDateString()}</TableCell>
                <TableCell>
                  <Badge variant={loan.status === 'Repaid' ? 'secondary' : 'default'}
                     className={cn(loan.status === 'Repaid' ? 'bg-green-500/20 text-green-500' : 'bg-yellow-500/20 text-yellow-500')}
                  >
                    {loan.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">{formatCurrency(loan.amount)}</TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">Open menu</span>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem 
                        onClick={() => handleStatusUpdate(loan.id, 'Repaid')}
                        disabled={loan.status === 'Repaid' || isPending}
                      >
                        Mark as Repaid
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => handleStatusUpdate(loan.id, 'Pending')}
                        disabled={loan.status === 'Pending' || isPending}
                      >
                        Mark as Pending
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
