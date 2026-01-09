import type { Transaction, Loan, AggregatedLoan, Borrowed, AggregatedBorrowed, Repayment, SavingsGoal, RecurringPayment } from './types';
import { eachDayOfInterval, format, subDays, startOfDay, addMonths, addYears } from 'date-fns';
import { supabase } from './supabase';

// --- TRANSACTIONS API ---
export async function getTransactions(options?: { type?: 'income' | 'expense' | 'staff', limit?: number }): Promise<Transaction[]> {
  console.log('DEBUG: Getting transactions with options:', options);
  
  try {
    let query = supabase
      .from('transactions')
      .select('*')
      .order('date', { ascending: false });
    
    if (options?.type) {
      query = query.eq('type', options.type);
    }
    
    if (options?.limit) {
      query = query.limit(options.limit);
    }
    
    const { data, error } = await query;
    
    if (error) {
      console.error('Error fetching transactions:', error);
      // If table doesn't exist, return empty array
      if (error.code === '42P01' || error.message?.includes('does not exist')) {
        console.warn('Transactions table does not exist. Please run the SQL schema in Supabase.');
        return [];
      }
      return [];
    }
    
    return (data || []) as Transaction[];
  } catch (err) {
    console.error('Unexpected error fetching transactions:', err);
    return [];
  }
}

export async function addTransaction(transaction: Omit<Transaction, 'id'>): Promise<Transaction> {
  const newTransaction: Partial<Transaction> = {
    ...transaction,
    date: transaction.date || new Date().toISOString().split('T')[0],
  };
  
  if (newTransaction.type === 'income' && !newTransaction.status) {
    newTransaction.status = 'Paid'; // Default to Paid if not provided
  }
  if (newTransaction.type === 'staff') {
    newTransaction.category = 'Staff Payment';
  }
  
  const { data, error } = await supabase
    .from('transactions')
    .insert(newTransaction)
    .select()
    .single();
  
  if (error) {
    console.error('Error adding transaction:', error);
    throw error;
  }
  
  console.log('DEBUG: Added transaction:', data);
  return data as Transaction;
}

export async function updateTransaction(id: string, data: Partial<Omit<Transaction, 'id'>>): Promise<Transaction | null> {
  // First check if transaction exists and has a source
  const { data: existing, error: fetchError } = await supabase
    .from('transactions')
    .select('source')
    .eq('id', id)
    .single();
  
  if (fetchError || !existing) {
    return null;
  }
  
  if (existing.source) {
    throw new Error("Cannot update a transaction that is linked to another source.");
  }
  
  const { data: updated, error } = await supabase
    .from('transactions')
    .update(data)
    .eq('id', id)
    .select()
    .single();
  
  if (error) {
    console.error('Error updating transaction:', error);
    return null;
  }
  
  console.log('DEBUG: Updated transaction:', updated);
  return updated as Transaction;
}

export async function deleteTransaction(id: string): Promise<void> {
  // First check if transaction has a source
  const { data: existing, error: fetchError } = await supabase
    .from('transactions')
    .select('source')
    .eq('id', id)
    .single();
  
  if (fetchError) {
    throw fetchError;
  }
  
  if (existing?.source) {
    throw new Error("Cannot delete a transaction that is linked to another source.");
  }
  
  const { error } = await supabase
    .from('transactions')
    .delete()
    .eq('id', id);
  
  if (error) {
    console.error('Error deleting transaction:', error);
    throw error;
  }
  
  console.log('DEBUG: Deleted transaction:', id);
}

export async function getSummary() {
  const { data: transactions, error } = await supabase
    .from('transactions')
    .select('*');
  
  if (error) {
    console.error('Error fetching transactions for summary:', error);
    return { totalIncome: 0, totalExpenses: 0, balance: 0, totalLent: 0, totalBorrowed: 0 };
  }
  
  const totalIncome = (transactions || [])
    .filter((t: Transaction) => t.type === 'income' && t.status === 'Paid')
    .reduce((acc: number, t: Transaction) => acc + t.amount, 0);

  const totalExpenses = (transactions || [])
    .filter((t: Transaction) => t.type === 'expense' || t.type === 'staff')
    .reduce((acc: number, t: Transaction) => acc + t.amount, 0);

  // Get loans
  const { data: loans } = await supabase.from('loans').select('*');
  const totalLent = (loans || []).reduce((acc: number, l: Loan) => {
    const repaidAmount = l.repayments?.reduce((sum: number, r: Repayment) => sum + r.amount, 0) || 0;
    return acc + l.amount - repaidAmount;
  }, 0);
  
  // Get borrowed
  const { data: borrowed } = await supabase.from('borrowed').select('*');
  const totalBorrowed = (borrowed || []).reduce((acc: number, b: Borrowed) => {
    const repaidAmount = b.repayments?.reduce((sum: number, r: Repayment) => sum + r.amount, 0) || 0;
    return acc + b.amount - repaidAmount;
  }, 0);

  const balance = totalIncome - totalExpenses;

  return { totalIncome, totalExpenses, balance, totalLent, totalBorrowed };
}

