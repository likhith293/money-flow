"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/icons";
import { LayoutDashboard, ArrowUpRight, ArrowDownLeft, HandCoins, PiggyBank, ReceiptText, Landmark, LogOut } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Button } from "./ui/button";
import { Menu } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

const navigationItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/income", label: "Income", icon: ArrowUpRight },
  { href: "/expenses", label: "Expenses", icon: ArrowDownLeft },
  { href: "/lent", label: "Lent", icon: HandCoins },
  { href: "/borrowed", label: "Borrowed", icon: Landmark },
  { href: "/savings", label: "Savings", icon: PiggyBank },
  { href: "/recurring", label: "Recurring", icon: ReceiptText },
];

export function Header() {
  const pathname = usePathname();
  const { user, signOut } = useAuth();
  
  // Hide header on auth pages
  if (pathname === '/login' || pathname === '/signup') {
    return null;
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

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center">
        <div className="mr-4 hidden md:flex">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <Logo className="h-6 w-6" />
            <span className="hidden font-bold sm:inline-block">Money Flow</span>
          </Link>
          <nav className="flex items-center space-x-6 text-sm font-medium">
            {navLinks}
          </nav>
        </div>
        
        <div className="md:hidden">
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
              </nav>
            </SheetContent>
          </Sheet>
        </div>

        <div className="ml-auto">
          {user && (
            <Button variant="ghost" size="sm" onClick={signOut}>
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
