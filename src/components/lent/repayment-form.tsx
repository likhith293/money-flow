
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { addRepaymentAction } from "@/app/actions";
import { AggregatedLoan } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import React from "react";

const formSchema = z.object({
  loanId: z.string().min(1, { message: "Please select a loan to repay." }),
  amount: z.coerce.number().positive({ message: "Amount must be positive." }),
  date: z.string().min(1, { message: "Repayment date is required." }),
});

interface RepaymentFormProps {
    person: AggregatedLoan;
    onSuccess: () => void;
}

export default function RepaymentForm({ person, onSuccess }: RepaymentFormProps) {
  const { toast } = useToast();
  const [selectedLoanId, setSelectedLoanId] = React.useState<string | undefined>();
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      loanId: "",
      amount: "" as any,
      date: new Date().toISOString().split('T')[0],
    },
  });

  const activeLoans = person.loans.filter(l => l.status !== 'Repaid');
  
  const selectedLoan = activeLoans.find(l => l.id === selectedLoanId);
  const remainingOnSelectedLoan = selectedLoan 
    ? selectedLoan.amount - (selectedLoan.repayments?.reduce((acc, r) => acc + r.amount, 0) || 0)
    : 0;


  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
       if (values.amount > remainingOnSelectedLoan) {
           form.setError("amount", { type: "manual", message: `Cannot repay more than the remaining ${formatCurrency(remainingOnSelectedLoan)}`});
           return;
       }
      await addRepaymentAction(values);
      toast({
        title: "Success",
        description: `Successfully added repayment.`,
      });
      onSuccess();
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Failed to add repayment.";
        toast({
            variant: "destructive",
            title: "Error",
            description: errorMessage,
        });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="loanId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Loan to Repay</FormLabel>
               <Select onValueChange={(value) => {
                    field.onChange(value);
                    setSelectedLoanId(value);
               }} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a specific loan" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {activeLoans.map(loan => {
                     const remaining = loan.amount - (loan.repayments?.reduce((acc, r) => acc + r.amount, 0) || 0);
                     return(
                        <SelectItem key={loan.id} value={loan.id}>
                          {`Loan of ${formatCurrency(loan.amount)} on ${new Date(loan.lentDate).toLocaleDateString()} (Rem: ${formatCurrency(remaining)})`}
                        </SelectItem>
                     )
                  })}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="amount"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Amount</FormLabel>
              <FormControl>
                <Input type="number" placeholder="e.g. 1000.00" {...field} value={field.value ?? ""} />
              </FormControl>
              {selectedLoanId && <p className="text-xs text-muted-foreground pt-1">Remaining on this loan: {formatCurrency(remainingOnSelectedLoan)}</p>}
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="date"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Repayment Date</FormLabel>
              <FormControl>
                <Input type="date" {...field} value={field.value ?? ""} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? "Adding..." : "Add Repayment"}
        </Button>
      </form>
    </Form>
  );
}
