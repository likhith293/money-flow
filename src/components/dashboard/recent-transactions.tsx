import { ArrowUpRight, ArrowDownLeft } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Transaction } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface RecentTransactionsProps {
    transactions: Transaction[];
}

export default function RecentTransactions({ transactions }: RecentTransactionsProps) {
  if (transactions.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        No recent transactions.
      </div>
    )
  }
  return (
    <div className="space-y-8">
      {transactions.map(transaction => (
        <div key={transaction.id} className="flex items-center">
            <Avatar className="h-9 w-9">
            <AvatarFallback className={cn(
                transaction.type === 'income' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700',
                'dark:bg-transparent'
            )}>
              {transaction.type === 'income' ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownLeft className="h-4 w-4" />}
            </AvatarFallback>
          </Avatar>
          <div className="ml-4 space-y-1">
            <p className="text-sm font-medium leading-none">{transaction.category}</p>
            <p className="text-sm text-muted-foreground">{new Date(transaction.date).toLocaleDateString()}</p>
          </div>
          <div className={cn(
            "ml-auto font-medium",
            transaction.type === 'income' ? 'text-green-600' : 'text-red-600',
            'dark:text-foreground'
            )}>
            {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
            </div>
        </div>
      ))}
    </div>
  );
}
