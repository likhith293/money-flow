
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
import { addTransactionAction, updateTransactionAction } from "@/app/actions";
import { useEffect } from "react";
import { Transaction } from "@/lib/types";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Calendar } from "../ui/calendar";
import { format } from "date-fns";
import { expenseCategoriesConfig, incomeCategoriesConfig } from "@/lib/config";

const formSchema = z.object({
  id: z.string().optional(),
  type: z.enum(["income", "expense"]),
  amount: z.coerce.number().positive({ message: "Amount must be positive." }).min(1, "Amount must be at least 1.").max(10000000, "Amount cannot exceed 1,00,00,000."),
  category: z.string().min(1, { message: "Category is required." }),
  date: z.date({ required_error: "Date is required" }).max(new Date(), { message: "Date cannot be in the future." }),
  notes: z.string().max(500, { message: "Notes cannot exceed 500 characters." }).optional(),
  status: z.enum(["Paid", "Worked but not paid"]).optional(),
});

const incomeCategories = Object.keys(incomeCategoriesConfig);
const expenseCategories = Object.keys(expenseCategoriesConfig);

interface TransactionFormProps {
    type: 'income' | 'expense';
    transaction?: Transaction;
    date?: string;
    onSuccess?: () => void;
}

export default function TransactionForm({type, transaction, date, onSuccess}: TransactionFormProps) {
  const { toast } = useToast();
  const isEditMode = !!transaction;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      id: transaction?.id || undefined,
      type: transaction?.type || type,
      amount: transaction?.amount || "" as any,
      category: transaction?.category || "",
      date: date ? new Date(date) : (transaction?.date ? new Date(transaction.date) : new Date()),
      notes: transaction?.notes || "",
      status: transaction?.status || (type === 'income' ? 'Paid' : undefined),
    },
  });

  useEffect(() => {
    if (transaction) {
      form.reset({
        id: transaction.id,
        type: transaction.type,
        amount: transaction.amount,
        category: transaction.category,
        date: new Date(transaction.date),
        notes: transaction.notes || "",
        status: transaction.status,
      });
    } else if (date) {
        form.setValue("date", new Date(date))
    }
  }, [transaction, date, form]);


  async function onSubmit(values: z.infer<typeof formSchema>) {
    const action = isEditMode ? updateTransactionAction : addTransactionAction;
    const actionName = isEditMode ? 'updated' : 'added';
    
    const submissionData = {
        ...values,
        date: format(values.date, 'yyyy-MM-dd'),
    }

    try {
      await action(submissionData);
      toast({
        title: "Success",
        description: `Successfully ${actionName} ${values.type}.`,
      });
      if (!isEditMode) {
          form.reset({
              ...values, 
              amount: "" as any, 
              category: "", 
              notes: "",
              status: type === 'income' ? 'Paid' : undefined,
          });
      }
      if(onSuccess) onSuccess();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: `Failed to ${isEditMode ? 'update' : 'add'} transaction.`,
      });
    }
  }

  const categories = type === 'income' ? incomeCategories : expenseCategories;
  const categoryLable = type === 'income' ? 'Source' : 'Category';
  const categoryPlaceholder = type === 'income' ? 'Select an income source' : 'Select an expense category';
  const isDateReadOnly = !!date && !isEditMode;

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
                    <FormItem className="flex flex-col">
                        <FormLabel>Date of Transaction</FormLabel>
                        <Popover>
                            <PopoverTrigger asChild>
                            <FormControl>
                                <Button
                                variant={"outline"}
                                className={cn(
                                    "w-full pl-3 text-left font-normal",
                                    !field.value && "text-muted-foreground"
                                )}
                                disabled={isDateReadOnly}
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
                                disabled={(day) => isDateReadOnly || day > new Date() || day < new Date("1900-01-01")}
                                initialFocus
                            />
                            </PopoverContent>
                        </Popover>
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
                  <Select onValueChange={field.onChange} value={field.value}>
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
          <Button type="submit" className="w-full" disabled={form.formState.isSubmitting || !form.formState.isValid}>
            {form.formState.isSubmitting ? (isEditMode ? 'Updating...' : 'Adding...') : (isEditMode ? `Update ${type}` : `Add ${type}`)}
          </Button>
        </form>
      </Form>
  );
}
