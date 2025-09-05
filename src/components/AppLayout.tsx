import React, { useState, useEffect } from 'react';
import { useAppContext } from '@/contexts/AppContext';
import { useAuth } from '@/contexts/AuthContext';
import { useIsMobile } from '@/hooks/use-mobile';
import { formatCurrency } from '@/types/currency';
import { useTheme } from '@/components/theme-provider';
import { Button } from '@/components/ui/button';
import { Moon, Sun, LogOut, User } from 'lucide-react';
import DashboardCards from './DashboardCards';
import ExpenseForm from './ExpenseForm';
import ExpenseChart from './ExpenseChart';
import BudgetTracker from './BudgetTracker';
import ExpenseList from './ExpenseList';
import CurrencySelector from './CurrencySelector';
import DataExport from './DataExport';
import ExpenseSearch from './ExpenseSearch';

interface Expense {
  id: string;
  amount: number;
  category: string;
  description: string;
  date: string;
}

const AppLayout: React.FC = () => {
  const { sidebarOpen, toggleSidebar, selectedCurrency } = useAppContext();
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const isMobile = useIsMobile();
  
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [filteredExpenses, setFilteredExpenses] = useState<Expense[]>([]);
  const [monthlyBudget, setMonthlyBudget] = useState(2000);

  // Load user-specific data from localStorage on mount
  useEffect(() => {
    if (user) {
      const userKey = `expenses_${user.id}`;
      const budgetKey = `monthlyBudget_${user.id}`;
      
      const savedExpenses = localStorage.getItem(userKey);
      const savedBudget = localStorage.getItem(budgetKey);
      
      if (savedExpenses) {
        const parsedExpenses = JSON.parse(savedExpenses);
        setExpenses(parsedExpenses);
        setFilteredExpenses(parsedExpenses);
      }
      if (savedBudget) {
        setMonthlyBudget(parseFloat(savedBudget));
      }
    }
  }, [user]);

  // Save user-specific data to localStorage when data changes
  useEffect(() => {
    if (user) {
      const userKey = `expenses_${user.id}`;
      localStorage.setItem(userKey, JSON.stringify(expenses));
    }
  }, [expenses, user]);

  useEffect(() => {
    if (user) {
      const budgetKey = `monthlyBudget_${user.id}`;
      localStorage.setItem(budgetKey, monthlyBudget.toString());
    }
  }, [monthlyBudget, user]);

  const addExpense = (expenseData: Omit<Expense, 'id'>) => {
    const newExpense: Expense = {
      ...expenseData,
      id: Date.now().toString(),
    };
    setExpenses(prev => {
      const updated = [...prev, newExpense];
      setFilteredExpenses(updated);
      return updated;
    });
  };

  const deleteExpense = (id: string) => {
    setExpenses(prev => {
      const updated = prev.filter(expense => expense.id !== id);
      setFilteredExpenses(updated);
      return updated;
    });
  };

  const editExpense = (id: string, updatedExpense: Omit<Expense, 'id'>) => {
    setExpenses(prev => {
      const updated = prev.map(expense =>
        expense.id === id ? { ...updatedExpense, id } : expense
      );
      setFilteredExpenses(updated);
      return updated;
    });
  };

  // Calculate metrics
  const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
  const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
  
  const monthlyExpenses = expenses.filter(expense => 
    expense.date.startsWith(currentMonth)
  );
  
  const todayExpenses = expenses.filter(expense => 
    expense.date === today
  );

  const monthlySpent = monthlyExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const todaySpent = todayExpenses.reduce((sum, expense) => sum + expense.amount, 0);

  // Category spending for current month
  const categorySpending = monthlyExpenses.reduce((acc, expense) => {
    acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 animate-gradient-x">
      {/* Mobile-First Navigation */}
      <div className="fixed top-2 right-2 z-50 sm:top-4 sm:right-4">
        <div className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-md rounded-2xl px-3 py-2 shadow-lg border border-white/20 dark:border-gray-700/20 flex items-center space-x-2 sm:space-x-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="h-8 w-8 p-0 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <div className="hidden sm:block">
            <CurrencySelector />
          </div>
          <div className="sm:hidden">
            <CurrencySelector />
          </div>
        </div>
      </div>

      {/* User Info & Logout */}
      <div className="fixed top-2 left-2 z-50 sm:top-4 sm:left-4">
        <div className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-md rounded-2xl px-3 py-2 shadow-lg border border-white/20 dark:border-gray-700/20 flex items-center space-x-2">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 bg-gradient-to-r from-purple-500 to-blue-600 rounded-full flex items-center justify-center">
              <User className="h-3 w-3 text-white" />
            </div>
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300 hidden sm:block">
              {user?.name}
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={logout}
            className="h-8 w-8 p-0 rounded-full hover:bg-red-100 dark:hover:bg-red-900/20"
          >
            <LogOut className="h-4 w-4 text-red-600 dark:text-red-400" />
          </Button>
        </div>
      </div>

      {/* Mobile-Optimized Hero Section */}
      <div className="relative bg-gradient-to-r from-purple-600 via-blue-600 to-green-600 text-white overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%239C92AC%22%20fill-opacity%3D%220.1%22%3E%3Ccircle%20cx%3D%2230%22%20cy%3D%2230%22%20r%3D%224%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-30"></div>
        <div className="relative px-4 py-12 sm:py-16 md:py-20 text-center">
          <div className="animate-fade-in-up">
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-3 sm:mb-4 bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">
              💰 Expense Tracker
            </h1>
            <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-blue-100 mb-2 sm:mb-4 max-w-2xl mx-auto px-2">
              Welcome back, <span className="font-semibold">{user?.name}</span>! 👋
            </p>
            <p className="text-sm sm:text-base md:text-lg text-blue-200 mb-6 sm:mb-8 max-w-2xl mx-auto px-2">
              Master your finances with intelligent spending insights and beautiful analytics
            </p>
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:gap-6 max-w-md mx-auto">
              <div className="bg-white/20 backdrop-blur-sm rounded-xl sm:rounded-2xl px-4 py-3 sm:px-6 sm:py-4 transform hover:scale-105 transition-all duration-300 hover:bg-white/30">
                <div className="text-lg sm:text-2xl md:text-3xl font-bold">{formatCurrency(monthlySpent, selectedCurrency)}</div>
                <div className="text-xs sm:text-sm text-blue-100">Spent This Month</div>
              </div>
              <div className="bg-white/20 backdrop-blur-sm rounded-xl sm:rounded-2xl px-4 py-3 sm:px-6 sm:py-4 transform hover:scale-105 transition-all duration-300 hover:bg-white/30">
                <div className="text-lg sm:text-2xl md:text-3xl font-bold">{monthlyExpenses.length}</div>
                <div className="text-xs sm:text-sm text-blue-100">Transactions</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile-First Main Content */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 py-4 sm:py-6 md:py-8">
        {/* Dashboard Cards - Mobile Optimized */}
        <DashboardCards
          todaySpent={todaySpent}
          monthlySpent={monthlySpent}
          monthlyBudget={monthlyBudget}
          expenseCount={monthlyExpenses.length}
        />

        {/* Mobile-First Layout */}
        <div className="space-y-4 sm:space-y-6 lg:space-y-8">
          {/* Mobile: Single Column, Desktop: Two Columns */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
            {/* Left Column - Forms and Controls */}
            <div className="xl:col-span-1 space-y-4 sm:space-y-6">
              <ExpenseForm onAddExpense={addExpense} />
              <BudgetTracker
                totalSpent={monthlySpent}
                monthlyBudget={monthlyBudget}
                onSetBudget={setMonthlyBudget}
                categorySpending={categorySpending}
              />
              <DataExport expenses={expenses} monthlyBudget={monthlyBudget} />
            </div>

            {/* Right Column - Data and Analytics */}
            <div className="xl:col-span-2 space-y-4 sm:space-y-6">
              <ExpenseSearch 
                expenses={monthlyExpenses}
                onFilteredExpenses={setFilteredExpenses}
              />
              <ExpenseChart categorySpending={categorySpending} />
              <ExpenseList
                expenses={filteredExpenses}
                onDeleteExpense={deleteExpense}
                onEditExpense={editExpense}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppLayout;