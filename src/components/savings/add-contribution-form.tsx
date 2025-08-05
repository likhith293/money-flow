
"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import { addContributionAction } from "@/app/actions"
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover"
import { CalendarIcon } from "lucide-react"
import { cn, formatCurrency } from "@/lib/utils"
import { Calendar } from "../ui/calendar"
import { format } from "date-fns"
import { SavingsGoal } from "@/lib/types"

const baseSchema = z.object({
  goalId: z.string(),
  amount: z.coerce.number().positive({ message: "Amount must be positive." }),
  date: z.date({ required_error: "A contribution date is required." }),
})

interface AddContributionFormProps {
    goal: SavingsGoal;
    onSuccess: () => void;
    onCancel: () => void;
}

export default function AddContributionForm({ goal, onSuccess, onCancel }: AddContributionFormProps) {
  const { toast } = useToast()
  const remainingAmount = goal.targetAmount - goal.savedAmount;

  const formSchema = baseSchema.refine(data => data.amount <= remainingAmount, {
    message: `Amount cannot exceed remaining ${formatCurrency(remainingAmount)}`,
    path: ["amount"],
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      goalId: goal.id,
      amount: "" as any,
      date: new Date(),
    },
  })

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      const submissionData = {
          ...values,
          date: format(values.date, 'yyyy-MM-dd')
      }
      await addContributionAction(submissionData)
      toast({
        title: "Success",
        description: `Successfully contributed ${formatCurrency(values.amount)} to ${goal.name}.`,
      })
      form.reset()
      onSuccess()
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to add contribution.";
      toast({
        variant: "destructive",
        title: "Error",
        description: errorMessage,
      })
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
         <FormField
          control={form.control}
          name="amount"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Contribution Amount</FormLabel>
              <FormControl>
                <Input type="number" placeholder={`e.g., ${formatCurrency(5000)}`} {...field} value={field.value ?? ""} />
              </FormControl>
               <p className="text-xs text-muted-foreground pt-1">Remaining to save: {formatCurrency(remainingAmount)}</p>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="date"
          render={({ field }) => (
            <FormItem className="flex flex-col">
                <FormLabel>Date of Contribution</FormLabel>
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
        <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? "Saving..." : "Save Contribution"}
            </Button>
        </div>
      </form>
    </Form>
  )
}
