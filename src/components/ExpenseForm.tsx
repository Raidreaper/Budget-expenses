import React, { useState } from 'react';
import { useAppContext } from '@/contexts/AppContext';
import { toast } from '@/components/ui/use-toast';

interface ExpenseFormProps {
  onAddExpense: (expense: {
    amount: number;
    category: string;
    description: string;
    date: string;
  }) => void;
}

const categories = [
  { name: 'Food', icon: '🍽️', gradient: 'from-green-400 to-green-600' },
  { name: 'Transport', icon: '🚗', gradient: 'from-blue-400 to-blue-600' },
  { name: 'Entertainment', icon: '🎬', gradient: 'from-purple-400 to-purple-600' },
  { name: 'Shopping', icon: '🛍️', gradient: 'from-pink-400 to-pink-600' },
  { name: 'Bills', icon: '💡', gradient: 'from-yellow-400 to-yellow-600' },
  { name: 'Health', icon: '⚕️', gradient: 'from-red-400 to-red-600' },
  { name: 'Travel', icon: '✈️', gradient: 'from-indigo-400 to-indigo-600' },
  { name: 'Other', icon: '📋', gradient: 'from-gray-400 to-gray-600' },
];

const ExpenseForm: React.FC<ExpenseFormProps> = ({ onAddExpense }) => {
  const { selectedCurrency } = useAppContext();
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!amount || parseFloat(amount) <= 0) {
      newErrors.amount = 'Please enter a valid amount greater than 0';
    }

    if (!category) {
      newErrors.category = 'Please select a category';
    }

    if (!date) {
      newErrors.date = 'Please select a date';
    } else {
      const selectedDate = new Date(date);
      const today = new Date();
      if (selectedDate > today) {
        newErrors.date = 'Date cannot be in the future';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateForm()) {
      onAddExpense({
        amount: parseFloat(amount),
        category,
        description,
        date,
      });
      
      // Reset form
      setAmount('');
      setCategory('');
      setDescription('');
      setDate(new Date().toISOString().split('T')[0]);
      setErrors({});
      
      toast({
        title: "Expense Added! 💰",
        description: `${formatCurrency(parseFloat(amount), selectedCurrency)} added to ${category}`,
      });
    }
  };

  return (
    <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6 border border-white/20 dark:border-gray-700/20 animate-slide-in-right">
      <div className="flex items-center space-x-2 mb-4 sm:mb-6">
        <span className="text-xl sm:text-2xl">💸</span>
        <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-gray-100">Add Expense</h3>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
            Amount ({selectedCurrency.symbol})
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 font-medium">
              {selectedCurrency.symbol}
            </span>
            <input
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                if (errors.amount) {
                  setErrors(prev => ({ ...prev, amount: '' }));
                }
              }}
              className={`w-full pl-8 pr-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm ${
                errors.amount ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-gray-200 dark:border-gray-600'
              }`}
              placeholder="0.00"
              required
            />
          </div>
          {errors.amount && (
            <p className="text-sm text-red-600 dark:text-red-400 flex items-center">
              <span className="mr-1">⚠️</span>
              {errors.amount}
            </p>
          )}
        </div>

        <div className="space-y-3">
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
            Category
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-2 gap-2 sm:gap-3">
            {categories.map((cat) => (
              <button
                key={cat.name}
                type="button"
                onClick={() => {
                  setCategory(cat.name);
                  if (errors.category) {
                    setErrors(prev => ({ ...prev, category: '' }));
                  }
                }}
                className={`group p-3 sm:p-4 rounded-lg sm:rounded-xl border-2 transition-all duration-300 transform hover:scale-105 ${
                  category === cat.name
                    ? `border-purple-500 bg-gradient-to-r ${cat.gradient} text-white shadow-lg`
                    : errors.category 
                    ? 'border-red-500 hover:border-red-400 bg-red-50 dark:bg-red-900/20 backdrop-blur-sm'
                    : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500 bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm hover:bg-white/80 dark:hover:bg-gray-600/50'
                }`}
              >
                <div className="flex flex-col items-center space-y-1">
                  <span className="text-xl sm:text-2xl group-hover:scale-110 transition-transform">{cat.icon}</span>
                  <span className="text-xs font-semibold">{cat.name}</span>
                </div>
              </button>
            ))}
          </div>
          {errors.category && (
            <p className="text-sm text-red-600 dark:text-red-400 flex items-center">
              <span className="mr-1">⚠️</span>
              {errors.category}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
            Description (optional)
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm"
            placeholder="What did you spend on?"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
            Date
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              if (errors.date) {
                setErrors(prev => ({ ...prev, date: '' }));
              }
            }}
            className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm ${
              errors.date ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-gray-200 dark:border-gray-600'
            }`}
          />
          {errors.date && (
            <p className="text-sm text-red-600 dark:text-red-400 flex items-center">
              <span className="mr-1">⚠️</span>
              {errors.date}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={!amount || !category}
          className="w-full bg-gradient-to-r from-purple-500 to-blue-600 text-white py-4 px-6 rounded-xl hover:from-purple-600 hover:to-blue-700 transition-all duration-300 flex items-center justify-center space-x-2 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
        >
          <span className="text-xl">✨</span>
          <span className="font-semibold">Add Expense</span>
        </button>
      </form>
    </div>
  );
};

export default ExpenseForm;