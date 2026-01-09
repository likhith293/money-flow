# Money Flow

A personal finance management application built with Next.js and Supabase.

## Features

- Track income and expenses
- Manage loans (lent and borrowed)
- Set savings goals
- Track recurring payments
- Staff payment management
- Dashboard with financial summaries

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set up environment variables:
   Create a `.env.local` file with your Supabase credentials:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

3. Set up the database:
   Run the SQL schema from `supabase-schema.sql` in your Supabase SQL Editor.

4. Run the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:9002](http://localhost:9002) in your browser.

## Tech Stack

- **Next.js 15** - React framework
- **Supabase** - Backend and database
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Radix UI** - UI components
