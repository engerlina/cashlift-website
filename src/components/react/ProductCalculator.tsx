import { useState, useEffect } from 'react';
import EmailCapture from './EmailCapture';

// Slider glow styles
const sliderStyles = `
  .slider-glow {
    -webkit-appearance: none;
    appearance: none;
  }
  .slider-glow::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: #22c55e;
    cursor: pointer;
    box-shadow: 0 0 0 4px rgba(34, 197, 94, 0.2), 0 0 20px rgba(34, 197, 94, 0.4);
    transition: box-shadow 0.2s ease;
  }
  .slider-glow::-webkit-slider-thumb:hover {
    box-shadow: 0 0 0 6px rgba(34, 197, 94, 0.3), 0 0 25px rgba(34, 197, 94, 0.5);
  }
  .slider-glow::-moz-range-thumb {
    width: 24px;
    height: 24px;
    border: none;
    border-radius: 50%;
    background: #22c55e;
    cursor: pointer;
    box-shadow: 0 0 0 4px rgba(34, 197, 94, 0.2), 0 0 20px rgba(34, 197, 94, 0.4);
    transition: box-shadow 0.2s ease;
  }
  .slider-glow::-moz-range-thumb:hover {
    box-shadow: 0 0 0 6px rgba(34, 197, 94, 0.3), 0 0 25px rgba(34, 197, 94, 0.5);
  }
`;

type Step = 'amount' | 'repayment' | 'frequency' | 'results';
type RepaymentSpeed = 'payday' | 'within2months' | 'needlonger';
type PayFrequency = 'weekly' | 'fortnightly' | 'monthly';

interface CalculatorState {
  amount: number;
  repaymentSpeed: RepaymentSpeed;
  payFrequency: PayFrequency;
}

interface ProductOption {
  name: string;
  icon: string;
  tagline: string;
  borrowAmount: number;
  fees: string;
  feeAmount: number;
  total: number;
  repaymentAmount: number;
  repaymentCount: number;
  repaymentFrequency: string;
  termDescription?: string;
  isRecommended: boolean;
}

function getInitialAmount(): number {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const amountParam = params.get('amount');
    if (amountParam) {
      const parsed = parseInt(amountParam, 10);
      if (!isNaN(parsed) && parsed >= 50 && parsed <= 5000) {
        return parsed;
      }
    }
  }
  return 1000;
}

