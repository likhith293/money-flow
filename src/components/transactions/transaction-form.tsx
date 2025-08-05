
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
import { useEffect, useState } from "react";
import { Transaction } from "@/lib/types";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Calendar } from "../ui/calendar";
import { format } from "date-fns";
import { Switch } from "../ui/switch";

const formSchema = z.object({
  id: z.string().optional(),
  type: z.enum(["income", "expense"]),
  amount: z.coerce.number().positive({ message: "Amount must be positive." }),
  category: z.string().min(1, { message: "Category is required." }),
  date: z.date({ required_error: "Date is required" }),
  notes: z.string().optional(),
  status: z.enum(["Paid", "Worked but not paid"]).optional(),
  isRecurring: z.boolean().default(false),
  recurringFrequency: z.enum(["Monthly", "Annually"]).optional(),
  recurringType: z.enum(["Subscription", "EMI"]).optional(),
  name: z.string().optional(),
}).refine(data => {
    if (data.isRecurring) {
        return !!data.recurringFrequency && !!data.recurringType && !!data.name && data.name.length > 0;
    }
    return true;
}, {
    message: "Name, frequency and type are required for recurring payments.",
    path: ["isRecurring"],
});


const incomeCategories = ["Salary", "Freelance", "Investment", "Gift", "Consulting", "Other"];
const expenseCategories = ["Groceries", "Rent", "Transport", "Utilities", "Entertainment", "Savings", "Loan Repaid", "Loan Lent", "Other"];

interface TransactionFormProps {
    type: 'income' | 'expense';
    transaction?: Transaction;
    date?: string;
    onSuccess?: () => void;
}

export default function TransactionForm({type, transaction, date, onSuccess}: TransactionFormProps) {
  const { toast } = useToast();
  const isEditMode = !!transaction;
  const [isRecurring, setIsRecurring] = useState(false);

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
      isRecurring: false,
      recurringFrequency: "Monthly",
      recurringType: "Subscription",
      name: "",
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
              isRecurring: false,
              name: "",
          });
          setIsRecurring(false);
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
            {type === 'expense' && !isEditMode && (
                <FormField
                    control={form.control}
                    name="isRecurring"
                    render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                            <div className="space-y-0.5">
                                <FormLabel>Recurring Payment</FormLabel>
                                <FormMessage />
                            </div>
                            <FormControl>
                                <Switch
                                    checked={field.value}
                                    onCheckedChange={(checked) => {
                                        field.onChange(checked)
                                        setIsRecurring(checked)
                                    }}
                                />
                            </FormControl>
                        </FormItem>
                    )}
                />
            )}
             {isRecurring && type === 'expense' && !isEditMode && (
                <div className="space-y-4 rounded-lg border p-4">
                     <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Payment Name</FormLabel>
                            <FormControl>
                                <Input placeholder="e.g. Netflix, Home Loan EMI" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                    <FormField
                        control={form.control}
                        name="recurringType"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Type</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a type" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                <SelectItem value="Subscription">Subscription</SelectItem>
                                <SelectItem value="EMI">EMI</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                     <FormField
                        control={form.control}
                        name="recurringFrequency"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Frequency</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a frequency" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                <SelectItem value="Monthly">Monthly</SelectItem>
                                <SelectItem value="Annually">Annually</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                </div>
            )}
             <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                    <FormItem className="flex flex-col">
                        <FormLabel>Date of {isRecurring ? 'First Payment' : 'Transaction'}</FormLabel>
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
          <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? (isEditMode ? 'Updating...' : 'Adding...') : (isEditMode ? `Update ${type}` : `Add ${type}`)}
          </Button>
        </form>
      </Form>
  );
}
