"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatCurrency } from "@/lib/utils";
import { SavingsGoal } from "@/lib/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog"
import { format } from "date-fns";
import { Button } from "../ui/button";
import { Separator } from "../ui/separator";
import AddContributionForm from "./add-contribution-form";
import { motion } from "framer-motion";

interface GoalCardProps {
    goal: SavingsGoal;
}

export default function GoalCard({ goal }: GoalCardProps) {
    const [isOpen, setIsOpen] = React.useState(false);
    const [showAddForm, setShowAddForm] = React.useState(false);
    
    const progress = (goal.savedAmount / goal.targetAmount) * 100;
    const remainingAmount = goal.targetAmount - goal.savedAmount;

    const handleOpenChange = (open: boolean) => {
        setIsOpen(open);
        if (!open) {
            // Reset form state when dialog closes
            setShowAddForm(false);
        }
    }
    
    const handleSuccess = () => {
        setShowAddForm(false);
        // Optionally, could keep the dialog open, but closing is simpler UX
        setIsOpen(false);
    }

    return (
        <Dialog open={isOpen} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <Card className="cursor-pointer hover:shadow-lg transition-shadow h-full">
                    <CardHeader>
                        <CardTitle>{goal.name}</CardTitle>
                        <CardDescription>Due by {format(new Date(goal.dueDate), "PPP")}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <Progress value={progress} />
                            <div className="flex justify-between text-sm text-muted-foreground">
                                <span>{formatCurrency(goal.savedAmount)}</span>
                                <span>{formatCurrency(goal.targetAmount)}</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>
              </motion.div>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{goal.name}</DialogTitle>
                     <DialogDescription>Due by {format(new Date(goal.dueDate), "PPP")}</DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <div className="flex justify-between items-baseline">
                            <span className="text-muted-foreground">Progress</span>
                            <span className="font-semibold text-2xl">{formatCurrency(goal.savedAmount)}</span>
                        </div>
                        <Progress value={progress} />
                        <div className="flex justify-between text-sm text-muted-foreground">
                            <span>of {formatCurrency(goal.targetAmount)}</span>
                             <span>{progress.toFixed(0)}% complete</span>
                        </div>
                    </div>
                     <div className="flex justify-between items-center pt-4">
                        <span className="text-muted-foreground">Amount remaining</span>
                        <span className="font-semibold">{formatCurrency(remainingAmount)}</span>
                    </div>
                </div>

                <Separator />
                
                {showAddForm ? (
                    <AddContributionForm goal={goal} onSuccess={handleSuccess} onCancel={() => setShowAddForm(false)} />
                ) : (
                    <DialogFooter className="pt-4">
                        <DialogClose asChild>
                             <Button variant="outline">Close</Button>
                        </DialogClose>
                        <Button onClick={() => setShowAddForm(true)} disabled={remainingAmount <= 0}>
                            {remainingAmount <= 0 ? "Goal Complete!" : "Add Savings"}
                        </Button>
                    </DialogFooter>
                )}
            </DialogContent>
        </Dialog>
    );
}
