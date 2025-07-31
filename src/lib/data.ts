import type { Transaction, Loan } from './types';

// In-memory store for demonstration purposes
let transactions: Transaction[] = [
    { id: '1', type: 'income', amount: 2000, category: 'Salary', date: new Date(new Date().setDate(new Date().getDate()-15)).toISOString().split('T')[0], notes: 'Monthly salary' },
    { id: '2', type: 'expense', amount: 50, category: 'Groceries', date: new Date(new Date().setDate(new Date().getDate()-10)).toISOString().split('T')[0], notes: 'Weekly shopping' },
    { id: '3', type: 'expense', amount: 1200, category: 'Rent', date: new Date(new Date().setDate(new Date().getDate()-5)).toISOString().split('T')[0] },
    { id: '4', type: 'income', amount: 300, category: 'Freelance', date: new Date(new Date().setDate(new Date().getDate()-2)).toISOString().split('T')[0], notes: 'Web design project' },
    { id: '5', type: 'expense', amount: 25, category: 'Transport', date: new Date().toISOString().split('T')[0], notes: 'Gas' },
];

let loans: Loan[] = [
    { id: '1', name: 'John Doe', amount: 500, dueDate: new Date(new Date().setDate(new Date().getDate()+30)).toISOString().split('T')[0], status: 'Pending' },
    { id: '2', name: 'Jane Smith', amount: 200, dueDate: new Date(new Date().setDate(new Date().getDate()-10)).toISOString().split('T')[0], status: 'Repaid' },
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
