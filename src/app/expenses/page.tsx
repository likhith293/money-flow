import { getTransactions } from "@/lib/data";
import TransactionsTable from "@/components/transactions/transactions-table";

export default async function ExpensesPage() {
  const expenseTransactions = await getTransactions({ type: 'expense' });

  return (
    <div className="container mx-auto py-10">
      <TransactionsTable 
        title="Expenses"
        transactions={expenseTransactions} 
      />
    </div>
  );
}
