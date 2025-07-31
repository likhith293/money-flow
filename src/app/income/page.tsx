import { getTransactions } from "@/lib/data";
import TransactionsTable from "@/components/transactions/transactions-table";

export default async function IncomePage() {
  const incomeTransactions = await getTransactions({ type: 'income' });

  return (
    <div className="container mx-auto py-10">
      <TransactionsTable 
        title="Income"
        transactions={incomeTransactions} 
      />
    </div>
  );
}
