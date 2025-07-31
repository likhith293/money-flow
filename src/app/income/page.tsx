import { getTransactions, getIncomeByCategory } from "@/lib/data";
import TransactionsTable from "@/components/transactions/transactions-table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import QuickEntryForm from "@/components/dashboard/quick-entry-form";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import CategoryChart from "@/components/transactions/category-chart";
import IncomeCalendar from "@/components/transactions/income-calendar";

export default async function IncomePage() {
  const incomeTransactions = await getTransactions({ type: 'income' });
  const incomeByCategory = await getIncomeByCategory();

  return (
    <div className="container mx-auto py-10">
       <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2 space-y-6">
            <Accordion type="single" collapsible defaultValue="item-1">
              <AccordionItem value="item-1">
                <Card>
                  <AccordionTrigger className="p-6">
                    <CardHeader className="p-0">
                      <CardTitle>Add Income</CardTitle>
                      <CardDescription>Track a new income.</CardDescription>
                    </CardHeader>
                  </AccordionTrigger>
                  <AccordionContent>
                    <CardContent>
                      <QuickEntryForm type="income" />
                    </CardContent>
                  </AccordionContent>
                </Card>
              </AccordionItem>
            </Accordion>
            <Card>
                <CardHeader>
                    <CardTitle>Income Calendar</CardTitle>
                    <CardDescription>Days you received income this month.</CardDescription>
                </CardHeader>
                <CardContent>
                   <IncomeCalendar transactions={incomeTransactions} />
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Income by Source</CardTitle>
                    <CardDescription>A breakdown of your income sources.</CardDescription>
                </CardHeader>
                <CardContent className="h-[350px]">
                    <CategoryChart data={incomeByCategory} />
                </CardContent>
            </Card>
        </div>
        <div className="lg:col-span-3">
          <TransactionsTable 
            title="Income"
            transactions={incomeTransactions} 
          />
        </div>
       </div>
    </div>
  );
}
