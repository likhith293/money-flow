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
} from "@/components/ui/dialog"
import { format } from "date-fns";
import { Button } from "../ui/button";

interface GoalCardProps {
    goal: SavingsGoal;
}

export default function GoalCard({ goal }: GoalCardProps) {
    const [isOpen, setIsOpen] = React.useState(false);
    const progress = (goal.savedAmount / goal.targetAmount) * 100;

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Card className="cursor-pointer hover:shadow-lg transition-shadow">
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
                        <span className="font-semibold">{formatCurrency(goal.targetAmount - goal.savedAmount)}</span>
                    </div>
                </div>
                 <div className="flex justify-end gap-2 pt-4">
                    <Button variant="outline" onClick={() => setIsOpen(false)}>Close</Button>
                    <Button>Add Savings</Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
