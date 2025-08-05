
"use client"

import * as React from "react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { RecurringPayment } from "@/lib/types"
import { logRecurringPaymentExpenseAction } from "@/app/actions"
import { useToast } from "@/hooks/use-toast"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card"
import { formatCurrency } from "@/lib/utils"

interface LogRecurringExpenseProps {
  payments: RecurringPayment[]
}

export default function LogRecurringExpense({ payments }: LogRecurringExpenseProps) {
  const [selectedPaymentId, setSelectedPaymentId] = React.useState<string | undefined>()
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const { toast } = useToast()

  const handleLogPayment = async () => {
    if (!selectedPaymentId) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please select a payment to log.",
      })
      return
    }
    setIsSubmitting(true)
    try {
      await logRecurringPaymentExpenseAction(selectedPaymentId)
      toast({
        title: "Success",
        description: "Recurring payment logged as an expense.",
      })
      setSelectedPaymentId(undefined) // Reset dropdown
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to log payment."
      toast({
        variant: "destructive",
        title: "Error",
        description: errorMessage,
      })
    } finally {
      setIsSubmitting(false)
    }
  }
  
  const selectedPayment = payments.find(p => p.id === selectedPaymentId);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Log Recurring Expense</CardTitle>
        <CardDescription>Select a due payment to quickly log it as an expense.</CardDescription>
      </CardHeader>
      <CardContent>
        {payments.length === 0 ? (
          <p className="text-sm text-muted-foreground">No recurring payments are due.</p>
        ) : (
          <div className="space-y-4">
            <Select onValueChange={setSelectedPaymentId} value={selectedPaymentId}>
              <SelectTrigger>
                <SelectValue placeholder="Select a due payment..." />
              </SelectTrigger>
              <SelectContent>
                {payments.map((payment) => (
                  <SelectItem key={payment.id} value={payment.id}>
                    {`${payment.name} - ${formatCurrency(payment.amount)}`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedPayment && (
              <div className="text-sm text-muted-foreground">
                <p><strong>Date:</strong> {new Date(selectedPayment.nextPaymentDate).toLocaleDateString()}</p>
                <p><strong>Category:</strong> {selectedPayment.category}</p>
              </div>
            )}
            <Button onClick={handleLogPayment} disabled={!selectedPaymentId || isSubmitting} className="w-full">
              {isSubmitting ? "Logging..." : "Log Expense"}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
