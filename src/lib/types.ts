export type Transaction = {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  date: string;
  notes?: string;
};

export type Loan = {
  id: string;
  name: string;
  amount: number;
  lentDate: string;
  status: 'Pending' | 'Repaid';
};

export type AggregatedLoan = {
  name: string;
  totalAmount: number;
  lastLentDate: string;
  status: 'Pending' | 'Repaid';
  loanIds: string[];
}

export type Borrowed = {
    id: string;
    name: string;
    amount: number;
    borrowedDate: string;
    status: 'Pending' | 'Repaid';
};

export type AggregatedBorrowed = {
    name: string;
    totalAmount: number;
    lastBorrowedDate: string;
    status: 'Pending' | 'Repaid';
    borrowedIds: string[];
}
