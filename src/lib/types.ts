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
  dueDate: string;
  status: 'Pending' | 'Repaid';
};
