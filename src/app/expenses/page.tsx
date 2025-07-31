import { getTransactions, getExpenseByCategory } from "@/lib/data";
import TransactionsTable from "@/components/transactions/transactions-table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import TransactionForm from "@/components/transactions/transaction-form";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import CategoryChart from "@/components/transactions/category-chart";

export default async function ExpensesPage() {
  const expenseTransactions = await getTransactions({ type: 'expense' });
  const expenseByCategory = await getExpenseByCategory();

  return (
    <div className="container mx-auto py-10">
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2 space-y-6">
            <Accordion type="single" collapsible defaultValue="item-1">
              <AccordionItem value="item-1">
                <Card>
                  <AccordionTrigger className="p-6">
                      <CardHeader className="p-0">
                        <CardTitle>Add Expense</CardTitle>
                        <CardDescription>Track a new expense.</CardDescription>
                      </CardHeader>
                  </AccordionTrigger>
                  <AccordionContent>
                    <CardContent>
                      <TransactionForm type="expense" />
                    </CardContent>
                  </AccordionContent>
                </Card>
              </AccordionItem>
            </Accordion>
            
            <Card>
                <CardHeader>
                    <CardTitle>Expenses by Category</CardTitle>
                    <CardDescription>A breakdown of your expenses.</CardDescription>
                </CardHeader>
                <CardContent className="h-[350px]">
                    <CategoryChart data={expenseByCategory} />
                </CardContent>
            </Card>
        </div>
        <div className="lg:col-span-3">
            <TransactionsTable 
                title="Expenses"
                transactions={expenseTransactions} 
            />
        </div>
       </div>
    </div>
  );
}
