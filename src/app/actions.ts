"use server";

import { revalidatePath } from "next/cache";
import * as z from "zod";
import { addTransaction, addLoan, updateLoanStatus } from "@/lib/data";

const transactionSchema = z.object({
  type: z.enum(["income", "expense"]),
  amount: z.coerce.number().positive(),
  category: z.string().min(1),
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
  revalidatePath("/lent");
}

export async function updateLoanStatusAction(name: string, status: 'Pending' | 'Repaid') {
    const repaidAmount = await updateLoanStatus(name, status);
    
    if (status === 'Repaid' && repaidAmount) {
        await addTransaction({
            type: 'income',
            amount: repaidAmount,
            category: 'Loan Repayment',
            notes: `Repayment from ${name}`,
        });
        revalidatePath("/");
        revalidatePath("/income");
    }
    
    revalidatePath("/lent");
}
