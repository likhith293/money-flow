import { getAggregatedLoans } from "@/lib/data";
import LentForm from "@/components/lent/lent-form";
import LentTable from "@/components/lent/lent-table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default async function LentPage() {
  const loans = await getAggregatedLoans();

  return (
    <div className="container mx-auto py-10">
       <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2">
            <Card>
                <CardHeader>
                    <CardTitle>Add Lent Money</CardTitle>
                    <CardDescription>Track money you have lent to others.</CardDescription>
                </CardHeader>
                <CardContent>
                    <LentForm />
                </CardContent>
            </Card>
        </div>
        <div className="lg:col-span-3">
            <LentTable loans={loans} />
        </div>
       </div>
    </div>
  );
}
