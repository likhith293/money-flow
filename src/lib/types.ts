
export type Transaction = {
  id: string;
  type: 'income' | 'expense' | 'staff';
  amount: number;
  category: string;
  date: string;
  notes?: string;
  status?: 'Paid' | 'Worked but not paid'; // Specific to income/staff
  source?: 'Loan Lent' | 'Loan Repayment' | 'Loan Borrowed' | 'Loan Repaid' | 'Savings' | 'Recurring Payment';
  name?: string; // For staff payments
  hoursWorked?: number;
  bonus?: number;
  deductions?: number;
};

export type Loan = {
  id: string;
  name: string;
  amount: number;
  lentDate: string;
  status: 'Pending' | 'Repaid' | 'Partially Repaid';
  repayments?: Repayment[];
};

export type Repayment = {
  id: string;
  amount: number;
  date: string;
};

export type AggregatedLoan = {
  name: string;
  totalAmount: number;
  remainingAmount: number;
  lastLentDate: string;
  status: 'Pending' | 'Repaid' | 'Partially Repaid';
  loans: Loan[];
}

export type Borrowed = {
    id: string;
    name: string;
    amount: number;
    borrowedDate: string;
    status: 'Pending' | 'Repaid' | 'Partially Repaid';
    repayments?: Repayment[];
};

export type AggregatedBorrowed = {
    name: string;
    totalAmount: number;
    remainingAmount: number;
    lastBorrowedDate: string;
    status: 'Pending' | 'Repaid' | 'Partially Repaid';
    borrowed: Borrowed[];
}

export type SavingsGoal = {
    id: string;
    name: string;
    targetAmount: number;
    savedAmount: number;
    dueDate: string;
};

export type RecurringPayment = {
  id: string;
  name: string;
  amount: number;
  type: 'Subscription' | 'EMI';
  frequency: 'Monthly' | 'Annually';
  nextPaymentDate: string;
  category: string;
}
