import { useState, useMemo } from 'react';

export default function EmiCalculator({ propertyPrice = 6800000 }) {
  const defaultLoan = Math.round(Number(propertyPrice) * 0.8);
  const [loan, setLoan] = useState(defaultLoan);
  const [rate, setRate] = useState(8.5);
  const [years, setYears] = useState(20);

  const calc = useMemo(() => {
    const P = Number(loan);
    const r = Number(rate) / 12 / 100;
    const n = Number(years) * 12;
    if (P <= 0 || n <= 0) return { emi: 0, interest: 0, total: 0 };
    const emi = r === 0 ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    const total = emi * n;
    return {
      emi: Math.round(emi),
      interest: Math.round(total - P),
      total: Math.round(total),
    };
  }, [loan, rate, years]);

  return (
    <div className="inline-drawer">
      <h3 className="section-heading" style={{ marginBottom: 10 }}>Home Loan EMI Calculator</h3>
      <div className="emi-grid">
        <div>
          <label className="emi-label">Loan Amount: <strong>₹{Number(loan).toLocaleString('en-IN')}</strong></label>
          <input
            type="range"
            min="500000"
            max={Math.max(1000000, Number(propertyPrice))}
            step="50000"
            value={loan}
            onChange={(e) => setLoan(Number(e.target.value))}
            style={{ width: '100%' }}
          />

          <label className="emi-label">Interest Rate: <strong>{rate}% / yr</strong></label>
          <input
            type="range"
            min="6.5"
            max="12.5"
            step="0.1"
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
            style={{ width: '100%' }}
          />

          <label className="emi-label">Tenure: <strong>{years} years</strong></label>
          <input
            type="range"
            min="5"
            max="30"
            step="1"
            value={years}
            onChange={(e) => setYears(Number(e.target.value))}
            style={{ width: '100%' }}
          />
        </div>

        <div className="emi-result">
          <div className="emi-monthly">₹{calc.emi.toLocaleString('en-IN')}<span> / month</span></div>
          <div className="arch-meta">Total interest: ₹{calc.interest.toLocaleString('en-IN')}</div>
          <div className="arch-meta">Total payable: ₹{calc.total.toLocaleString('en-IN')}</div>
        </div>
      </div>
    </div>
  );
}
