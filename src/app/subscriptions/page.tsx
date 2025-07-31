import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";

const subscriptions = [
    { name: "Netflix", amount: 649, frequency: "Monthly", nextPayment: "2024-07-15", category: "Entertainment" },
    { name: "Health Insurance", amount: 12000, frequency: "Annually", nextPayment: "2024-08-01", category: "Insurance" },
    { name: "Spotify", amount: 129, frequency: "Monthly", nextPayment: "2024-07-20", category: "Entertainment" },
    { name: "Car Insurance", amount: 8000, frequency: "Annually", nextPayment: "2024-09-10", category: "Insurance" },
];

export default function SubscriptionsPage() {
  return (
    <div className="container mx-auto py-10">
      <Card>
        <CardHeader>
          <CardTitle>Auto-Pay Subscriptions</CardTitle>
          <CardDescription>A list of your recurring subscriptions and insurance payments.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Service</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Frequency</TableHead>
                <TableHead>Next Payment</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {subscriptions.map((sub) => (
                <TableRow key={sub.name}>
                  <TableCell className="font-medium">{sub.name}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{sub.category}</Badge>
                  </TableCell>
                  <TableCell>{sub.frequency}</TableCell>
                  <TableCell>{new Date(sub.nextPayment).toLocaleDateString()}</TableCell>
                  <TableCell className="text-right">{formatCurrency(sub.amount)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
