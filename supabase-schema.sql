-- Create transactions table
CREATE TABLE IF NOT EXISTS transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  type TEXT NOT NULL CHECK (type IN ('income', 'expense', 'staff')),
  amount NUMERIC NOT NULL,
  category TEXT NOT NULL,
  date DATE NOT NULL,
  notes TEXT,
  status TEXT CHECK (status IN ('Paid', 'Worked but not paid')),
  source TEXT CHECK (source IN ('Loan Lent', 'Loan Repayment', 'Loan Borrowed', 'Loan Repaid', 'Savings', 'Recurring Payment')),
  name TEXT,
  hours_worked NUMERIC,
  bonus NUMERIC,
  deductions NUMERIC,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create loans table
CREATE TABLE IF NOT EXISTS loans (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  amount NUMERIC NOT NULL,
  lent_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Repaid', 'Partially Repaid')),
  repayments JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create borrowed table
CREATE TABLE IF NOT EXISTS borrowed (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  amount NUMERIC NOT NULL,
  borrowed_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Repaid', 'Partially Repaid')),
  repayments JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create savings_goals table
CREATE TABLE IF NOT EXISTS savings_goals (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  target_amount NUMERIC NOT NULL,
  saved_amount NUMERIC NOT NULL DEFAULT 0,
  due_date DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create recurring_payments table
CREATE TABLE IF NOT EXISTS recurring_payments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  amount NUMERIC NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('Subscription', 'EMI')),
  frequency TEXT NOT NULL CHECK (frequency IN ('Monthly', 'Annually')),
  next_payment_date DATE NOT NULL,
  category TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_type ON transactions(type);
CREATE INDEX IF NOT EXISTS idx_loans_lent_date ON loans(lent_date);
CREATE INDEX IF NOT EXISTS idx_borrowed_borrowed_date ON borrowed(borrowed_date);
CREATE INDEX IF NOT EXISTS idx_savings_goals_due_date ON savings_goals(due_date);
CREATE INDEX IF NOT EXISTS idx_recurring_payments_next_date ON recurring_payments(next_payment_date);

-- Enable Row Level Security (RLS) - you may want to adjust this based on your auth setup
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE loans ENABLE ROW LEVEL SECURITY;
ALTER TABLE borrowed ENABLE ROW LEVEL SECURITY;
ALTER TABLE savings_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE recurring_payments ENABLE ROW LEVEL SECURITY;

-- Create policies to allow all operations (adjust based on your auth requirements)
-- For now, allowing all operations - you should restrict this based on user authentication
CREATE POLICY "Allow all operations on transactions" ON transactions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on loans" ON loans FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on borrowed" ON borrowed FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on savings_goals" ON savings_goals FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on recurring_payments" ON recurring_payments FOR ALL USING (true) WITH CHECK (true);
