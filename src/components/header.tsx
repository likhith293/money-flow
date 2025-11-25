
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/icons";
import { LayoutDashboard, ArrowUpRight, ArrowDownLeft, HandCoins, PiggyBank, ReceiptText, Landmark, LogOut, Menu, Users } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Button } from "./ui/button";
import { useAuth } from "@/contexts/auth-context";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback } from "./ui/avatar";

const navigationItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/income", label: "Income", icon: ArrowUpRight },
  { href: "/expenses", label: "Expenses", icon: ArrowDownLeft },
  { href: "/staff", label: "Staff", icon: Users },
  { href: "/lent", label: "Lent", icon: HandCoins },
  { href: "/borrowed", label: "Borrowed", icon: Landmark },
  { href: "/savings", label: "Savings", icon: PiggyBank },
  { href: "/recurring", label: "Recurring", icon: ReceiptText },
];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();

  const handleLogout = async () => {
    try {
      if(auth) {
        await signOut(auth);
        toast({ title: "Logged out successfully" });
        router.push("/login");
      }
    } catch (error) {
      toast({ variant: "destructive", title: "Logout failed", description: "Please try again." });
    }
  }

  const navLinks = (
    <>
      {navigationItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={cn(
            "flex items-center gap-2 text-sm font-medium transition-colors hover:text-primary",
            pathname === item.href ? "text-primary" : "text-muted-foreground"
          )}
        >
          <item.icon className="h-4 w-4" />
          {item.label}
        </Link>
      ))}
    </>
  );

  if (!user) return null;

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center">
        <div className="mr-4 hidden md:flex items-center justify-between w-full">
          <div className="flex items-center">
             <Link href="/" className="mr-6 flex items-center space-x-2">
              <Logo className="h-6 w-6" />
              <span className="hidden font-bold sm:inline-block">Money Flow</span>
            </Link>
            <nav className="flex items-center space-x-6 text-sm font-medium">
              {navLinks}
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Avatar className="h-8 w-8">
                <AvatarFallback>{user.email?.[0].toUpperCase()}</AvatarFallback>
              </Avatar>
              <span className="text-sm text-muted-foreground">{user.email}</span>
            </div>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" /> Logout
            </Button>
          </div>
        </div>
        
        <div className="md:hidden flex justify-between w-full items-center">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left">
              <Link href="/" className="mr-6 flex items-center space-x-2 mb-6">
                <Logo className="h-6 w-6" />
                <span className="font-bold">Money Flow</span>
              </Link>
              <nav className="flex flex-col space-y-4">
                {navLinks}
                <div className="flex items-center gap-2 border-t pt-4 mt-4">
                    <Avatar className="h-8 w-8">
                        <AvatarFallback>{user.email?.[0].toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <span className="text-sm text-muted-foreground truncate">{user.email}</span>
                </div>
                 <Button variant="ghost" className="justify-start" onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" /> Logout
                </Button>
              </nav>
            </SheetContent>
          </Sheet>
           <Link href="/" className="flex items-center space-x-2">
            <Logo className="h-6 w-6" />
            <span className="font-bold">Money Flow</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
