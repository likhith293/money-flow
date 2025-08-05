import { getRecurringPayments, getRecurringPaymentsByCategory } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import RecurringPaymentsTable from "@/components/recurring/recurring-table";
import RecurringRadarChart from "@/components/recurring/recurring-radar-chart";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default async function RecurringPage() {
  const payments = await getRecurringPayments();
  const categoryData = await getRecurringPaymentsByCategory();

  const subscriptions = payments.filter(p => p.type === 'Subscription');
  const emis = payments.filter(p => p.type === 'EMI');

  return (
    <div className="container mx-auto py-10">
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3 space-y-6">
           <Tabs defaultValue="subscriptions">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="subscriptions">Subscriptions</TabsTrigger>
                <TabsTrigger value="emis">EMIs</TabsTrigger>
              </TabsList>
              <TabsContent value="subscriptions">
                <RecurringPaymentsTable payments={subscriptions} title="Subscriptions" />
              </TabsContent>
              <TabsContent value="emis">
                <RecurringPaymentsTable payments={emis} title="EMIs" />
              </TabsContent>
            </Tabs>
        </div>
        <div className="lg:col-span-2">
            <Card>
                <CardHeader>
                    <CardTitle>Annual Spend by Category</CardTitle>
                    <CardDescription>Visual breakdown of your recurring payments.</CardDescription>
                </CardHeader>
                <CardContent className="h-[400px]">
                    <RecurringRadarChart data={categoryData} />
                </CardContent>
            </Card>
        </div>
       </div>
    </div>
  );
}