export default function ProductCalculator() {
  const [step, setStep] = useState<Step>('amount');
  const [state, setState] = useState<CalculatorState>({
    amount: 1000,
    repaymentSpeed: 'payday',
    payFrequency: 'fortnightly',
  });

  // Read amount from URL on mount
  useEffect(() => {
    const initialAmount = getInitialAmount();
    if (initialAmount !== 1000) {
      setState(prev => ({ ...prev, amount: initialAmount }));
    }
  }, []);

  const presetAmounts = [200, 500, 1000, 2000, 3000, 5000];

  const updateAmount = (amount: number) => {
    setState(prev => ({ ...prev, amount }));
  };

  const updateRepaymentSpeed = (repaymentSpeed: RepaymentSpeed) => {
    setState(prev => ({ ...prev, repaymentSpeed }));
  };

  const updatePayFrequency = (payFrequency: PayFrequency) => {
    setState(prev => ({ ...prev, payFrequency }));
  };

  const goNext = () => {
    if (step === 'amount') {
      // If amount > $2000, skip to frequency (only Plus available)
      if (state.amount > 2000) {
        setStep('frequency');
      } else {
        setStep('repayment');
      }
    } else if (step === 'repayment') {
      setStep('frequency');
    } else if (step === 'frequency') {
      setStep('results');
    }
  };

  const goBack = () => {
    if (step === 'repayment') {
      setStep('amount');
    } else if (step === 'frequency') {
      // If amount > $2000, go back to amount (skipped repayment)
      if (state.amount > 2000) {
        setStep('amount');
      } else {
        setStep('repayment');
      }
    } else if (step === 'results') {
      setStep('frequency');
    }
  };

  const startOver = () => {
    setStep('amount');
    setState({
      amount: 1000,
      repaymentSpeed: 'payday',
      payFrequency: 'fortnightly',
    });
  };

  const getPayPeriodsPerMonth = (): number => {
    switch (state.payFrequency) {
      case 'weekly': return 4.33;
      case 'fortnightly': return 2.17;
      case 'monthly': return 1;
    }
  };

  const calculateOptions = (): ProductOption[] => {
    const options: ProductOption[] = [];
    const { amount, repaymentSpeed, payFrequency } = state;
    const periodsPerMonth = getPayPeriodsPerMonth();

    // For amounts > $2000, only Plus is available
    if (amount > 2000) {
      // CashLift Plus
      let months = 12; // Default to 12 months for larger amounts
      if (repaymentSpeed === 'payday') months = 3;
      if (repaymentSpeed === 'within2months') months = 6;
      if (repaymentSpeed === 'needlonger') months = 12;

      const establishment = 400;
      const interest = amount * 0.48 * (months / 12);
      const total = amount + establishment + interest;
      const totalPeriods = Math.round(months * periodsPerMonth);
      const repaymentAmount = total / totalPeriods;

      options.push({
        name: 'CashLift Plus',
        icon: '💎',
        tagline: 'Larger amounts',
        borrowAmount: amount,
        fees: '$400 + 48% pa',
        feeAmount: establishment + interest,
        total,
        repaymentAmount,
        repaymentCount: totalPeriods,
        repaymentFrequency: payFrequency,
        termDescription: `(${months} month term)`,
        isRecommended: true,
      });

      return options;
    }

    // For amounts <= $2000
    if (repaymentSpeed === 'payday' || repaymentSpeed === 'within2months') {
      // CashLift Advance - recommended for fast repayment
      const fee = amount * 0.05;
      const total = amount + fee;
      // Advance: repay in full or split across 2 pay periods max
      const repaymentCount = repaymentSpeed === 'payday' ? 1 : 2;
      const repaymentAmount = total / repaymentCount;

      // Calculate term description based on pay frequency and repayment count
      let advanceTermDescription = '';
      if (payFrequency === 'weekly') {
        const weeks = repaymentCount;
        advanceTermDescription = weeks === 1 ? '(7 day term)' : `(${weeks} week term)`;
      } else if (payFrequency === 'fortnightly') {
        const weeks = repaymentCount * 2;
        advanceTermDescription = `(${weeks} week term)`;
      } else {
        // Monthly
        advanceTermDescription = repaymentCount === 1 ? '(Up to 62 days)' : '(2 month term)';
      }

      options.push({
        name: 'CashLift Advance',
        icon: '⚡',
        tagline: 'Quick cash, fast repayment',
        borrowAmount: amount,
        fees: '5%',
        feeAmount: fee,
        total,
        repaymentAmount,
        repaymentCount,
        repaymentFrequency: payFrequency,
        termDescription: advanceTermDescription,
        isRecommended: true,
      });

      // CashLift Flex as alternative
      const flexMonths = 3;
      const flexEstablishment = amount * 0.20;
      const flexMonthlyFee = amount * 0.04 * flexMonths;
      const flexTotal = amount + flexEstablishment + flexMonthlyFee;
      const flexPeriods = Math.round(flexMonths * periodsPerMonth);
      const flexRepayment = flexTotal / flexPeriods;

      options.push({
        name: 'CashLift Flex',
        icon: '📅',
        tagline: 'Spread your repayments',
        borrowAmount: amount,
        fees: '20% + 4%/month',
        feeAmount: flexEstablishment + flexMonthlyFee,
        total: flexTotal,
        repaymentAmount: flexRepayment,
        repaymentCount: flexPeriods,
        repaymentFrequency: payFrequency,
        termDescription: '(3 month term)',
        isRecommended: false,
      });
    } else {
      // Need longer - Flex is recommended
      const flexMonths = 6;
      const flexEstablishment = amount * 0.20;
      const flexMonthlyFee = amount * 0.04 * flexMonths;
      const flexTotal = amount + flexEstablishment + flexMonthlyFee;
      const flexPeriods = Math.round(flexMonths * periodsPerMonth);
      const flexRepayment = flexTotal / flexPeriods;

      options.push({
        name: 'CashLift Flex',
        icon: '📅',
        tagline: 'Spread your repayments',
        borrowAmount: amount,
        fees: '20% + 4%/month',
        feeAmount: flexEstablishment + flexMonthlyFee,
        total: flexTotal,
        repaymentAmount: flexRepayment,
        repaymentCount: flexPeriods,
        repaymentFrequency: payFrequency,
        termDescription: '(6 month term)',
        isRecommended: true,
      });

      // Advance as alternative (if they can manage it)
      const advanceFee = amount * 0.05;
      const advanceTotal = amount + advanceFee;

      options.push({
        name: 'CashLift Advance',
        icon: '⚡',
        tagline: 'Quick cash, fast repayment',
        borrowAmount: amount,
        fees: '5%',
        feeAmount: advanceFee,
        total: advanceTotal,
        repaymentAmount: advanceTotal,
        repaymentCount: 1,
        repaymentFrequency: 'lump sum',
        termDescription: '(Up to 62 days)',
        isRecommended: false,
      });
    }

    return options;
  };

  const getStepNumber = (): number => {
    switch (step) {
      case 'amount': return 1;
      case 'repayment': return 2;
      case 'frequency': return state.amount > 2000 ? 2 : 3;
      case 'results': return state.amount > 2000 ? 3 : 4;
    }
  };

  const getTotalSteps = (): number => {
    return state.amount > 2000 ? 3 : 4;
  };

  const formatCurrency = (value: number): string => {
    return `$${Math.round(value).toLocaleString()}`;
  };

  const formatFrequency = (freq: string, count: number): string => {
    if (freq === 'lump sum') return 'lump sum';

    // Convert frequency to noun form with correct pluralization
    const isPlural = count > 1;
    switch (freq) {
      case 'weekly':
        return isPlural ? 'weeks' : 'week';
      case 'fortnightly':
        return isPlural ? 'fortnights' : 'fortnight';
      case 'monthly':
        return isPlural ? 'months' : 'month';
      default:
        return freq;
    }
  };

  const getSliderBackground = (value: number, min: number, max: number): string => {
    const percentage = ((value - min) / (max - min)) * 100;
    return `linear-gradient(to right, #22c55e ${percentage}%, #e5e7eb ${percentage}%)`;
  };

  return (
    <>
      <style>{sliderStyles}</style>
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
      {/* Progress indicator */}
      <div className="px-6 pt-6 pb-4">
        <div className="relative flex items-center justify-center">
          {/* Background line that goes through all dots */}
          <div className="absolute h-0.5 bg-gray-200" style={{ width: `${(getTotalSteps() - 1) * 48}px` }} />
          {/* Progress line */}
          <div
            className="absolute h-0.5 bg-primary-500 transition-all duration-300"
            style={{
              width: `${Math.max(0, getStepNumber() - 1) * 48}px`,
              left: '50%',
              transform: `translateX(-${(getTotalSteps() - 1) * 24}px)`
            }}
          />
          {/* Dots */}
          <div className="relative flex items-center gap-10">
            {Array.from({ length: getTotalSteps() }).map((_, i) => (
              <div
                key={i}
                className={`w-3 h-3 rounded-full transition-colors ${
                  i + 1 <= getStepNumber() ? 'bg-primary-500' : 'bg-gray-200'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Step 1: Amount */}
      {step === 'amount' && (
        <div className="p-6 sm:p-8">
          <div className="text-center mb-8">
            <span className="text-4xl mb-4 block">💰</span>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              How much do you need?
            </h2>
          </div>

          <div className="mb-8">
            <div className="text-center mb-6">
              <span className="text-4xl font-bold text-primary-600">
                {formatCurrency(state.amount)}
              </span>
            </div>
            <input
              type="range"
              min="50"
              max="5000"
              step="50"
              value={state.amount}
              onChange={(e) => updateAmount(parseInt(e.target.value))}
              className="slider-glow w-full h-3 rounded-lg appearance-none cursor-pointer"
              style={{ background: getSliderBackground(state.amount, 50, 5000) }}
            />
            <div className="flex justify-between text-sm text-gray-500 mt-2">
              <span>$50</span>
              <span>$5,000</span>
            </div>
          </div>

          <div className="mb-8">
            <p className="text-sm text-gray-600 mb-3 text-center">Or select an amount:</p>
            <div className="flex flex-wrap justify-center gap-2">
              {presetAmounts.map((amount) => (
                <button
                  key={amount}
                  type="button"
                  onClick={() => updateAmount(amount)}
                  className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${
                    state.amount === amount
                      ? 'border-primary-500 bg-primary-50 text-primary-600'
                      : 'border-gray-200 text-gray-700 hover:border-primary-500 hover:text-primary-600'
                  }`}
                >
                  ${amount.toLocaleString()}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={goNext}
            className="w-full bg-primary-500 hover:bg-primary-600 text-white font-semibold py-3 px-6 rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            Continue
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </button>
        </div>
      )}

      {/* Step 2: Repayment Timeline */}
      {step === 'repayment' && (
        <div className="p-6 sm:p-8">
          <div className="text-center mb-8">
            <span className="text-4xl mb-4 block">⏱️</span>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              How quickly can you repay {formatCurrency(state.amount)}?
            </h2>
          </div>

          <div className="space-y-3 mb-8">
            <button
              type="button"
              onClick={() => updateRepaymentSpeed('payday')}
              className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                state.repaymentSpeed === 'payday'
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 hover:border-primary-300'
              }`}
            >
              <div className="flex items-start gap-3">
                <span className="text-xl">⚡</span>
                <div>
                  <p className="font-semibold text-gray-900">On my next payday</p>
                  <p className="text-sm text-gray-500">Repay in full when you get paid</p>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => updateRepaymentSpeed('within2months')}
              className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                state.repaymentSpeed === 'within2months'
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 hover:border-primary-300'
              }`}
            >
              <div className="flex items-start gap-3">
                <span className="text-xl">📅</span>
                <div>
                  <p className="font-semibold text-gray-900">Within 2 months</p>
                  <p className="text-sm text-gray-500">Split across a few pay cycles</p>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => updateRepaymentSpeed('needlonger')}
              className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                state.repaymentSpeed === 'needlonger'
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 hover:border-primary-300'
              }`}
            >
              <div className="flex items-start gap-3">
                <span className="text-xl">📆</span>
                <div>
                  <p className="font-semibold text-gray-900">I need longer</p>
                  <p className="text-sm text-gray-500">Spread over several months</p>
                </div>
              </div>
            </button>
          </div>

          <div className="flex gap-3">
            <button
              onClick={goBack}
              className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 px-6 rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 17l-5-5m0 0l5-5m-5 5h12" />
              </svg>
              Back
            </button>
            <button
              onClick={goNext}
              className="flex-1 bg-primary-500 hover:bg-primary-600 text-white font-semibold py-3 px-6 rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              Continue
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Pay Frequency */}
      {step === 'frequency' && (
        <div className="p-6 sm:p-8">
          <div className="text-center mb-8">
            <span className="text-4xl mb-4 block">💵</span>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              How often do you get paid?
            </h2>
            <p className="text-gray-600">This helps us calculate your repayments</p>
          </div>

          <div className="space-y-3 mb-8">
            <button
              type="button"
              onClick={() => updatePayFrequency('weekly')}
              className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                state.payFrequency === 'weekly'
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 hover:border-primary-300'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">📅</span>
                <p className="font-semibold text-gray-900">Weekly</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => updatePayFrequency('fortnightly')}
              className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                state.payFrequency === 'fortnightly'
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 hover:border-primary-300'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">📅</span>
                <p className="font-semibold text-gray-900">Fortnightly</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => updatePayFrequency('monthly')}
              className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                state.payFrequency === 'monthly'
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 hover:border-primary-300'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">📅</span>
                <p className="font-semibold text-gray-900">Monthly</p>
              </div>
            </button>
          </div>

          <div className="flex gap-3">
            <button
              onClick={goBack}
              className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 px-6 rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 17l-5-5m0 0l5-5m-5 5h12" />
              </svg>
              Back
            </button>
            <button
              onClick={goNext}
              className="flex-1 bg-primary-500 hover:bg-primary-600 text-white font-semibold py-3 px-6 rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              See my options
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Results */}
      {step === 'results' && (
        <div className="p-6 sm:p-8">
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-2">
              <svg className="w-5 h-5 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span className="font-semibold text-gray-900">Based on your needs</span>
            </div>
            <p className="text-sm text-gray-600">
              You need {formatCurrency(state.amount)} • Paid {state.payFrequency} •
              {state.amount > 2000 ? '' : ` Repay ${
                state.repaymentSpeed === 'payday' ? 'on payday' :
                state.repaymentSpeed === 'within2months' ? 'within 2 months' :
                'over several months'
              }`}
            </p>
          </div>

          <div className="space-y-4 mb-6">
            {calculateOptions().map((option) => (
              <div
                key={option.name}
                className={`rounded-2xl overflow-hidden shadow-lg transition-all ${
                  option.isRecommended
                    ? 'ring-2 ring-primary-500 ring-offset-2'
                    : 'border border-gray-200'
                }`}
              >
                {/* Card Header */}
                <div className={`px-5 py-4 ${
                  option.isRecommended
                    ? 'bg-gradient-to-r from-primary-500 to-primary-600'
                    : 'bg-gray-100'
                }`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className={`text-2xl ${option.isRecommended ? 'drop-shadow-md' : ''}`}>{option.icon}</span>
                      <div>
                        <p className={`font-bold ${option.isRecommended ? 'text-white' : 'text-gray-900'}`}>{option.name}</p>
                        <p className={`text-sm ${option.isRecommended ? 'text-primary-100' : 'text-gray-500'}`}>{option.tagline}</p>
                      </div>
                    </div>
                    {option.isRecommended && (
                      <span className="px-3 py-1 bg-white/20 backdrop-blur-sm text-white text-xs font-semibold rounded-full border border-white/30">
                        POPULAR
                      </span>
                    )}
                  </div>
                </div>

                {/* Card Body */}
                <div className="bg-white p-5">
                  {/* Loan Details */}
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">You borrow</p>
                      <p className="text-lg font-bold text-gray-900">{formatCurrency(option.borrowAmount)}</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Fees</p>
                      <p className="text-lg font-bold text-gray-900">{option.fees}</p>
                    </div>
                  </div>

                  {/* Repayments - Hero Section */}
                  <div className={`rounded-xl p-4 ${
                    option.isRecommended
                      ? 'bg-gradient-to-br from-primary-50 to-primary-100 border border-primary-200'
                      : 'bg-gray-50 border border-gray-200'
                  }`}>
                    <p className={`text-xs uppercase tracking-wide mb-2 ${
                      option.isRecommended ? 'text-primary-600' : 'text-gray-500'
                    }`}>Your repayments</p>
                    <div className="flex items-baseline gap-1 mb-1">
                      <span className={`text-3xl font-extrabold ${
                        option.isRecommended ? 'text-primary-600' : 'text-gray-900'
                      }`}>{formatCurrency(option.repaymentAmount)}</span>
                      <span className="text-gray-500">× {option.repaymentCount}</span>
                      <span className={`text-sm font-medium ${
                        option.isRecommended ? 'text-primary-600' : 'text-gray-600'
                      }`}>{formatFrequency(option.repaymentFrequency, option.repaymentCount)}</span>
                    </div>
                    {option.termDescription && (
                      <p className="text-sm text-gray-500">{option.termDescription}</p>
                    )}
                    <div className={`mt-3 pt-3 border-t ${
                      option.isRecommended ? 'border-primary-200' : 'border-gray-200'
                    }`}>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Total to repay</span>
                        <span className="text-xl font-bold text-gray-900">{formatCurrency(option.total)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Waitlist CTA */}
          <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
            <h3 className="font-semibold text-gray-900 mb-2 text-center">Join the waitlist</h3>
            <p className="text-sm text-gray-600 mb-4 text-center">
              Be first to access CashLift when we launch
            </p>
            <EmailCapture variant="full" buttonText="Join Waitlist" />
          </div>

          <button
            onClick={startOver}
            className="mt-4 w-full text-gray-600 hover:text-gray-900 font-medium py-2 transition-colors flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 17l-5-5m0 0l5-5m-5 5h12" />
            </svg>
            Start over
          </button>
        </div>
      )}
      </div>
    </>
  );
}
