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
import { addBorrowedRepaymentAction } from "@/app/actions";
import { AggregatedBorrowed } from "@/lib/types";
import { formatCurrency, cn } from "@/lib/utils";
import React from "react";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { CalendarIcon } from "lucide-react";
import { Calendar } from "../ui/calendar";
import { format } from "date-fns";


const formSchema = z.object({
  borrowedId: z.string().min(1, { message: "Please select an item to repay." }),
  amount: z.coerce.number().positive({ message: "Amount must be positive." }),
  date: z.date({ required_error: "Repayment date is required." }),
});

interface BorrowedRepaymentFormProps {
    person: AggregatedBorrowed;
    onSuccess: () => void;
}

export default function BorrowedRepaymentForm({ person, onSuccess }: BorrowedRepaymentFormProps) {
  const { toast } = useToast();
  const [selectedBorrowedId, setSelectedBorrowedId] = React.useState<string | undefined>();
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      borrowedId: "",
      amount: "" as any,
      date: new Date(),
    },
  });

  const activeBorrowed = person.borrowed.filter(l => l.status !== 'Repaid');
  
  const selectedBorrowed = activeBorrowed.find(l => l.id === selectedBorrowedId);
  const remainingOnSelectedItem = selectedBorrowed 
    ? selectedBorrowed.amount - (selectedBorrowed.repayments?.reduce((acc, r) => acc + r.amount, 0) || 0)
    : 0;


  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
       if (values.amount > remainingOnSelectedItem) {
           form.setError("amount", { type: "manual", message: `Cannot repay more than the remaining ${formatCurrency(remainingOnSelectedItem)}`});
           return;
       }
       const submissionData = {
           ...values,
           date: format(values.date, 'yyyy-MM-dd')
       }
      await addBorrowedRepaymentAction(submissionData);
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
          name="borrowedId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Borrowed Item to Repay</FormLabel>
               <Select onValueChange={(value) => {
                    field.onChange(value);
                    setSelectedBorrowedId(value);
               }} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a specific borrowed item" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {activeBorrowed.map(item => {
                     const remaining = item.amount - (item.repayments?.reduce((acc, r) => acc + r.amount, 0) || 0);
                     return(
                        <SelectItem key={item.id} value={item.id}>
                          {`Borrowed ${formatCurrency(item.amount)} on ${new Date(item.borrowedDate).toLocaleDateString()} (Rem: ${formatCurrency(remaining)})`}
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
              {selectedBorrowedId && <p className="text-xs text-muted-foreground pt-1">Remaining on this item: {formatCurrency(remainingOnSelectedItem)}</p>}
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="date"
          render={({ field }) => (
            <FormItem className="flex flex-col">
                <FormLabel>Repayment Date</FormLabel>
                <Popover>
                    <PopoverTrigger asChild>
                    <FormControl>
                        <Button
                        variant={"outline"}
                        className={cn(
                            "w-full pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground"
                        )}
                        >
                        {field.value ? (
                            format(field.value, "PPP")
                        ) : (
                            <span>Pick a date</span>
                        )}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                    </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) =>
                           date > new Date() || date < new Date("1900-01-01")
                        }
                        initialFocus
                    />
                    </PopoverContent>
                </Popover>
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
