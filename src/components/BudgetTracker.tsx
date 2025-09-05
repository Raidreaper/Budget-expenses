import React, { useState } from 'react';
import { useAppContext } from '@/contexts/AppContext';
import { formatCurrency } from '@/types/currency';

interface BudgetTrackerProps {
  totalSpent: number;
  monthlyBudget: number;
  onSetBudget: (budget: number) => void;
  categorySpending: Record<string, number>;
}

const BudgetTracker: React.FC<BudgetTrackerProps> = ({
  totalSpent,
  monthlyBudget,
  onSetBudget,
  categorySpending,
}) => {
  const { selectedCurrency } = useAppContext();
  const [budgetInput, setBudgetInput] = useState(monthlyBudget.toString());
  const [isEditing, setIsEditing] = useState(false);

  const spentPercentage = monthlyBudget > 0 ? (totalSpent / monthlyBudget) * 100 : 0;
  const remaining = monthlyBudget - totalSpent;

  const getProgressGradient = () => {
    if (spentPercentage >= 90) return 'from-red-400 to-red-600';
    if (spentPercentage >= 75) return 'from-amber-400 to-amber-600';
    return 'from-green-400 to-green-600';
  };

  const getAlertStatus = () => {
    if (spentPercentage >= 100) return { type: 'over', message: '🚨 Budget exceeded!', emoji: '🔥' };
    if (spentPercentage >= 90) return { type: 'warning', message: '⚠️ Close to budget limit!', emoji: '😰' };
    if (spentPercentage >= 75) return { type: 'caution', message: '⚡ Approaching budget limit', emoji: '😐' };
    return { type: 'good', message: '✅ Within budget', emoji: '😊' };
  };

  const handleSaveBudget = () => {
    const newBudget = parseFloat(budgetInput);
    if (newBudget > 0) {
      onSetBudget(newBudget);
      setIsEditing(false);
    }
  };

  const alert = getAlertStatus();

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-white/20 animate-slide-in-right" style={{ animationDelay: '0.2s' }}>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <span className="text-2xl">🎯</span>
          <h3 className="text-xl font-bold text-gray-900">Monthly Budget</h3>
        </div>
        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            className="px-3 py-1 text-sm bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-full hover:from-purple-600 hover:to-blue-600 transition-all duration-200 transform hover:scale-105"
          >
            ✏️ Edit
          </button>
        ) : (
          <div className="flex space-x-2">
            <button
              onClick={handleSaveBudget}
              className="px-3 py-1 text-sm bg-green-500 text-white rounded-full hover:bg-green-600 transition-all"
            >
              💾 Save
            </button>
            <button
              onClick={() => {
                setIsEditing(false);
                setBudgetInput(monthlyBudget.toString());
              }}
              className="px-3 py-1 text-sm bg-gray-500 text-white rounded-full hover:bg-gray-600 transition-all"
            >
              ❌ Cancel
            </button>
          </div>
        )}
      </div>

      {isEditing ? (
        <div className="mb-6">
          <div className="relative">
            <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 font-medium">
              {selectedCurrency.symbol}
            </span>
            <input
              type="number"
              value={budgetInput}
              onChange={(e) => setBudgetInput(e.target.value)}
              className="w-full pl-8 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 bg-white/50 backdrop-blur-sm"
              placeholder="Enter monthly budget"
            />
          </div>
        </div>
      ) : (
        <div className="mb-6 text-center">
          <div className="text-3xl font-bold text-gray-900 mb-1">
            {formatCurrency(monthlyBudget, selectedCurrency)}
          </div>
          <div className="text-sm text-gray-500">Monthly budget</div>
        </div>
      )}

      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="bg-blue-50 rounded-lg p-3 text-center">
            <div className="font-bold text-blue-800">{formatCurrency(totalSpent, selectedCurrency)}</div>
            <div className="text-blue-600">Spent</div>
          </div>
          <div className={`rounded-lg p-3 text-center ${remaining >= 0 ? 'bg-green-50' : 'bg-red-50'}`}>
            <div className={`font-bold ${remaining >= 0 ? 'text-green-800' : 'text-red-800'}`}>
              {formatCurrency(Math.abs(remaining), selectedCurrency)}
            </div>
            <div className={remaining >= 0 ? 'text-green-600' : 'text-red-600'}>
              {remaining >= 0 ? 'Remaining' : 'Over budget'}
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex justify-between text-sm font-medium text-gray-600">
            <span>Progress</span>
            <span className={spentPercentage >= 90 ? 'text-red-600 font-bold animate-pulse' : spentPercentage >= 75 ? 'text-amber-600' : 'text-green-600'}>
              {spentPercentage.toFixed(1)}%
            </span>
          </div>
          
          <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden shadow-inner">
            <div
              className={`h-4 rounded-full transition-all duration-700 bg-gradient-to-r ${getProgressGradient()} ${
                spentPercentage >= 90 ? 'animate-pulse-glow' : ''
              }`}
              style={{ width: `${Math.min(spentPercentage, 100)}%` }}
            ></div>
          </div>
        </div>

        <div
          className={`flex items-center justify-between p-4 rounded-xl transition-all duration-300 ${
            alert.type === 'over' || alert.type === 'warning'
              ? 'bg-gradient-to-r from-red-50 to-red-100 border-2 border-red-200 animate-pulse'
              : alert.type === 'caution'
              ? 'bg-gradient-to-r from-amber-50 to-amber-100 border-2 border-amber-200'
              : 'bg-gradient-to-r from-green-50 to-green-100 border-2 border-green-200'
          }`}
        >
          <div className="flex items-center space-x-3">
            <span className="text-2xl">{alert.emoji}</span>
            <span className={`text-sm font-semibold ${
              alert.type === 'over' || alert.type === 'warning' ? 'text-red-800' :
              alert.type === 'caution' ? 'text-amber-800' : 'text-green-800'
            }`}>
              {alert.message}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BudgetTracker;