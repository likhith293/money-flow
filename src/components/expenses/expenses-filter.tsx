
"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { expenseCategoriesConfig, incomeCategoriesConfig } from "@/lib/config";
import { Filter, X } from "lucide-react";

export type Filters = {
    dateRange: 'all' | 'this-month' | 'last-30-days' | 'last-3-months';
    category: 'all' | string;
    minAmount: number | '';
    maxAmount: number | '';
    sortBy: 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc' | 'category-asc';
    status?: 'all' | 'Paid' | 'Worked but not paid';
}

interface ExpensesFilterProps {
    filters: Filters;
    setFilters: React.Dispatch<React.SetStateAction<Filters>>;
    hasActiveFilters: boolean;
    resetFilters: () => void;
    type?: 'expense' | 'income' | 'staff';
    staffNames?: string[];
}

const expenseCategories = ["All Categories", ...Object.keys(expenseCategoriesConfig)];
const incomeCategories = ["All Categories", ...Object.keys(incomeCategoriesConfig)];

export function ExpensesFilter({ filters, setFilters, hasActiveFilters, resetFilters, type = 'expense', staffNames = [] }: ExpensesFilterProps) {
    const handleFilterChange = (key: keyof Filters, value: string | number) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    let categories: string[];
    let categoryLabel: string;
    let sortCategoryLabel: string;
    
    switch(type) {
        case 'income':
            categories = incomeCategories;
            categoryLabel = "Source";
            sortCategoryLabel = "Source (A-Z)";
            break;
        case 'staff':
            categories = ["All Staff", ...staffNames];
            categoryLabel = "Staff Member";
            sortCategoryLabel = "Name (A-Z)";
            break;
        case 'expense':
        default:
            categories = expenseCategories;
            categoryLabel = "Category";
            sortCategoryLabel = "Category (A-Z)";
            break;
    }


    return (
        <div className="rounded-lg bg-card p-4 border shadow-sm">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-7">
                <div className="flex items-center gap-2 xl:col-span-1">
                    <Filter className="h-5 w-5 text-muted-foreground" />
                    <h3 className="font-semibold">Filters</h3>
                </div>
                
                {/* Date Range */}
                <Select value={filters.dateRange} onValueChange={(value) => handleFilterChange('dateRange', value)}>
                    <SelectTrigger>
                        <SelectValue placeholder="Select date range" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Time</SelectItem>
                        <SelectItem value="this-month">This Month</SelectItem>
                        <SelectItem value="last-30-days">Last 30 Days</SelectItem>
                        <SelectItem value="last-3-months">Last 3 Months</SelectItem>
                    </SelectContent>
                </Select>

                {/* Category/Source/Staff Name */}
                <Select value={filters.category} onValueChange={(value) => handleFilterChange('category', value)}>
                    <SelectTrigger>
                        <SelectValue placeholder={`Select ${categoryLabel}`} />
                    </SelectTrigger>
                    <SelectContent>
                        {categories.map(cat => <SelectItem key={cat} value={cat.startsWith("All") ? "all" : cat}>{cat}</SelectItem>)}
                    </SelectContent>
                </Select>
                
                 {/* Status Filter for Income/Staff */}
                {(type === 'income' || type === 'staff') && (
                    <Select value={filters.status || 'all'} onValueChange={(value) => handleFilterChange('status', value)}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Statuses</SelectItem>
                            <SelectItem value="Paid">Paid</SelectItem>
                            <SelectItem value="Worked but not paid">Not Paid</SelectItem>
                        </SelectContent>
                    </Select>
                )}


                {/* Amount Range */}
                <div className="flex flex-col sm:flex-row items-center gap-2 xl:col-span-2">
                    <Input 
                        type="number" 
                        placeholder="Min ₹" 
                        value={filters.minAmount}
                        onChange={(e) => handleFilterChange('minAmount', e.target.value === '' ? '' : Number(e.target.value))}
                        className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                     <span className="text-muted-foreground hidden sm:inline">-</span>
                    <Input 
                        type="number" 
                        placeholder="Max ₹" 
                        value={filters.maxAmount}
                        onChange={(e) => handleFilterChange('maxAmount', e.target.value === '' ? '' : Number(e.target.value))}
                        className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                </div>

                {/* Sort By */}
                <Select value={filters.sortBy} onValueChange={(value) => handleFilterChange('sortBy', value)}>
                    <SelectTrigger>
                        <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="date-desc">Date (Newest)</SelectItem>
                        <SelectItem value="date-asc">Date (Oldest)</SelectItem>
                        <SelectItem value="amount-desc">Amount (High to Low)</SelectItem>
                        <SelectItem value="amount-asc">Amount (Low to High)</SelectItem>
                        <SelectItem value="category-asc">{sortCategoryLabel}</SelectItem>
                    </SelectContent>
                </Select>
                
                {hasActiveFilters && (
                    <Button variant="ghost" onClick={resetFilters} className="flex items-center gap-2">
                        <X className="h-4 w-4" />
                        Reset
                    </Button>
                )}
            </div>
        </div>
    );
}
