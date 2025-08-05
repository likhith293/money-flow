import { getSavingsGoals } from "@/lib/data";
import AddGoal from "@/components/savings/add-goal";
import GoalCard from "@/components/savings/goal-card";

export default async function SavingsPage() {
    const savingsGoals = await getSavingsGoals();

    return (
        <div className="container mx-auto py-10">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold tracking-tight">Savings Goals</h2>
                <AddGoal />
            </div>
            {savingsGoals.length === 0 ? (
                 <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 p-12 text-center h-[450px]">
                    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-10 w-10 text-muted-foreground"><path d="M10.42 10.42 2.75 18.09l-1.5-1.5L8.91 8.91l1.51 1.51zM4 20l-1.5-1.5 2.09-2.09 1.5 1.5L4 20zm14.83-3.17-2.09-2.09-1.5 1.5 2.09 2.09 1.5-1.5zM12 1a2 2 0 0 0-2 2v2a2 2 0 0 0 4 0V3a2 2 0 0 0-2-2zM8.5 4.5a4 4 0 0 0-4 4v3h8v-3a4 4 0 0 0-4-4zM12 16a6 6 0 0 1 6 6h-2a4 4 0 0 0-8 0H6a6 6 0 0 1 6-6z"/></svg>
                    </div>
                    <h3 className="mt-4 text-lg font-semibold">No Savings Goals Yet</h3>
                    <p className="mb-4 mt-2 text-sm text-muted-foreground">
                        Get started by creating a new goal to save for.
                    </p>
                    <AddGoal />
                </div>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {savingsGoals.map((goal) => (
                       <GoalCard key={goal.id} goal={goal} />
                    ))}
                </div>
            )}
        </div>
    );
}
