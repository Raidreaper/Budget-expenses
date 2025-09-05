import React from 'react';
import { Button } from '@/components/ui/button';
import { Download, FileText, Database } from 'lucide-react';
import { useAppContext } from '@/contexts/AppContext';
import { formatCurrency } from '@/types/currency';

interface Expense {
  id: string;
  amount: number;
  category: string;
  description: string;
  date: string;
}

interface DataExportProps {
  expenses: Expense[];
  monthlyBudget: number;
}

const DataExport: React.FC<DataExportProps> = ({ expenses, monthlyBudget }) => {
  const { selectedCurrency } = useAppContext();

  const exportToJSON = () => {
    const data = {
      exportDate: new Date().toISOString(),
      currency: selectedCurrency,
      monthlyBudget,
      expenses: expenses.map(expense => ({
        ...expense,
        amount: expense.amount,
        formattedAmount: formatCurrency(expense.amount, selectedCurrency)
      }))
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `expenses-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const exportToCSV = () => {
    const headers = ['Date', 'Category', 'Description', 'Amount', 'Formatted Amount'];
    const csvContent = [
      headers.join(','),
      ...expenses.map(expense => [
        expense.date,
        expense.category,
        `"${expense.description || ''}"`,
        expense.amount,
        `"${formatCurrency(expense.amount, selectedCurrency)}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `expenses-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const exportSummary = () => {
    const currentMonth = new Date().toISOString().slice(0, 7);
    const monthlyExpenses = expenses.filter(expense => 
      expense.date.startsWith(currentMonth)
    );
    
    const totalSpent = monthlyExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    const remaining = monthlyBudget - totalSpent;
    
    const categorySpending = monthlyExpenses.reduce((acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
      return acc;
    }, {} as Record<string, number>);

    const summary = {
      exportDate: new Date().toISOString(),
      currency: selectedCurrency,
      period: currentMonth,
      budget: {
        monthly: monthlyBudget,
        spent: totalSpent,
        remaining: remaining,
        percentage: monthlyBudget > 0 ? (totalSpent / monthlyBudget) * 100 : 0
      },
      categoryBreakdown: Object.entries(categorySpending).map(([category, amount]) => ({
        category,
        amount,
        percentage: totalSpent > 0 ? (amount / totalSpent) * 100 : 0,
        formattedAmount: formatCurrency(amount, selectedCurrency)
      })),
      totalExpenses: monthlyExpenses.length
    };

    const blob = new Blob([JSON.stringify(summary, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `expense-summary-${currentMonth}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-white/20 dark:border-gray-700/20">
      <div className="flex items-center space-x-2 mb-6">
        <span className="text-2xl">📊</span>
        <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">Export Data</h3>
      </div>
      
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Button
            onClick={exportToJSON}
            variant="outline"
            className="flex items-center space-x-2 h-12 hover:bg-blue-50 dark:hover:bg-blue-900/20"
          >
            <FileText className="h-4 w-4" />
            <span className="text-sm">JSON</span>
          </Button>
          
          <Button
            onClick={exportToCSV}
            variant="outline"
            className="flex items-center space-x-2 h-12 hover:bg-green-50 dark:hover:bg-green-900/20"
          >
            <Download className="h-4 w-4" />
            <span className="text-sm">CSV</span>
          </Button>
          
          <Button
            onClick={exportSummary}
            variant="outline"
            className="flex items-center space-x-2 h-12 hover:bg-purple-50 dark:hover:bg-purple-900/20"
          >
            <Database className="h-4 w-4" />
            <span className="text-sm">Summary</span>
          </Button>
        </div>
        
        <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
          Export your expense data for backup or analysis
        </div>
      </div>
    </div>
  );
};

export default DataExport;
