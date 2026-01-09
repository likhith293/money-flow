
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/icons";
import { LayoutDashboard, ArrowUpRight, ArrowDownLeft, HandCoins, PiggyBank, ReceiptText, Landmark, Menu, Users, type LucideIcon, type LucideProps } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Button } from "./ui/button";

const withSHW = (Icon: LucideIcon) => (props: LucideProps) => (
  <Icon suppressHydrationWarning {...props} />
);

const navigationItems = [
  { href: "/", label: "Dashboard", icon: withSHW(LayoutDashboard) },
  { href: "/income", label: "Income", icon: withSHW(ArrowUpRight) },
  { href: "/expenses", label: "Expenses", icon: withSHW(ArrowDownLeft) },
  { href: "/staff", label: "Staff", icon: withSHW(Users) },
  { href: "/lent", label: "Lent", icon: withSHW(HandCoins) },
  { href: "/borrowed", label: "Borrowed", icon: withSHW(Landmark) },
  { href: "/savings", label: "Savings", icon: withSHW(PiggyBank) },
  { href: "/recurring", label: "Recurring", icon: withSHW(ReceiptText) },
];

export function Header() {
  const pathname = usePathname();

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
        </div>
        
        <div className="md:hidden flex justify-between w-full items-center">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                {withSHW(Menu)({ className: "h-5 w-5" })}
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
           <Link href="/" className="flex items-center space-x-2">
            <Logo className="h-6 w-6" />
            <span className="font-bold">Money Flow</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
