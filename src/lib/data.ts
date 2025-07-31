import type { Transaction, Loan } from './types';
import { eachDayOfInterval, format, subDays, startOfDay } from 'date-fns';

// In-memory store for demonstration purposes
let transactions: Transaction[] = [
    { id: '1', type: 'income', amount: 20000, category: 'Salary', date: new Date(new Date().setDate(new Date().getDate()-15)).toISOString().split('T')[0], notes: 'Monthly salary' },
    { id: '2', type: 'expense', amount: 5000, category: 'Groceries', date: new Date(new Date().setDate(new Date().getDate()-10)).toISOString().split('T')[0], notes: 'Weekly shopping' },
    { id: '3', type: 'expense', amount: 12000, category: 'Rent', date: new Date(new Date().setDate(new Date().getDate()-5)).toISOString().split('T')[0] },
    { id: '4', type: 'income', amount: 3000, category: 'Freelance', date: new Date(new Date().setDate(new Date().getDate()-2)).toISOString().split('T')[0], notes: 'Web design project' },
    { id: '5', type: 'expense', amount: 2500, category: 'Transport', date: new Date().toISOString().split('T')[0], notes: 'Gas' },
];

let loans: Loan[] = [
    { id: '1', name: 'John Doe', amount: 5000, dueDate: new Date(new Date().setDate(new Date().getDate()+30)).toISOString().split('T')[0], status: 'Pending' },
    { id: '2', name: 'Jane Smith', amount: 2000, dueDate: new Date(new Date().setDate(new Date().getDate()-10)).toISOString().split('T')[0], status: 'Repaid' },
];

// --- TRANSACTIONS API ---
export async function getTransactions(options?: { type?: 'income' | 'expense', limit?: number }): Promise<Transaction[]> {
  let filteredTransactions = [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  
  if (options?.type) {
    filteredTransactions = filteredTransactions.filter(t => t.type === options.type);
  }
  
  if (options?.limit) {
    return filteredTransactions.slice(0, options.limit);
  }
  
  return filteredTransactions;
}

export async function addTransaction(transaction: Omit<Transaction, 'id' | 'date'> & { date?: string }): Promise<Transaction> {
  const newTransaction: Transaction = {
    ...transaction,
    id: (transactions.length + 1).toString(),
    date: transaction.date || new Date().toISOString().split('T')[0],
  };
  transactions.unshift(newTransaction);
  return newTransaction;
}

export async function getSummary() {
    const totalIncome = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
    const totalExpenses = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
    const balance = totalIncome - totalExpenses;
    return { totalIncome, totalExpenses, balance };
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
                if (t.type === 'income') {
                    daySummary.income += t.amount;
                } else {
                    daySummary.expense += t.amount;
                }
            }
        }
    });

    return summary;
}


// --- LOANS API ---
export async function getLoans(): Promise<Loan[]> {
  return [...loans].sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
}

export async function addLoan(loan: Omit<Loan, 'id' | 'status'>): Promise<Loan> {
  const newLoan: Loan = {
    ...loan,
    id: (loans.length + 1).toString(),
    status: 'Pending',
  };
  loans.unshift(newLoan);
  return newLoan;
}

export async function updateLoanStatus(id: string, status: 'Pending' | 'Repaid'): Promise<Loan | null> {
    const loanIndex = loans.findIndex(l => l.id === id);
    if(loanIndex > -1) {
        loans[loanIndex].status = status;
        return loans[loanIndex];
    }
    return null;
}
