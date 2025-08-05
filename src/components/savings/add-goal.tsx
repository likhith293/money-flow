
"use client"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "../ui/button"
import GoalForm from "./goal-form"
import { useState } from "react"
import { PlusCircle } from "lucide-react"

export default function AddGoal() {
    const [isOpen, setIsOpen] = useState(false)

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add New Goal
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Create a New Savings Goal</DialogTitle>
                    <DialogDescription>
                        What are you saving for? Set a target and a date to stay on track.
                    </DialogDescription>
                </DialogHeader>
                <GoalForm onSuccess={() => setIsOpen(false)}/>
            </DialogContent>
        </Dialog>
    )
}
