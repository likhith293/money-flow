import { getAggregatedBorrowed } from "@/lib/data";
import BorrowedForm from "@/components/borrowed/borrowed-form";
import BorrowedTable from "@/components/borrowed/borrowed-table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default async function BorrowedPage() {
  const borrowed = await getAggregatedBorrowed();
  const existingNames = Array.from(new Set(borrowed.map(b => b.name)));

  return (
    <div className="container mx-auto py-10">
       <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2">
            <Card>
                <CardHeader>
                    <CardTitle>Add Borrowed Money</CardTitle>
                    <CardDescription>Track money you have borrowed from others.</CardDescription>
                </CardHeader>
                <CardContent>
                    <BorrowedForm existingNames={existingNames} />
                </CardContent>
            </Card>
        </div>
        <div className="lg:col-span-3">
            <BorrowedTable borrowed={borrowed} />
        </div>
       </div>
    </div>
  );
}
