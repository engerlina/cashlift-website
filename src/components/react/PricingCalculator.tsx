import { useState } from 'react';

type RepaymentPeriod = 'payday' | '1month' | '3months' | '6months' | '12months';

interface ProductOption {
  name: string;
  icon: string;
  fee: number;
  total: number;
  description: string;
  isLowestCost: boolean;
}

export default function PricingCalculator() {
  const [amount, setAmount] = useState(500);
  const [repayment, setRepayment] = useState<RepaymentPeriod>('payday');

  const presetAmounts = [200, 500, 1000, 2000, 3000, 5000];

  const repaymentOptions = [
    { value: 'payday' as RepaymentPeriod, label: 'Next payday', sublabel: 'Up to 62 days' },
    { value: '1month' as RepaymentPeriod, label: '1 month', sublabel: 'Single repayment' },
    { value: '3months' as RepaymentPeriod, label: '2-3 months', sublabel: 'Instalments' },
    { value: '6months' as RepaymentPeriod, label: '4-6 months', sublabel: 'Instalments' },
    { value: '12months' as RepaymentPeriod, label: '6+ months', sublabel: 'Extended' },
  ];

  // Calculate options
  const calculateOptions = (): ProductOption[] => {
    const options: ProductOption[] = [];

    // CashLift Advance - only for amounts up to $2,000 and short repayment
    if (amount <= 2000 && (repayment === 'payday' || repayment === '1month')) {
      const fee = amount * 0.05;
      options.push({
        name: 'CashLift Advance',
        icon: '⚡',
        fee,
        total: amount + fee,
        description: 'Repay on your next payday',
        isLowestCost: true,
      });
    }

    // CashLift Flex - for amounts up to $2,000, any repayment period
    if (amount <= 2000) {
      const establishment = amount * 0.20;
      let months = 1;
      if (repayment === '3months') months = 3;
      if (repayment === '6months') months = 5;
      if (repayment === '12months') months = 9;
      const monthlyFee = amount * 0.04 * months;
      const fee = establishment + monthlyFee;

      options.push({
        name: 'CashLift Flex',
        icon: '📅',
        fee,
        total: amount + fee,
        description: `Spread over ${months} month${months > 1 ? 's' : ''}`,
        isLowestCost: options.length === 0,
      });
    }

    // CashLift Plus - for amounts over $2,000
    if (amount > 2000) {
      let months = 3;
      if (repayment === 'payday' || repayment === '1month') months = 1;
      if (repayment === '3months') months = 3;
      if (repayment === '6months') months = 6;
      if (repayment === '12months') months = 12;

      const establishment = 400;
      const interest = amount * 0.48 * (months / 12);
      const fee = establishment + interest;

      options.push({
        name: 'CashLift Plus',
        icon: '💎',
        fee,
        total: amount + fee,
        description: `Over ${months} month${months > 1 ? 's' : ''}`,
        isLowestCost: true,
      });
    }

    return options;
  };

  const options = calculateOptions();
  const lowestCostOption = options.find(o => o.isLowestCost);

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
      <div className="p-6 sm:p-8">
        <h3 className="text-xl font-bold text-gray-900 mb-6">Compare your options</h3>

        {/* Amount Slider */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-3">
            <label className="text-sm font-medium text-gray-600">How much do you need?</label>
            <span className="text-2xl font-bold text-primary-600">${amount.toLocaleString()}</span>
          </div>
          <input
            type="range"
            min="50"
            max="5000"
            step="50"
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-full appearance-none cursor-pointer accent-primary-500"
          />
          <div className="flex justify-between mt-2 text-xs text-gray-400">
            <span>$50</span>
            <span>$5,000</span>
          </div>
        </div>

        {/* Preset Amounts */}
        <div className="grid grid-cols-3 gap-2 mb-6">
          {presetAmounts.map((preset) => (
            <button
              key={preset}
              onClick={() => setAmount(preset)}
              className={`py-2 px-3 text-sm font-medium rounded-lg transition-all ${
                amount === preset
                  ? 'bg-primary-100 text-primary-700 border-2 border-primary-500'
                  : 'bg-gray-50 text-gray-600 border-2 border-transparent hover:bg-gray-100'
              }`}
            >
              ${preset.toLocaleString()}
            </button>
          ))}
        </div>

        {/* Repayment Period */}
        <div className="mb-6">
          <label className="text-sm font-medium text-gray-600 block mb-3">When can you repay?</label>
          <div className="flex flex-wrap gap-2">
            {repaymentOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setRepayment(option.value)}
                className={`py-2 px-4 text-sm font-medium rounded-lg transition-all ${
                  repayment === option.value
                    ? 'bg-primary-100 text-primary-700 border-2 border-primary-500'
                    : 'bg-gray-50 text-gray-600 border-2 border-transparent hover:bg-gray-100'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Options to Compare */}
      {lowestCostOption && (
        <div className="bg-primary-50 border-t border-primary-100 p-6 sm:p-8">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xl">📋</span>
            <span className="font-semibold text-gray-900">Options for you to compare:</span>
          </div>

          <div className="bg-white rounded-xl p-5 space-y-3 mb-3">
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-gray-900">{lowestCostOption.name}</span>
              <span className="text-xs bg-primary-100 text-primary-700 px-2 py-1 rounded-full font-medium">LOWEST COST</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">You borrow</span>
              <span className="font-semibold text-gray-900">${amount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total fees</span>
              <span className="font-semibold text-gray-900">${Math.round(lowestCostOption.fee).toLocaleString()}</span>
            </div>
            <div className="border-t border-gray-200 pt-3 mt-3">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-gray-900">You repay</span>
                <span className="text-2xl font-bold text-primary-600">${Math.round(lowestCostOption.total).toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Other Options */}
          {options.length > 1 && (
            <div className="space-y-2">
              {options.filter(o => !o.isLowestCost).map((option) => (
                <div key={option.name} className="bg-white rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span>{option.icon}</span>
                      <span className="font-medium text-gray-900">{option.name}</span>
                    </div>
                    <span className="font-semibold text-gray-700">${Math.round(option.total).toLocaleString()}</span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">{option.description}</p>
                </div>
              ))}
            </div>
          )}

          <p className="mt-4 text-sm text-gray-500 flex items-center gap-2">
            <span>💡</span>
            <span>Shorter terms generally have lower total costs. Longer terms have smaller repayments.</span>
          </p>
        </div>
      )}

      {/* CTA */}
      <div className="p-6 sm:p-8 bg-gray-50 border-t border-gray-100">
        <a
          href="/get-started/"
          className="block w-full bg-primary-500 hover:bg-primary-600 text-white font-semibold py-3 px-6 rounded-xl text-center transition-colors"
        >
          Continue →
        </a>
      </div>
    </div>
  );
}
