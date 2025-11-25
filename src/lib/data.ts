
import type { Transaction, Loan, AggregatedLoan, Borrowed, AggregatedBorrowed, Repayment, SavingsGoal, RecurringPayment } from './types';
import { eachDayOfInterval, format, subDays, startOfDay, addMonths, addYears } from 'date-fns';

// In-memory store for demonstration purposes
let transactions: Transaction[] = [
    { id: '1', type: 'income', amount: 20000, category: 'Salary', date: new Date(new Date().setDate(new Date().getDate()-15)).toISOString().split('T')[0], notes: 'Monthly salary', status: 'Paid' },
    { id: '2', type: 'expense', amount: 5000, category: 'Groceries', date: new Date(new Date().setDate(new Date().getDate()-10)).toISOString().split('T')[0], notes: 'Weekly shopping' },
    { id: '3', type: 'expense', amount: 12000, category: 'Rent', date: new Date(new Date().setDate(new Date().getDate()-5)).toISOString().split('T')[0] },
    { id: '4', type: 'income', amount: 3000, category: 'Freelance', date: new Date(new Date().setDate(new Date().getDate()-2)).toISOString().split('T')[0], notes: 'Web design project', status: 'Paid' },
    { id: '5', type: 'expense', amount: 2500, category: 'Transport', date: new Date().toISOString().split('T')[0], notes: 'Gas' },
    { id: '6', type: 'income', amount: 4000, category: 'Consulting', date: new Date(new Date().setDate(new Date().getDate()-4)).toISOString().split('T')[0], status: 'Worked but not paid' },
    { id: '7', type: 'income', amount: 1500, category: 'Freelance', date: new Date(new Date().setDate(new Date().getDate()-5)).toISOString().split('T')[0], status: 'Worked but not paid' },
    { id: '8', type: 'income', amount: 2000, category: 'Freelance', date: new Date(new Date().setDate(new Date().getDate()-6)).toISOString().split('T')[0], status: 'Worked but not paid' },
];

let loans: Loan[] = [
    { id: 'l1', name: 'John Doe', amount: 5000, lentDate: new Date(new Date().setDate(new Date().getDate()-40)).toISOString().split('T')[0], status: 'Pending', repayments: [] },
    { id: 'l2', name: 'Jane Smith', amount: 2000, lentDate: new Date(new Date().setDate(new Date().getDate()-10)).toISOString().split('T')[0], status: 'Repaid', repayments: [{id: 'r1', amount: 2000, date: new Date(new Date().setDate(new Date().getDate()-10)).toISOString().split('T')[0]}]},
    { id: 'l3', name: 'John Doe', amount: 2500, lentDate: new Date(new Date().setDate(new Date().getDate()-5)).toISOString().split('T')[0], status: 'Pending', repayments: [] },
];

let borrowed: Borrowed[] = [
    { id: 'b1', name: 'Peter Pan', amount: 10000, borrowedDate: new Date(new Date().setDate(new Date().getDate()-20)).toISOString().split('T')[0], status: 'Pending', repayments: [] },
];

let savingsGoals: SavingsGoal[] = [
    {
        id: "sg1",
        name: "Buy Gold",
        targetAmount: 50000,
        savedAmount: 15000,
        dueDate: "2024-12-31",
    },
    {
        id: "sg2",
        name: "Vacation Fund",
        targetAmount: 100000,
        savedAmount: 75000,
        dueDate: "2025-06-30",
    }
];

let recurringPayments: RecurringPayment[] = [
    { id: 'rp1', name: "Netflix", type: 'Subscription', amount: 649, frequency: "Monthly", nextPaymentDate: "2024-07-15", category: "Entertainment" },
    { id: 'rp2', name: "Health Insurance", type: 'Subscription', amount: 12000, frequency: "Annually", nextPaymentDate: "2024-08-01", category: "Insurance" },
    { id: 'rp3', name: "Spotify", type: 'Subscription', amount: 129, frequency: "Monthly", nextPaymentDate: "2024-07-20", category: "Entertainment" },
    { id: 'rp4', name: "Car Insurance", type: 'Subscription', amount: 8000, frequency: "Annually", nextPaymentDate: "2024-09-10", category: "Insurance" },
    { id: 'rp5', name: "Home Loan", type: 'EMI', amount: 25000, frequency: "Monthly", nextPaymentDate: "2024-08-05", category: "Loan" },
];


