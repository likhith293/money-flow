
"use client";

import * as React from "react";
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
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { addLoanAction } from "@/app/actions";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { cn } from "@/lib/utils";
import { CalendarIcon, Check, ChevronsUpDown } from "lucide-react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "../ui/command";
import { Calendar } from "../ui/calendar";
import { format } from "date-fns";

const formSchema = z.object({
  name: z.string().min(1, { message: "Name is required." }),
  amount: z.coerce.number().positive({ message: "Amount must be positive." }),
  lentDate: z.date({ required_error: "Lent date is required." }),
});

interface LentFormProps {
    existingNames: string[];
}

export default function LentForm({ existingNames }: LentFormProps) {
  const { toast } = useToast();
  const [open, setOpen] = React.useState(false)
  const [inputValue, setInputValue] = React.useState("")

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      amount: "" as any,
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      const submissionData = {
          ...values,
          lentDate: format(values.lentDate, 'yyyy-MM-dd')
      }
      await addLoanAction(submissionData);
      toast({
        title: "Success",
        description: `Successfully added loan entry.`,
      });
      form.reset({ name: "", amount: "" as any, lentDate: undefined });
      setInputValue("");
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to add loan entry.",
      });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Person's Name</FormLabel>
                <Popover open={open} onOpenChange={setOpen}>
                    <PopoverTrigger asChild>
                        <FormControl>
                        <Button
                            variant="outline"
                            role="combobox"
                            className={cn(
                            "w-full justify-between",
                            !field.value && "text-muted-foreground"
                            )}
                        >
                            {field.value || "Select or type a name"}
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                        </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                        <Command>
                            <CommandInput 
                              placeholder="Search name or add new..."
                              value={inputValue}
                              onValueChange={setInputValue}
                            />
                             <CommandList>
                                <CommandEmpty>
                                  <Button variant="ghost" className="w-full" onMouseDown={(e) => {
                                      e.preventDefault();
                                      field.onChange(inputValue);
                                      setOpen(false);
                                  }}>
                                    Add "{inputValue}"
                                  </Button>
                                </CommandEmpty>
                                <CommandGroup>
                                {existingNames.map((name) => (
                                    <CommandItem
                                      value={name}
                                      key={name}
                                      onSelect={(currentValue) => {
                                        form.setValue("name", currentValue === field.value ? "" : currentValue)
                                        setOpen(false)
                                      }}
                                    >
                                    <Check
                                        className={cn(
                                        "mr-2 h-4 w-4",
                                        name === field.value ? "opacity-100" : "opacity-0"
                                        )}
                                    />
                                    {name}
                                    </CommandItem>
                                ))}
                                </CommandGroup>
                            </CommandList>
                        </Command>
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
                <Input type="number" placeholder="e.g. 100.00" {...field} value={field.value ?? ''} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="lentDate"
          render={({ field }) => (
             <FormItem className="flex flex-col">
                <FormLabel>Lent Date</FormLabel>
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
          {form.formState.isSubmitting ? "Adding..." : "Add Loan"}
        </Button>
      </form>
    </Form>
  );
}
