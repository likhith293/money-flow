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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { addTransactionAction } from "@/app/actions";
import { useEffect } from "react";

const formSchema = z.object({
  type: z.enum(["income", "expense"]),
  amount: z.coerce.number().positive({ message: "Amount must be positive." }),
  category: z.string().min(1, { message: "Category is required." }),
  date: z.string().min(1, { message: "Date is required" }),
  notes: z.string().optional(),
  status: z.enum(["Paid", "Worked but not paid"]).optional(),
});

const incomeCategories = ["Salary", "Freelance", "Investment", "Gift", "Consulting", "Other"];
const expenseCategories = ["Groceries", "Rent", "Transport", "Utilities", "Entertainment", "Other"];

interface QuickEntryFormProps {
    type: 'income' | 'expense';
    date?: string;
    onSuccess?: () => void;
}

export default function QuickEntryForm({type, date, onSuccess}: QuickEntryFormProps) {
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      type: type,
      amount: "" as any,
      category: "",
      date: date || new Date().toISOString().split("T")[0],
      notes: "",
      status: type === 'income' ? 'Paid' : undefined,
    },
  });

  useEffect(() => {
    if (date) {
      form.setValue("date", date);
    }
  }, [date, form]);


  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      await addTransactionAction(values);
      toast({
        title: "Success",
        description: `Successfully added ${values.type}.`,
      });
      form.reset({
          type: values.type, 
          amount: "" as any, 
          category: "", 
          date: values.date, 
          notes: "",
          status: type === 'income' ? 'Paid' : undefined,
      });
      if(onSuccess) onSuccess();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to add transaction.",
      });
    }
  }

  const categories = type === 'income' ? incomeCategories : expenseCategories;
  const categoryLable = type === 'income' ? 'Source' : 'Category';
  const categoryPlaceholder = type === 'income' ? 'Select an income source' : 'Select an expense category';

  return (
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
             {type === 'income' && (
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel>Status</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="flex space-x-4"
                      >
                        <FormItem className="flex items-center space-x-2 space-y-0">
                          <FormControl>
                            <RadioGroupItem value="Paid" />
                          </FormControl>
                          <FormLabel className="font-normal">Paid</FormLabel>
                        </FormItem>
                        <FormItem className="flex items-center space-x-2 space-y-0">
                          <FormControl>
                            <RadioGroupItem value="Worked but not paid" />
                          </FormControl>
                          <FormLabel className="font-normal">Worked but not paid</FormLabel>
                        </FormItem>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
             <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Date</FormLabel>
                    <FormControl>
                        <Input type="date" {...field} value={field.value ?? ""} readOnly={!!date} />
                    </FormControl>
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
                    <Input type="number" placeholder="e.g. 50.00" {...field} value={field.value ?? ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{categoryLable}</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={categoryPlaceholder} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {categories.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
           <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes (Optional)</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Add a short note..." {...field} value={field.value ?? ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Adding..." : `Add ${type}`}
          </Button>
        </form>
      </Form>
  );
}
