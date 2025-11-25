
"use server";

import { revalidatePath } from "next/cache";
import * as z from "zod";
import { addTransaction, addLoan, addRepayment, addBorrowed, addBorrowedRepayment, updateTransaction, deleteTransaction, addSavingsGoal, addContributionToGoal, addRecurringPayment, updateRecurringPayment, deleteRecurringPayment, logRecurringPaymentAsExpense } from "@/lib/data";
import { addMonths, addYears, format } from "date-fns";

const transactionSchema = z.object({
  id: z.string().optional(),
  type: z.enum(["income", "expense", "staff"]),
  amount: z.coerce.number().positive(),
  category: z.string().min(1),
  date: z.string().min(1, "Date is required."),
  notes: z.string().optional(),
  status: z.enum(["Paid", "Worked but not paid"]).optional(),
  name: z.string().optional(), // For staff
});

export async function addTransactionAction(data: z.infer<typeof transactionSchema>) {
  const validatedData = transactionSchema.parse(data);
  
  await addTransaction(validatedData);
  
  revalidatePath("/");
  revalidatePath(`/${validatedData.type}s`);
  if (validatedData.type === 'staff') {
    revalidatePath('/expenses');
    revalidatePath('/staff');
  }
}

export async function updateTransactionAction(data: z.infer<typeof transactionSchema>) {
    const validatedData = transactionSchema.parse(data);
    if (!validatedData.id) {
        throw new Error("Transaction ID is required for an update.");
    }
    await updateTransaction(validatedData.id, validatedData);
    revalidatePath("/");
    revalidatePath(`/${validatedData.type}s`);
     if (validatedData.type === 'staff') {
        revalidatePath('/expenses');
        revalidatePath('/staff');
    }
}

export async function deleteTransactionAction(id: string, type: 'income' | 'expense' | 'staff') {
    await deleteTransaction(id);
    revalidatePath("/");
    revalidatePath(`/${type}s`);
    if (type === 'staff') {
        revalidatePath('/expenses');
        revalidatePath('/staff');
    }
}


const loanSchema = z.object({
  name: z.string().min(1, "Name is required"),
  amount: z.coerce.number().positive("Amount must be positive"),
  lentDate: z.string().min(1, "Lent date is required"),
});

export async function addLoanAction(data: z.infer<typeof loanSchema>) {
  const validatedData = loanSchema.parse(data);
  await addLoan(validatedData);
  
  revalidatePath("/");
  revalidatePath("/lent");
  revalidatePath("/expenses");
}

const repaymentSchema = z.object({
    loanId: z.string(),
    amount: z.coerce.number().positive("Amount must be positive"),
    date: z.string().min(1, "Repayment date is required"),
});

export async function addRepaymentAction(data: z.infer<typeof repaymentSchema>) {
    const validatedData = repaymentSchema.parse(data);
    await addRepayment(validatedData.loanId, validatedData.amount, validatedData.date);
    
    revalidatePath("/");
    revalidatePath("/lent");
    revalidatePath("/income");
}


const borrowedSchema = z.object({
    name: z.string().min(1, "Name is required"),
    amount: z.coerce.number().positive("Amount must be positive"),
    borrowedDate: z.string().min(1, "Borrowed date is required"),
});

export async function addBorrowedAction(data: z.infer<typeof borrowedSchema>) {
    const validatedData = borrowedSchema.parse(data);
    await addBorrowed(validatedData);

    revalidatePath("/");
    revalidatePath("/borrowed");
    revalidatePath("/income");
}

const borrowedRepaymentSchema = z.object({
    borrowedId: z.string(),
    amount: z.coerce.number().positive("Amount must be positive"),
    date: z.string().min(1, "Repayment date is required"),
});

export async function addBorrowedRepaymentAction(data: z.infer<typeof borrowedRepaymentSchema>) {
    const validatedData = borrowedRepaymentSchema.parse(data);
    await addBorrowedRepayment(validatedData.borrowedId, validatedData.amount, validatedData.date);
    
    revalidatePath("/");
    revalidatePath("/borrowed");
    revalidatePath("/expenses");
}

const savingsGoalSchema = z.object({
    name: z.string().min(1, "Goal name is required"),
    targetAmount: z.coerce.number().positive("Target amount must be positive"),
    dueDate: z.string().min(1, "Due date is required"),
});

export async function addSavingsGoalAction(data: z.infer<typeof savingsGoalSchema>) {
    const validatedData = savingsGoalSchema.parse(data);
    await addSavingsGoal(validatedData);
    revalidatePath("/savings");
}

const contributionSchema = z.object({
    goalId: z.string(),
    amount: z.coerce.number().positive("Amount must be positive"),
    date: z.string().min(1, "Contribution date is required"),
});

export async function addContributionAction(data: z.infer<typeof contributionSchema>) {
    const validatedData = contributionSchema.parse(data);
    await addContributionToGoal(validatedData.goalId, validatedData.amount, validatedData.date);
    revalidatePath("/savings");
    revalidatePath("/");
    revalidatePath("/expenses");
}

const recurringPaymentSchema = z.object({
    id: z.string().optional(),
    name: z.string().min(1, "Name is required"),
    amount: z.coerce.number().positive("Amount must be positive"),
    type: z.enum(["Subscription", "EMI"]),
    frequency: z.enum(["Monthly", "Annually"]),
    nextPaymentDate: z.string().min(1, "Next payment date is required"),
    category: z.string().min(1, "Category is required"),
});

export async function addRecurringPaymentAction(data: z.infer<typeof recurringPaymentSchema>) {
    const validatedData = recurringPaymentSchema.parse(data);
    await addRecurringPayment(validatedData);
    revalidatePath("/recurring");
}

export async function updateRecurringPaymentAction(data: z.infer<typeof recurringPaymentSchema>) {
    const validatedData = recurringPaymentSchema.parse(data);
    if (!validatedData.id) {
        throw new Error("ID is required for an update.");
    }
    await updateRecurringPayment(validatedData.id, validatedData);
    revalidatePath("/recurring");
}

export async function deleteRecurringPaymentAction(id: string) {
    await deleteRecurringPayment(id);
    revalidatePath("/recurring");
}

export async function logRecurringPaymentExpenseAction(id: string) {
    await logRecurringPaymentAsExpense(id);
    revalidatePath("/recurring");
    revalidatePath("/expenses");
    revalidatePath("/");
}
