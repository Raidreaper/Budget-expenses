import React, { useState } from 'react';

interface Expense {
  id: string;
  amount: number;
  category: string;
  description: string;
  date: string;
}

interface ExpenseListProps {
  expenses: Expense[];
  onDeleteExpense: (id: string) => void;
  onEditExpense: (id: string, expense: Omit<Expense, 'id'>) => void;
}

const categoryEmojis: Record<string, string> = {
  Food: '🍽️',
  Transport: '🚗',
  Entertainment: '🎬',
  Shopping: '🛍️',
  Bills: '💡',
  Health: '⚕️',
  Travel: '✈️',
  Other: '📋',
};

const ExpenseList: React.FC<ExpenseListProps> = ({
  expenses,
  onDeleteExpense,
  onEditExpense,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Omit<Expense, 'id'>>({
    amount: 0,
    category: '',
    description: '',
    date: '',
  });

  const sortedExpenses = [...expenses].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const handleEdit = (expense: Expense) => {
    setEditingId(expense.id);
    setEditForm({
      amount: expense.amount,
      category: expense.category,
      description: expense.description,
      date: expense.date,
    });
  };

  const handleSaveEdit = () => {
    if (editingId) {
      onEditExpense(editingId, editForm);
      setEditingId(null);
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditForm({ amount: 0, category: '', description: '', date: '' });
  };

  if (expenses.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Expenses</h3>
        <div className="text-center py-8 text-gray-500">
          <div className="text-4xl mb-2">💰</div>
          <p>No expenses recorded yet</p>
          <p className="text-sm">Start tracking your spending!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        Recent Expenses ({expenses.length})
      </h3>
      
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {sortedExpenses.map((expense) => (
          <div
            key={expense.id}
            className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            {editingId === expense.id ? (
              <div className="flex-1 space-y-2">
                <div className="flex space-x-2">
                  <input
                    type="number"
                    step="0.01"
                    value={editForm.amount}
                    onChange={(e) =>
                      setEditForm({ ...editForm, amount: parseFloat(e.target.value) || 0 })
                    }
                    className="w-24 px-2 py-1 text-sm border border-gray-300 rounded"
                  />
                  <input
                    type="text"
                    value={editForm.description}
                    onChange={(e) =>
                      setEditForm({ ...editForm, description: e.target.value })
                    }
                    className="flex-1 px-2 py-1 text-sm border border-gray-300 rounded"
                  />
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={handleSaveEdit}
                    className="px-3 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700"
                  >
                    Save
                  </button>
                  <button
                    onClick={handleCancelEdit}
                    className="px-3 py-1 text-xs bg-gray-500 text-white rounded hover:bg-gray-600"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center space-x-3">
                  <div className="text-2xl">
                    {categoryEmojis[expense.category] || '📋'}
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">
                      ${expense.amount.toFixed(2)}
                    </div>
                    <div className="text-sm text-gray-500">
                      {expense.category}
                      {expense.description && ` • ${expense.description}`}
                    </div>
                    <div className="text-xs text-gray-400">
                      {new Date(expense.date).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleEdit(expense)}
                    className="p-1 text-gray-400 hover:text-blue-600 transition-colors text-sm"
                  >
                    ✏️
                  </button>
                  <button
                    onClick={() => onDeleteExpense(expense.id)}
                    className="p-1 text-gray-400 hover:text-red-600 transition-colors text-sm"
                  >
                    🗑️
                  </button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ExpenseList;