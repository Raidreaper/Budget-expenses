import React from 'react';
import { useAppContext } from '@/contexts/AppContext';
import { CURRENCIES } from '@/types/currency';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const CurrencySelector: React.FC = () => {
  const { selectedCurrency, setSelectedCurrency } = useAppContext();

  return (
    <div className="flex items-center space-x-2">
      <span className="text-sm font-medium text-gray-700">💱</span>
      <Select
        value={selectedCurrency.code}
        onValueChange={(value) => {
          const currency = CURRENCIES.find(c => c.code === value);
          if (currency) setSelectedCurrency(currency);
        }}
      >
        <SelectTrigger className="w-32 bg-white/80 backdrop-blur-sm border-white/20 hover:bg-white/90 transition-all duration-200">
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="bg-white/95 backdrop-blur-sm">
          {CURRENCIES.map((currency) => (
            <SelectItem key={currency.code} value={currency.code} className="hover:bg-gray-100/80">
              <div className="flex items-center space-x-2">
                <span className="font-mono text-sm">{currency.symbol}</span>
                <span className="font-medium">{currency.code}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default CurrencySelector;