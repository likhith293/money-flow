
'use client';
import { ArrowUpRight, ArrowDownLeft } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Transaction } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface RecentTransactionsProps {
    transactions: Transaction[];
}

const containerVariants = {
  hidden: { opacity: 1 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
  },
};

export default function RecentTransactions({ transactions }: RecentTransactionsProps) {
  if (transactions.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        No recent transactions.
      </div>
    )
  }
  return (
    <motion.div 
      className="space-y-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {transactions.map(transaction => (
        <motion.div key={transaction.id} className="flex items-center" variants={itemVariants}>
            <Avatar className="h-9 w-9">
            <AvatarFallback className={cn(
                transaction.type === 'income' ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500',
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
            transaction.type === 'income' ? 'text-green-500' : 'text-red-500',
            )}>
            {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
            </div>
        </motion.div>
      ))}
    </motion.div>
  );
}
