import React from 'react';
import { useAppContext } from '@/contexts/AppContext';
import { formatCurrency } from '@/types/currency';

interface DashboardCardsProps {
  todaySpent: number;
  monthlySpent: number;
  monthlyBudget: number;
  expenseCount: number;
}

const DashboardCards: React.FC<DashboardCardsProps> = ({
  todaySpent,
  monthlySpent,
  monthlyBudget,
  expenseCount,
}) => {
  const { selectedCurrency } = useAppContext();
  const remaining = monthlyBudget - monthlySpent;
  const budgetPercentage = monthlyBudget > 0 ? (monthlySpent / monthlyBudget) * 100 : 0;

  const cards = [
    {
      title: "Today's Spending",
      value: formatCurrency(todaySpent, selectedCurrency),
      emoji: '💰',
      color: 'text-blue-600',
      bgGradient: 'bg-gradient-to-br from-blue-400 to-blue-600',
      description: 'Spent today',
    },
    {
      title: 'Monthly Total',
      value: formatCurrency(monthlySpent, selectedCurrency),
      emoji: '📅',
      color: 'text-purple-600',
      bgGradient: 'bg-gradient-to-br from-purple-400 to-purple-600',
      description: 'This month',
    },
    {
      title: 'Budget Remaining',
      value: formatCurrency(remaining, selectedCurrency),
      emoji: remaining >= 0 ? '📈' : '📉',
      color: remaining >= 0 ? 'text-green-600' : 'text-red-600',
      bgGradient: remaining >= 0 ? 'bg-gradient-to-br from-green-400 to-green-600' : 'bg-gradient-to-br from-red-400 to-red-600',
      description: remaining >= 0 ? 'Left to spend' : 'Over budget',
    },
    {
      title: 'Total Expenses',
      value: expenseCount.toString(),
      emoji: '📊',
      color: 'text-amber-600',
      bgGradient: 'bg-gradient-to-br from-amber-400 to-amber-600',
      description: 'This month',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6 mb-4 sm:mb-6 md:mb-8">
      {cards.map((card, index) => (
        <div
          key={index}
          className="group bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl sm:rounded-2xl shadow-lg p-3 sm:p-4 md:p-6 hover:shadow-2xl hover:scale-105 transition-all duration-300 border border-white/20 dark:border-gray-700/20 animate-bounce-in"
          style={{ animationDelay: `${index * 0.1}s` }}
        >
          <div className="flex items-center justify-between">
            <div className="flex-1 min-w-0">
              <p className="text-xs sm:text-sm font-semibold text-gray-600 dark:text-gray-300 mb-1 sm:mb-2 group-hover:text-gray-800 dark:group-hover:text-gray-100 transition-colors truncate">
                {card.title}
              </p>
              <p className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-gray-100 group-hover:scale-105 transition-transform truncate">
                {card.value}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 sm:mt-2 group-hover:text-gray-600 dark:group-hover:text-gray-300 transition-colors">
                {card.description}
              </p>
            </div>
            <div className={`p-2 sm:p-3 md:p-4 rounded-xl sm:rounded-2xl ${card.bgGradient} flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:rotate-12 flex-shrink-0`}>
              <span className="text-lg sm:text-xl md:text-2xl filter drop-shadow-sm">{card.emoji}</span>
            </div>
          </div>
          
          {index === 2 && monthlyBudget > 0 && (
            <div className="mt-4 space-y-2">
              <div className="flex justify-between text-xs font-medium text-gray-600">
                <span>Budget Usage</span>
                <span className={budgetPercentage >= 90 ? 'text-red-600 font-bold' : budgetPercentage >= 75 ? 'text-amber-600 font-bold' : 'text-green-600'}>
                  {budgetPercentage.toFixed(1)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden shadow-inner">
                <div
                  className={`h-3 rounded-full transition-all duration-500 ${
                    budgetPercentage >= 90
                      ? 'bg-gradient-to-r from-red-400 to-red-600 animate-pulse-glow'
                      : budgetPercentage >= 75
                      ? 'bg-gradient-to-r from-amber-400 to-amber-600'
                      : 'bg-gradient-to-r from-green-400 to-green-600'
                  }`}
                  style={{ width: `${Math.min(budgetPercentage, 100)}%` }}
                ></div>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default DashboardCards;