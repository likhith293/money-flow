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
import { AggregatedBorrowed } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { updateBorrowedStatusAction } from "@/app/actions";
import { useTransition } from "react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface BorrowedTableProps {
  borrowed: AggregatedBorrowed[];
}

export default function BorrowedTable({ borrowed }: BorrowedTableProps) {
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const handleStatusUpdate = (name: string, status: 'Pending' | 'Repaid') => {
    startTransition(async () => {
      try {
        await updateBorrowedStatusAction(name, status);
        toast({ title: 'Success', description: 'Borrowed status updated.'});
      } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'Failed to update status.'});
      }
    });
  };
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Borrowed Money</CardTitle>
        <CardDescription>A list of money you've borrowed from others.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Last Borrowed Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Total Amount</TableHead>
              <TableHead><span className="sr-only">Actions</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
             {borrowed.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center">
                  No borrowed money records found.
                </TableCell>
              </TableRow>
            )}
            {borrowed.map((item) => (
              <TableRow key={item.name}>
                <TableCell>{item.name}</TableCell>
                <TableCell>{new Date(item.lastBorrowedDate).toLocaleDateString()}</TableCell>
                <TableCell>
                  <Badge variant={'outline'}
                     className={cn(item.status === 'Repaid' ? 'bg-green-500/20 text-green-500' : 'bg-yellow-500/20 text-yellow-500')}
                  >
                    {item.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">{formatCurrency(item.totalAmount)}</TableCell>
                <TableCell className="text-right">
                   {item.status === 'Pending' && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem 
                          onClick={() => handleStatusUpdate(item.name, 'Repaid')}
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
