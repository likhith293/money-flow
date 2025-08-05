import { getTransactions, getExpenseByCategory, getRecurringPayments } from "@/lib/data";
import TransactionsTable from "@/components/transactions/transactions-table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import TransactionForm from "@/components/transactions/transaction-form";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import CategoryChart from "@/components/transactions/category-chart";
import LogRecurringExpense from "@/components/recurring/log-recurring-expense";

export default async function ExpensesPage() {
  const expenseTransactions = await getTransactions({ type: 'expense' });
  const expenseByCategory = await getExpenseByCategory();
  const recurringPayments = await getRecurringPayments();
  const activeRecurringPayments = recurringPayments.filter(p => {
      const today = new Date();
      today.setHours(0,0,0,0);
      return new Date(p.nextPaymentDate) <= today;
  });


  return (
    <div className="container mx-auto py-10">
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2 space-y-6">
            <LogRecurringExpense payments={activeRecurringPayments} />
            <Accordion type="single" collapsible>
              <AccordionItem value="item-1">
                <Card>
                  <AccordionTrigger className="p-6">
                      <CardHeader className="p-0">
                        <CardTitle>Add Manual Expense</CardTitle>
                        <CardDescription>Track a new one-time expense.</CardDescription>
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
