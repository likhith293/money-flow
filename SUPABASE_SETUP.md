# Supabase Setup Guide

## Step 1: Create Environment Variables File

Create a `.env.local` file in the root directory with the following content:

```
NEXT_PUBLIC_SUPABASE_URL=https://rpavrkgfnddoursqfjnb.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_RMqp7kh22r9mZUo41OaMag_AUPK-AaQ
```

## Step 2: Set Up Database Tables

1. Go to your Supabase project dashboard: https://rpavrkgfnddoursqfjnb.supabase.co
2. Navigate to the SQL Editor
3. Copy and paste the contents of `supabase-schema.sql` into the SQL Editor
4. Run the SQL script to create all necessary tables:
   - `transactions`
   - `loans`
   - `borrowed`
   - `savings_goals`
   - `recurring_payments`

## Step 3: Restart the Development Server

After creating the `.env.local` file, restart your Next.js development server:

```bash
npm run dev
```

## Database Schema

The following tables are created:

- **transactions**: Stores all income, expense, and staff payment transactions
- **loans**: Stores money lent to others with repayments stored as JSONB
- **borrowed**: Stores money borrowed from others with repayments stored as JSONB
- **savings_goals**: Stores savings goals with target and saved amounts
- **recurring_payments**: Stores recurring subscriptions and EMIs

All tables have Row Level Security (RLS) enabled with policies that allow all operations. You may want to restrict these based on your authentication requirements.

## Notes

- The `repayments` field in `loans` and `borrowed` tables is stored as JSONB array
- All date fields use PostgreSQL DATE type
- Amounts are stored as NUMERIC for precision
- Created timestamps are automatically added to all records