export async function getMonthlySummary(): Promise<{ date: string; income: number; expense: number; }[]> {
  const today = startOfDay(new Date());
  const last30Days = subDays(today, 29);

  const dateRange = eachDayOfInterval({ start: last30Days, end: today });

  const summary = dateRange.map(date => ({
    date: format(date, 'MMM d'),
    income: 0,
    expense: 0,
  }));

  const { data: transactions } = await supabase
    .from('transactions')
    .select('*');

  (transactions || []).forEach((t: Transaction) => {
    const transactionDate = startOfDay(new Date(t.date));
    if (transactionDate >= last30Days && transactionDate <= today) {
      const dateStr = format(transactionDate, 'MMM d');
      const daySummary = summary.find(s => s.date === dateStr);
      if (daySummary) {
        if (t.type === 'income' && t.status === 'Paid') {
          daySummary.income += t.amount;
        } else if (t.type === 'expense' || t.type === 'staff') {
          daySummary.expense += t.amount;
        }
      }
    }
  });

  return summary;
}

async function getAggregatedCategories(type: 'income' | 'expense'): Promise<{ name: string; value: number }[]> {
  const categoryMap: { [key: string]: number } = {};
  
  let query = supabase.from('transactions').select('*');
  
  if (type === 'expense') {
    query = query.in('type', ['expense', 'staff']);
  } else {
    query = query.eq('type', type);
  }
  
  const { data: transactions } = await query;
  
  (transactions || []).forEach((t: Transaction) => {
    if (categoryMap[t.category]) {
      categoryMap[t.category] += t.amount;
    } else {
      categoryMap[t.category] = t.amount;
    }
  });

  return Object.entries(categoryMap)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

export async function getIncomeByCategory(): Promise<{ name: string; value: number }[]> {
  return getAggregatedCategories('income');
}

export async function getExpenseByCategory(): Promise<{ name: string; value: number }[]> {
  return getAggregatedCategories('expense');
}

// --- LOANS (LENT) API ---
export async function getLoans(): Promise<Loan[]> {
  try {
    const { data, error } = await supabase
      .from('loans')
      .select('*')
      .order('lent_date', { ascending: true });
    
    if (error) {
      console.error('Error fetching loans:', {
        message: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code,
        fullError: JSON.stringify(error, null, 2)
      });
      
      // If table doesn't exist, return empty array
      if (error.code === '42P01' || error.message?.includes('does not exist') || error.message?.includes('relation') && error.message?.includes('does not exist')) {
        console.warn('Loans table does not exist. Please run the SQL schema in Supabase.');
        return [];
      }
      
      // Return empty array for other errors to prevent app crash
      return [];
    }
    
    // Map database fields to application types
    return (data || []).map((loan: any) => ({
      id: loan.id,
      name: loan.name,
      amount: Number(loan.amount),
      lentDate: loan.lent_date,
      status: loan.status,
      repayments: (loan.repayments || []).map((r: any) => ({
        id: r.id,
        amount: Number(r.amount),
        date: r.date,
      })),
    })) as Loan[];
  } catch (err: any) {
    console.error('Unexpected error fetching loans:', {
      message: err?.message,
      stack: err?.stack,
      fullError: JSON.stringify(err, null, 2)
    });
    return [];
  }
}

export async function getAggregatedLoans(): Promise<AggregatedLoan[]> {
  const loans = await getLoans();
  const loansByName: Record<string, AggregatedLoan> = {};

  const sortedLoans = [...loans].sort((a, b) => new Date(a.lentDate).getTime() - new Date(b.lentDate).getTime());

  for (const loan of sortedLoans) {
    if (!loansByName[loan.name]) {
      loansByName[loan.name] = {
        name: loan.name,
        totalAmount: 0,
        remainingAmount: 0,
        lastLentDate: loan.lentDate,
        status: 'Repaid',
        loans: [],
      };
    }
    
    const totalRepayments = loan.repayments?.reduce((acc, r) => acc + r.amount, 0) || 0;
    const remainingOnThisLoan = loan.amount - totalRepayments;

    loansByName[loan.name].loans.push(loan);
    loansByName[loan.name].totalAmount += loan.amount;
    loansByName[loan.name].remainingAmount += remainingOnThisLoan;
    
    if (new Date(loan.lentDate) > new Date(loansByName[loan.name].lastLentDate)) {
      loansByName[loan.name].lastLentDate = loan.lentDate;
    }
  }
  
  // Determine status
  Object.values(loansByName).forEach(aggLoan => {
    if (aggLoan.remainingAmount <= 0) {
      aggLoan.status = 'Repaid';
      aggLoan.remainingAmount = 0;
    } else if (aggLoan.remainingAmount < aggLoan.totalAmount) {
      aggLoan.status = 'Partially Repaid';
    } else {
      aggLoan.status = 'Pending';
    }
  });

  return Object.values(loansByName).sort((a,b) => new Date(b.lastLentDate).getTime() - new Date(a.lastLentDate).getTime());
}

export async function addLoan(loan: Omit<Loan, 'id' | 'status' | 'repayments'>): Promise<Loan> {
  try {
    const { data, error } = await supabase
      .from('loans')
      .insert({
        name: loan.name,
        amount: loan.amount,
        lent_date: loan.lentDate,
        status: 'Pending',
        repayments: [],
      })
      .select()
      .single();
    
    if (error) {
      console.error('Error adding loan:', error);
      if (error.code === '42P01' || error.message?.includes('does not exist')) {
        throw new Error('Loans table does not exist. Please run the SQL schema in Supabase.');
      }
      throw error;
    }
    
    const newLoan: Loan = {
      id: data.id,
      name: data.name,
      amount: Number(data.amount),
      lentDate: data.lent_date,
      status: data.status,
      repayments: (data.repayments || []).map((r: any) => ({
        id: r.id,
        amount: Number(r.amount),
        date: r.date,
      })),
    };
    
    console.log('DEBUG: Added loan:', newLoan);
    
    // Add a corresponding expense transaction
    await addTransaction({
      type: 'expense',
      amount: newLoan.amount,
      category: 'Loan Lent',
      notes: `Lent to ${newLoan.name}`,
      date: newLoan.lentDate,
      source: 'Loan Lent',
    });
    
    return newLoan;
  } catch (err) {
    console.error('Unexpected error adding loan:', err);
    throw err;
  }
}

export async function addRepayment(loanId: string, repaymentAmount: number, repaymentDate: string): Promise<Repayment | null> {
  const { data: loanData, error: fetchError } = await supabase
    .from('loans')
    .select('*')
    .eq('id', loanId)
    .single();
  
  if (fetchError || !loanData) {
    return null;
  }
  
  const loan: Loan = {
    id: loanData.id,
    name: loanData.name,
    amount: loanData.amount,
    lentDate: loanData.lent_date,
    status: loanData.status,
    repayments: loanData.repayments || [],
  };
  
  if (!loan.repayments) {
    loan.repayments = [];
  }
  
  const totalRepaid = loan.repayments.reduce((acc, r) => acc + r.amount, 0);
  const maxRepayable = loan.amount - totalRepaid;

  if (repaymentAmount > maxRepayable) {
    throw new Error("Repayment amount cannot exceed the remaining balance.");
  }

  const newRepayment: Repayment = {
    id: `r${Date.now()}`,
    amount: repaymentAmount,
    date: repaymentDate,
  };
  
  loan.repayments.push(newRepayment);
  
  const newTotalRepaid = totalRepaid + repaymentAmount;
  const newStatus = newTotalRepaid >= loan.amount ? 'Repaid' : 'Partially Repaid';
  
  const { error: updateError } = await supabase
    .from('loans')
    .update({
      repayments: loan.repayments,
      status: newStatus,
    })
    .eq('id', loanId);
  
  if (updateError) {
    console.error('Error updating loan with repayment:', updateError);
    throw updateError;
  }
  
  console.log('DEBUG: Added repayment:', newRepayment);
  
  // Add a corresponding income transaction
  await addTransaction({
    type: 'income',
    amount: newRepayment.amount,
    category: 'Loan Repayment',
    notes: `Repayment from ${loan.name}`,
    date: newRepayment.date,
    status: 'Paid',
    source: 'Loan Repayment',
  });

  return newRepayment;
}

// --- BORROWED API ---
export async function getBorrowed(): Promise<Borrowed[]> {
  const { data, error } = await supabase
    .from('borrowed')
    .select('*')
    .order('borrowed_date', { ascending: true });
  
  if (error) {
    console.error('Error fetching borrowed:', error);
    return [];
  }
  
  return (data || []).map((item: any) => ({
    id: item.id,
    name: item.name,
    amount: item.amount,
    borrowedDate: item.borrowed_date,
    status: item.status,
    repayments: item.repayments || [],
  })) as Borrowed[];
}

export async function getAggregatedBorrowed(): Promise<AggregatedBorrowed[]> {
  const borrowed = await getBorrowed();
  const borrowedByName: Record<string, AggregatedBorrowed> = {};

  const sortedBorrowed = [...borrowed].sort((a, b) => new Date(a.borrowedDate).getTime() - new Date(b.borrowedDate).getTime());

  for (const item of sortedBorrowed) {
    if (!borrowedByName[item.name]) {
      borrowedByName[item.name] = {
        name: item.name,
        totalAmount: 0,
        remainingAmount: 0,
        lastBorrowedDate: item.borrowedDate,
        status: 'Repaid',
        borrowed: [],
      };
    }
    
    const totalRepayments = item.repayments?.reduce((acc, r) => acc + r.amount, 0) || 0;
    const remainingOnThisItem = item.amount - totalRepayments;

    borrowedByName[item.name].borrowed.push(item);
    borrowedByName[item.name].totalAmount += item.amount;
    borrowedByName[item.name].remainingAmount += remainingOnThisItem;
    
    if (new Date(item.borrowedDate) > new Date(borrowedByName[item.name].lastBorrowedDate)) {
      borrowedByName[item.name].lastBorrowedDate = item.borrowedDate;
    }
  }
  
  // Determine status
  Object.values(borrowedByName).forEach(aggItem => {
    if (aggItem.remainingAmount <= 0) {
      aggItem.status = 'Repaid';
      aggItem.remainingAmount = 0;
    } else if (aggItem.remainingAmount < aggItem.totalAmount) {
      aggItem.status = 'Partially Repaid';
    } else {
      aggItem.status = 'Pending';
    }
  });

  return Object.values(borrowedByName).sort((a,b) => new Date(b.lastBorrowedDate).getTime() - new Date(a.lastBorrowedDate).getTime());
}

export async function addBorrowed(item: Omit<Borrowed, 'id' | 'status' | 'repayments'>): Promise<Borrowed> {
  const { data, error } = await supabase
    .from('borrowed')
    .insert({
      name: item.name,
      amount: item.amount,
      borrowed_date: item.borrowedDate,
      status: 'Pending',
      repayments: [],
    })
    .select()
    .single();
  
  if (error) {
    console.error('Error adding borrowed:', error);
    throw error;
  }
  
  const newBorrowed: Borrowed = {
    id: data.id,
    name: data.name,
    amount: data.amount,
    borrowedDate: data.borrowed_date,
    status: data.status,
    repayments: data.repayments || [],
  };
  
  console.log('DEBUG: Added borrowed item:', newBorrowed);
  
  // Add a corresponding income transaction
  await addTransaction({
    type: 'income',
    amount: newBorrowed.amount,
    category: 'Loan Borrowed',
    notes: `Borrowed from ${newBorrowed.name}`,
    date: newBorrowed.borrowedDate,
    status: 'Paid',
    source: 'Loan Borrowed',
  });
  
  return newBorrowed;
}

export async function addBorrowedRepayment(borrowedId: string, repaymentAmount: number, repaymentDate: string): Promise<Repayment | null> {
  const { data: itemData, error: fetchError } = await supabase
    .from('borrowed')
    .select('*')
    .eq('id', borrowedId)
    .single();
  
  if (fetchError || !itemData) {
    return null;
  }
  
  const item: Borrowed = {
    id: itemData.id,
    name: itemData.name,
    amount: itemData.amount,
    borrowedDate: itemData.borrowed_date,
    status: itemData.status,
    repayments: itemData.repayments || [],
  };
  
  if (!item.repayments) {
    item.repayments = [];
  }
  
  const totalRepaid = item.repayments.reduce((acc, r) => acc + r.amount, 0);
  const maxRepayable = item.amount - totalRepaid;

  if (repaymentAmount > maxRepayable) {
    throw new Error("Repayment amount cannot exceed the remaining balance.");
  }

  const newRepayment: Repayment = {
    id: `br${Date.now()}`,
    amount: repaymentAmount,
    date: repaymentDate,
  };
  
  item.repayments.push(newRepayment);
  
  const newTotalRepaid = totalRepaid + repaymentAmount;
  const newStatus = newTotalRepaid >= item.amount ? 'Repaid' : 'Partially Repaid';
  
  const { error: updateError } = await supabase
    .from('borrowed')
    .update({
      repayments: item.repayments,
      status: newStatus,
    })
    .eq('id', borrowedId);
  
  if (updateError) {
    console.error('Error updating borrowed with repayment:', updateError);
    throw updateError;
  }
  
  console.log('DEBUG: Added borrowed repayment:', newRepayment);
  
  await addTransaction({
    type: 'expense',
    amount: newRepayment.amount,
    category: 'Loan Repaid',
    notes: `Repaid loan to ${item.name}`,
    date: newRepayment.date,
    source: 'Loan Repaid',
  });

  return newRepayment;
}

// --- SAVINGS API ---
export async function getSavingsGoals(): Promise<SavingsGoal[]> {
  const { data, error } = await supabase
    .from('savings_goals')
    .select('*')
    .order('due_date', { ascending: true });
  
  if (error) {
    console.error('Error fetching savings goals:', error);
    return [];
  }
  
  return (data || []).map((goal: any) => ({
    id: goal.id,
    name: goal.name,
    targetAmount: goal.target_amount,
    savedAmount: goal.saved_amount,
    dueDate: goal.due_date,
  })) as SavingsGoal[];
}

export async function addSavingsGoal(goal: Omit<SavingsGoal, 'id' | 'savedAmount'>): Promise<SavingsGoal> {
  const { data, error } = await supabase
    .from('savings_goals')
    .insert({
      name: goal.name,
      target_amount: goal.targetAmount,
      saved_amount: 0,
      due_date: goal.dueDate,
    })
    .select()
    .single();
  
  if (error) {
    console.error('Error adding savings goal:', error);
    throw error;
  }
  
  const newGoal: SavingsGoal = {
    id: data.id,
    name: data.name,
    targetAmount: data.target_amount,
    savedAmount: data.saved_amount,
    dueDate: data.due_date,
  };
  
  console.log('DEBUG: Added savings goal:', newGoal);
  return newGoal;
}

export async function addContributionToGoal(goalId: string, amount: number, date: string): Promise<SavingsGoal | null> {
  const { data: goalData, error: fetchError } = await supabase
    .from('savings_goals')
    .select('*')
    .eq('id', goalId)
    .single();
  
  if (fetchError || !goalData) {
    throw new Error("Savings goal not found.");
  }
  
  const goal: SavingsGoal = {
    id: goalData.id,
    name: goalData.name,
    targetAmount: goalData.target_amount,
    savedAmount: goalData.saved_amount,
    dueDate: goalData.due_date,
  };
  
  const newSavedAmount = goal.savedAmount + amount;

  if (newSavedAmount > goal.targetAmount) {
    throw new Error("Contribution amount exceeds the remaining target.");
  }

  const { data: updated, error: updateError } = await supabase
    .from('savings_goals')
    .update({ saved_amount: newSavedAmount })
    .eq('id', goalId)
    .select()
    .single();
  
  if (updateError) {
    console.error('Error updating savings goal:', updateError);
    throw updateError;
  }
  
  const updatedGoal: SavingsGoal = {
    id: updated.id,
    name: updated.name,
    targetAmount: updated.target_amount,
    savedAmount: updated.saved_amount,
    dueDate: updated.due_date,
  };
  
  console.log('DEBUG: Added contribution:', updatedGoal);

  // Create a corresponding expense transaction
  await addTransaction({
    type: 'expense',
    amount: amount,
    category: 'Savings',
    notes: `Contribution to "${goal.name}"`,
    date: date,
    source: 'Savings'
  });

  return updatedGoal;
}

// --- RECURRING PAYMENTS API ---
export async function getRecurringPayments(): Promise<RecurringPayment[]> {
  const { data, error } = await supabase
    .from('recurring_payments')
    .select('*')
    .order('next_payment_date', { ascending: true });
  
  if (error) {
    console.error('Error fetching recurring payments:', error);
    return [];
  }
  
  return (data || []).map((payment: any) => ({
    id: payment.id,
    name: payment.name,
    amount: payment.amount,
    type: payment.type,
    frequency: payment.frequency,
    nextPaymentDate: payment.next_payment_date,
    category: payment.category,
  })) as RecurringPayment[];
}

export async function getRecurringPaymentsByCategory(): Promise<{ category: string, value: number }[]> {
  const payments = await getRecurringPayments();
  const categoryMap: { [key: string]: number } = {};
  
  payments.forEach(p => {
    if (categoryMap[p.category]) {
      categoryMap[p.category] += p.frequency === 'Monthly' ? p.amount * 12 : p.amount;
    } else {
      categoryMap[p.category] = p.frequency === 'Monthly' ? p.amount * 12 : p.amount;
    }
  });
  
  return Object.entries(categoryMap).map(([category, value]) => ({ category, value }));
}

export async function addRecurringPayment(payment: Omit<RecurringPayment, 'id'>): Promise<RecurringPayment> {
  const { data, error } = await supabase
    .from('recurring_payments')
    .insert({
      name: payment.name,
      amount: payment.amount,
      type: payment.type,
      frequency: payment.frequency,
      next_payment_date: payment.nextPaymentDate,
      category: payment.category,
    })
    .select()
    .single();
  
  if (error) {
    console.error('Error adding recurring payment:', error);
    throw error;
  }
  
  const newPayment: RecurringPayment = {
    id: data.id,
    name: data.name,
    amount: data.amount,
    type: data.type,
    frequency: data.frequency,
    nextPaymentDate: data.next_payment_date,
    category: data.category,
  };
  
  console.log('DEBUG: Added recurring payment:', newPayment);
  return newPayment;
}

export async function updateRecurringPayment(id: string, data: Partial<Omit<RecurringPayment, 'id'>>): Promise<RecurringPayment | null> {
  const updateData: any = {};
  if (data.name) updateData.name = data.name;
  if (data.amount !== undefined) updateData.amount = data.amount;
  if (data.type) updateData.type = data.type;
  if (data.frequency) updateData.frequency = data.frequency;
  if (data.nextPaymentDate) updateData.next_payment_date = data.nextPaymentDate;
  if (data.category) updateData.category = data.category;
  
  const { data: updated, error } = await supabase
    .from('recurring_payments')
    .update(updateData)
    .eq('id', id)
    .select()
    .single();
  
  if (error) {
    console.error('Error updating recurring payment:', error);
    return null;
  }
  
  const updatedPayment: RecurringPayment = {
    id: updated.id,
    name: updated.name,
    amount: updated.amount,
    type: updated.type,
    frequency: updated.frequency,
    nextPaymentDate: updated.next_payment_date,
    category: updated.category,
  };
  
  console.log('DEBUG: Updated recurring payment:', updatedPayment);
  return updatedPayment;
}

export async function deleteRecurringPayment(id: string): Promise<void> {
  const { error } = await supabase
    .from('recurring_payments')
    .delete()
    .eq('id', id);
  
  if (error) {
    console.error('Error deleting recurring payment:', error);
    throw error;
  }
  
  console.log('DEBUG: Deleted recurring payment:', id);
}

export async function logRecurringPaymentAsExpense(id: string): Promise<void> {
  const { data: paymentData, error: fetchError } = await supabase
    .from('recurring_payments')
    .select('*')
    .eq('id', id)
    .single();
  
  if (fetchError || !paymentData) {
    throw new Error("Recurring payment not found.");
  }
  
  const payment: RecurringPayment = {
    id: paymentData.id,
    name: paymentData.name,
    amount: paymentData.amount,
    type: paymentData.type,
    frequency: paymentData.frequency,
    nextPaymentDate: paymentData.next_payment_date,
    category: paymentData.category,
  };
  
  console.log('DEBUG: Logging recurring payment as expense:', payment);

  // Log the expense
  await addTransaction({
    type: 'expense',
    amount: payment.amount,
    category: payment.category,
    notes: `Recurring payment: ${payment.name}`,
    date: payment.nextPaymentDate,
    source: 'Recurring Payment'
  });

  // Update the next payment date
  let nextDate = new Date(payment.nextPaymentDate);
  if (payment.frequency === "Monthly") {
    nextDate = addMonths(nextDate, 1);
  } else if (payment.frequency === "Annually") {
    nextDate = addYears(nextDate, 1);
  }
  
  const { error: updateError } = await supabase
    .from('recurring_payments')
    .update({ next_payment_date: nextDate.toISOString().split('T')[0] })
    .eq('id', id);
  
  if (updateError) {
    console.error('Error updating next payment date:', updateError);
    throw updateError;
  }
  
  console.log('DEBUG: Updated next payment date');
}
