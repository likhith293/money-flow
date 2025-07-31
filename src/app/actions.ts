"use server";

import { revalidatePath } from "next/cache";
import * as z from "zod";
import { addTransaction, addLoan, addRepayment, addBorrowed, updateBorrowedStatus } from "@/lib/data";

const transactionSchema = z.object({
  type: z.enum(["income", "expense"]),
  amount: z.coerce.number().positive(),
  category: z.string().min(1),
  date: z.string().min(1, "Date is required."),
  notes: z.string().optional(),
});

export async function addTransactionAction(data: z.infer<typeof transactionSchema>) {
  const validatedData = transactionSchema.parse(data);
  await addTransaction(validatedData);
  revalidatePath("/");
  revalidatePath(`/${validatedData.type}s`);
}

const loanSchema = z.object({
  name: z.string().min(1, "Name is required"),
  amount: z.coerce.number().positive("Amount must be positive"),
  lentDate: z.string().min(1, "Lent date is required"),
});

export async function addLoanAction(data: z.infer<typeof loanSchema>) {
  const validatedData = loanSchema.parse(data);
  await addLoan(validatedData);
  
  // Deduct from balance
  await addTransaction({
      type: 'expense',
      amount: validatedData.amount,
      category: 'Loan Lent',
      notes: `Lent to ${validatedData.name}`,
      date: validatedData.lentDate,
  });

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
    
    await addTransaction({
        type: 'income',
        amount: validatedData.amount,
        category: 'Loan Repayment',
        notes: `Repayment for loan ID ${validatedData.loanId}`,
        date: validatedData.date,
    });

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

    // Add to balance
    await addTransaction({
        type: 'income',
        amount: validatedData.amount,
        category: 'Loan Borrowed',
        notes: `Borrowed from ${validatedData.name}`,
        date: validatedData.borrowedDate,
    });

    revalidatePath("/");
    revalidatePath("/borrowed");
    revalidatePath("/income");
}

export async function updateBorrowedStatusAction(name: string, status: 'Repaid') {
    const repaidAmount = await updateBorrowedStatus(name, status);

    if (status === 'Repaid' && repaidAmount) {
        await addTransaction({
            type: 'expense',
            amount: repaidAmount,
            category: 'Loan Repaid',
            notes: `Repaid to ${name}`,
            date: new Date().toISOString().split('T')[0], // Use current date for repayment expense
        });
        revalidatePath("/");
        revalidatePath("/expenses");
    }

    revalidatePath("/borrowed");
}