// --- TRANSACTIONS API ---
export async function getTransactions(options?: { type?: 'income' | 'expense' | 'staff', limit?: number }): Promise<Transaction[]> {
  console.log('DEBUG: Getting transactions with options:', options);
  let filteredTransactions = [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  
  if (options?.type) {
    filteredTransactions = filteredTransactions.filter(t => t.type === options.type);
  }
  
  if (options?.limit) {
    return filteredTransactions.slice(0, options.limit);
  }
  
  return filteredTransactions;
}

export async function addTransaction(transaction: Omit<Transaction, 'id'>): Promise<Transaction> {
  const newTransaction: Transaction = {
    ...transaction,
    id: `t${Date.now()}`,
    date: transaction.date || new Date().toISOString().split('T')[0],
  };
   if (newTransaction.type === 'income' && !newTransaction.status) {
    newTransaction.status = 'Paid'; // Default to Paid if not provided
  }
  if (newTransaction.type === 'staff') {
    newTransaction.category = 'Staff Payment';
  }
  transactions.unshift(newTransaction);
  console.log('DEBUG: Added transaction. Current transactions:', transactions);
  return newTransaction;
}

export async function updateTransaction(id: string, data: Partial<Omit<Transaction, 'id'>>): Promise<Transaction | null> {
    const index = transactions.findIndex(t => t.id === id);
    if (index === -1) return null;

    if (transactions[index].source) {
        throw new Error("Cannot update a transaction that is linked to another source.");
    }

    transactions[index] = { ...transactions[index], ...data };
    console.log('DEBUG: Updated transaction. Current transactions:', transactions);
    return transactions[index];
}

export async function deleteTransaction(id: string): Promise<void> {
    const index = transactions.findIndex(t => t.id === id);
    if (index > -1 && transactions[index].source) {
        throw new Error("Cannot delete a transaction that is linked to another source.");
    }
    transactions = transactions.filter(t => t.id !== id);
    console.log('DEBUG: Deleted transaction. Current transactions:', transactions);
}

export async function getSummary() {
    const totalIncome = transactions
        .filter(t => t.type === 'income' && t.status === 'Paid')
        .reduce((acc, t) => acc + t.amount, 0);

    const totalExpenses = transactions
        .filter(t => t.type === 'expense' || t.type === 'staff')
        .reduce((acc, t) => acc + t.amount, 0);

    const totalLent = loans.reduce((acc, l) => {
        const repaidAmount = l.repayments?.reduce((sum, r) => sum + r.amount, 0) || 0;
        return acc + l.amount - repaidAmount;
    }, 0);
    
    const totalBorrowed = borrowed.reduce((acc, b) => {
        const repaidAmount = b.repayments?.reduce((sum, r) => sum + r.amount, 0) || 0;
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

    transactions.forEach(t => {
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
    const relevantTransactions = transactions.filter(t => {
      if (type === 'expense') {
        return t.type === 'expense' || t.type === 'staff';
      }
      return t.type === type;
    });

    relevantTransactions.forEach(t => {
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
  return [...loans].sort((a, b) => new Date(a.lentDate).getTime() - new Date(b.lentDate).getTime());
}

export async function getAggregatedLoans(): Promise<AggregatedLoan[]> {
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
  const newLoan: Loan = {
    ...loan,
    id: `l${Date.now()}`,
    status: 'Pending',
    repayments: [],
  };
  loans.unshift(newLoan);
  console.log('DEBUG: Added loan. Current loans:', loans);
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
}

export async function addRepayment(loanId: string, repaymentAmount: number, repaymentDate: string): Promise<Repayment | null> {
    const loan = loans.find(l => l.id === loanId);
    if (!loan) return null;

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
    console.log('DEBUG: Added repayment. Current loans:', loans);

    const newTotalRepaid = totalRepaid + repaymentAmount;
    if (newTotalRepaid >= loan.amount) {
        loan.status = 'Repaid';
    } else {
        loan.status = 'Partially Repaid';
    }
    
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
    return [...borrowed].sort((a, b) => new Date(a.borrowedDate).getTime() - new Date(b.borrowedDate).getTime());
}

export async function getAggregatedBorrowed(): Promise<AggregatedBorrowed[]> {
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
    const newBorrowed: Borrowed = {
        ...item,
        id: `b${Date.now()}`,
        status: 'Pending',
        repayments: []
    };
    borrowed.unshift(newBorrowed);
    console.log('DEBUG: Added borrowed item. Current borrowed:', borrowed);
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
    const item = borrowed.find(b => b.id === borrowedId);
    if (!item) return null;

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
    console.log('DEBUG: Added borrowed repayment. Current borrowed:', borrowed);

    const newTotalRepaid = totalRepaid + repaymentAmount;
    if (newTotalRepaid >= item.amount) {
        item.status = 'Repaid';
    } else {
        item.status = 'Partially Repaid';
    }
    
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
    return [...savingsGoals].sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
}

export async function addSavingsGoal(goal: Omit<SavingsGoal, 'id' | 'savedAmount'>): Promise<SavingsGoal> {
    const newGoal: SavingsGoal = {
        ...goal,
        id: `sg${Date.now()}`,
        savedAmount: 0,
    };
    savingsGoals.unshift(newGoal);
    console.log('DEBUG: Added savings goal. Current goals:', savingsGoals);
    return newGoal;
}

export async function addContributionToGoal(goalId: string, amount: number, date: string): Promise<SavingsGoal | null> {
    const goalIndex = savingsGoals.findIndex(g => g.id === goalId);
    if (goalIndex === -1) {
        throw new Error("Savings goal not found.");
    }

    const goal = savingsGoals[goalIndex];
    const newSavedAmount = goal.savedAmount + amount;

    if (newSavedAmount > goal.targetAmount) {
        throw new Error("Contribution amount exceeds the remaining target.");
    }

    savingsGoals[goalIndex] = { ...goal, savedAmount: newSavedAmount };
    console.log('DEBUG: Added contribution. Current goals:', savingsGoals);

    // Create a corresponding expense transaction
    await addTransaction({
        type: 'expense',
        amount: amount,
        category: 'Savings',
        notes: `Contribution to "${goal.name}"`,
        date: date,
        source: 'Savings'
    });

    return savingsGoals[goalIndex];
}

// --- RECURRING PAYMENTS API ---
export async function getRecurringPayments(): Promise<RecurringPayment[]> {
    return [...recurringPayments].sort((a,b) => new Date(a.nextPaymentDate).getTime() - new Date(b.nextPaymentDate).getTime());
}

export async function getRecurringPaymentsByCategory(): Promise<{ category: string, value: number }[]> {
    const categoryMap: { [key: string]: number } = {};
    recurringPayments.forEach(p => {
        if (categoryMap[p.category]) {
            categoryMap[p.category] += p.frequency === 'Monthly' ? p.amount * 12 : p.amount;
        } else {
            categoryMap[p.category] = p.frequency === 'Monthly' ? p.amount * 12 : p.amount;
        }
    });
    return Object.entries(categoryMap).map(([category, value]) => ({ category, value }));
}

export async function addRecurringPayment(payment: Omit<RecurringPayment, 'id'>): Promise<RecurringPayment> {
    const newPayment: RecurringPayment = {
        ...payment,
        id: `rp${Date.now()}`
    };
    recurringPayments.unshift(newPayment);
    console.log('DEBUG: Added recurring payment. Current payments:', recurringPayments);
    return newPayment;
}

export async function updateRecurringPayment(id: string, data: Partial<Omit<RecurringPayment, 'id'>>): Promise<RecurringPayment | null> {
    const index = recurringPayments.findIndex(p => p.id === id);
    if (index === -1) return null;

    recurringPayments[index] = { ...recurringPayments[index], ...data };
    console.log('DEBUG: Updated recurring payment. Current payments:', recurringPayments);
    return recurringPayments[index];
}

export async function deleteRecurringPayment(id: string): Promise<void> {
    recurringPayments = recurringPayments.filter(p => p.id !== id);
    console.log('DEBUG: Deleted recurring payment. Current payments:', recurringPayments);
}

export async function logRecurringPaymentAsExpense(id: string): Promise<void> {
    const paymentIndex = recurringPayments.findIndex(p => p.id === id);
    if (paymentIndex === -1) {
        throw new Error("Recurring payment not found.");
    }
    
    const payment = recurringPayments[paymentIndex];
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
    
    recurringPayments[paymentIndex].nextPaymentDate = nextDate.toISOString().split('T')[0];
    console.log('DEBUG: Updated next payment date. Current payments:', recurringPayments);
}
