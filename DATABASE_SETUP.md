# Database Setup Instructions

## Quick Setup

The error you're seeing (`Error fetching loans: {}`) indicates that the database tables haven't been created yet in Supabase.

### Steps to Fix:

1. **Open your Supabase Dashboard**
   - Go to: https://supabase.com/dashboard
   - Select your project: `rpavrkgfnddoursqfjnb`

2. **Navigate to SQL Editor**
   - Click on "SQL Editor" in the left sidebar
   - Click "New query"

3. **Run the Schema**
   - Open the file `supabase-schema.sql` in this project
   - Copy ALL the contents
   - Paste into the SQL Editor
   - Click "Run" (or press Ctrl+Enter)

4. **Verify Tables Created**
   - Go to "Table Editor" in the left sidebar
   - You should see these tables:
     - `transactions`
     - `loans`
     - `borrowed`
     - `savings_goals`
     - `recurring_payments`

5. **Restart Your Dev Server**
   ```bash
   npm run dev
   ```

## What the Schema Creates

- **transactions**: Stores all income, expense, and staff payments
- **loans**: Stores money lent to others
- **borrowed**: Stores money borrowed from others  
- **savings_goals**: Stores savings goals
- **recurring_payments**: Stores recurring subscriptions/EMIs

All tables include:
- Row Level Security (RLS) enabled
- Permissive policies (allows all operations)
- Proper indexes for performance
- UUID primary keys
- Timestamps for created_at

## Troubleshooting

If you still see errors after running the schema:

1. Check the Supabase SQL Editor for any error messages
2. Verify your `.env.local` file has the correct credentials
3. Check the browser console for detailed error messages
4. Make sure you're connected to the correct Supabase project
