import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as api from '../../services/api';
import { ToolError, ToolLoading, ToolPanel } from './shared';

const CURRENCIES = [
  { code: 'EUR', name: 'Euro', flag: '🇪🇺' },
  { code: 'USD', name: 'US Dollar', flag: '🇺🇸' },
  { code: 'GBP', name: 'British Pound', flag: '🇬🇧' },
  { code: 'JPY', name: 'Japanese Yen', flag: '🇯🇵' },
  { code: 'CHF', name: 'Swiss Franc', flag: '🇨🇭' },
  { code: 'AUD', name: 'Australian Dollar', flag: '🇦🇺' },
  { code: 'CAD', name: 'Canadian Dollar', flag: '🇨🇦' },
  { code: 'INR', name: 'Indian Rupee', flag: '🇮🇳' },
  { code: 'CNY', name: 'Chinese Yuan', flag: '🇨🇳' },
  { code: 'NZD', name: 'New Zealand Dollar', flag: '🇳🇿' },
  { code: 'SGD', name: 'Singapore Dollar', flag: '🇸🇬' },
  { code: 'HKD', name: 'Hong Kong Dollar', flag: '🇭🇰' },
  { code: 'SEK', name: 'Swedish Krona', flag: '🇸🇪' },
  { code: 'NOK', name: 'Norwegian Krone', flag: '🇳🇴' },
  { code: 'DKK', name: 'Danish Krone', flag: '🇩🇰' },
  { code: 'PLN', name: 'Polish Zloty', flag: '🇵🇱' },
  { code: 'CZK', name: 'Czech Koruna', flag: '🇨🇿' },
  { code: 'HUF', name: 'Hungarian Forint', flag: '🇭🇺' },
  { code: 'RON', name: 'Romanian Leu', flag: '🇷🇴' },
  { code: 'BGN', name: 'Bulgarian Lev', flag: '🇧🇬' },
  { code: 'TRY', name: 'Turkish Lira', flag: '🇹🇷' },
  { code: 'ZAR', name: 'South African Rand', flag: '🇿🇦' },
  { code: 'BRL', name: 'Brazilian Real', flag: '🇧🇷' },
  { code: 'MXN', name: 'Mexican Peso', flag: '🇲🇽' },
  { code: 'KRW', name: 'South Korean Won', flag: '🇰🇷' },
  { code: 'THB', name: 'Thai Baht', flag: '🇹🇭' },
  { code: 'MYR', name: 'Malaysian Ringgit', flag: '🇲🇾' },
  { code: 'PHP', name: 'Philippine Peso', flag: '🇵🇭' },
  { code: 'IDR', name: 'Indonesian Rupiah', flag: '🇮🇩' },
  { code: 'ILS', name: 'Israeli Shekel', flag: '🇮🇱' },
  { code: 'ISK', name: 'Icelandic Krona', flag: '🇮🇸' }
];

const FROM_QUICK = ['EUR', 'GBP', 'JPY'];
const TO_QUICK = ['USD', 'GBP', 'CHF'];

const RATE_ADJUSTMENTS = [
  { value: 0, label: '+/- 0%' },
  { value: -2, label: '-2%' },
  { value: -1, label: '-1%' },
  { value: 1, label: '+1%' },
  { value: 2, label: '+2%' },
  { value: 3, label: '+3%' },
  { value: 5, label: '+5%' }
];

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function formatDisplayDate(iso) {
  if (!iso) return '';
  const d = new Date(`${iso}T12:00:00`);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

function shiftDate(iso, days) {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function getCurrency(code) {
  return CURRENCIES.find((c) => c.code === code) || { code, name: code, flag: '💱' };
}

function CurrencySelect({ value, onChange, id }) {
  const selected = getCurrency(value);
  return (
    <div className="currency-select-wrap">
      <span className="currency-select-flag" aria-hidden>{selected.flag}</span>
      <div className="currency-select-display" aria-hidden>
        <strong className="currency-select-code">{selected.code}</strong>
        <span className="currency-select-name">{selected.name}</span>
      </div>
      <select
        id={id}
        className="currency-select"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={`Select currency, currently ${selected.name}`}
      >
        {CURRENCIES.map((c) => (
          <option key={c.code} value={c.code}>
            {c.code} — {c.name}
          </option>
        ))}
      </select>
      <span className="currency-select-chevron" aria-hidden>
        <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
          <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.94a.75.75 0 111.08 1.04l-4.24 4.5a.75.75 0 01-1.08 0l-4.24-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
        </svg>
      </span>
    </div>
  );
}

function QuickLinks({ codes, active, onSelect }) {
  return (
    <div className="currency-quick-links">
      {codes.map((code) => (
        <button
          key={code}
          type="button"
          className={`currency-quick-link ${active === code ? 'currency-quick-link-active' : ''}`}
          onClick={() => onSelect(code)}
        >
          {code}
        </button>
      ))}
    </div>
  );
}

export default function CurrencyConverterTool() {
  const printRef = useRef(null);
  const [amount, setAmount] = useState('1');
  const [fromCurrency, setFromCurrency] = useState('EUR');
  const [toCurrency, setToCurrency] = useState('USD');
  const [date, setDate] = useState(todayIso());
  const [useLatest, setUseLatest] = useState(true);
  const [rateAdjustment, setRateAdjustment] = useState(0);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const converted = useMemo(() => {
    if (result?.result != null) return String(result.result);
    return '';
  }, [result]);

  const convert = useCallback(async () => {
    const value = Number(amount);
    if (amount === '' || Number.isNaN(value) || value < 0) {
      setError('Enter a valid amount.');
      setResult(null);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const data = await api.convertCurrency(value, fromCurrency, toCurrency, {
        date: useLatest ? 'latest' : date,
        rateAdjustment
      });
      setResult(data);
    } catch (err) {
      setError(err.message || 'Conversion failed.');
      setResult(null);
    } finally {
      setLoading(false);
    }
  }, [amount, fromCurrency, toCurrency, date, useLatest, rateAdjustment]);

  useEffect(() => {
    const timer = setTimeout(convert, 400);
    return () => clearTimeout(timer);
  }, [convert]);

  const handleSwap = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
    if (result?.result != null) {
      setAmount(String(result.result));
    }
  };

  const handleDatePrev = () => {
    setUseLatest(false);
    setDate((d) => shiftDate(d, -1));
  };

  const handleDateNext = () => {
    const next = shiftDate(date, 1);
    if (next > todayIso()) {
      setUseLatest(true);
      setDate(todayIso());
      return;
    }
    setUseLatest(false);
    setDate(next);
  };

  const handleDateChange = (e) => {
    const val = e.target.value;
    if (!val) return;
    if (val >= todayIso()) {
      setUseLatest(true);
      setDate(todayIso());
    } else {
      setUseLatest(false);
      setDate(val);
    }
  };

  const displayDate = useLatest ? todayIso() : date;

  return (
    <ToolPanel className="currency-converter-panel">
      <div ref={printRef} className="currency-converter-print">
        <div className="currency-converter-grid">
          {/* From column */}
          <div className="currency-converter-col">
            <CurrencySelect id="currency-from" value={fromCurrency} onChange={setFromCurrency} />
            <input
              type="text"
              inputMode="decimal"
              className="currency-amount-input"
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/[^0-9.,]/g, ''))}
              aria-label="Amount to convert"
            />
            <QuickLinks codes={FROM_QUICK} active={fromCurrency} onSelect={setFromCurrency} />
          </div>

          {/* Swap */}
          <div className="currency-swap-col">
            <button type="button" className="currency-swap-btn" onClick={handleSwap} aria-label="Swap currencies">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
                <path d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          {/* To column */}
          <div className="currency-converter-col">
            <CurrencySelect id="currency-to" value={toCurrency} onChange={setToCurrency} />
            <output className="currency-result-output" aria-live="polite">
              {loading && !converted ? '…' : converted || '—'}
            </output>
            <QuickLinks codes={TO_QUICK} active={toCurrency} onSelect={setToCurrency} />
          </div>
        </div>

        <div className="currency-converter-meta">
          <div className="currency-date-field">
            <span className="currency-meta-label">Date</span>
            <div className="currency-date-control">
              <button type="button" className="currency-date-nav" onClick={handleDatePrev} aria-label="Previous day">
                ‹
              </button>
              <label className="currency-date-label">
                <span className="sr-only">Conversion date</span>
                <input
                  type="date"
                  className="currency-date-input"
                  value={displayDate}
                  max={todayIso()}
                  onChange={handleDateChange}
                />
                <span className="currency-date-text">{formatDisplayDate(displayDate)}{useLatest ? '' : ''}</span>
              </label>
              <button
                type="button"
                className="currency-date-nav"
                onClick={handleDateNext}
                aria-label="Next day"
                disabled={useLatest}
              >
                ›
              </button>
            </div>
          </div>

          <div className="currency-rate-field">
            <span className="currency-meta-label">
              Preview interbank rate
              <span className="currency-help" title="Adjust the displayed rate to preview retail or card markup">?</span>
            </span>
            <select
              className="currency-rate-select"
              value={rateAdjustment}
              onChange={(e) => setRateAdjustment(Number(e.target.value))}
            >
              {RATE_ADJUSTMENTS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>

        {showAdvanced && result && (
          <div className="currency-advanced-data animate-fade-in">
            <dl className="currency-advanced-grid">
              <div><dt>Base rate</dt><dd>1 {result.from} = {result.baseRate} {result.to}</dd></div>
              <div><dt>Adjusted rate</dt><dd>1 {result.from} = {result.rate} {result.to}</dd></div>
              <div><dt>Inverse rate</dt><dd>1 {result.to} = {result.inverseRate} {result.from}</dd></div>
              <div><dt>Rate date</dt><dd>{formatDisplayDate(result.date)}</dd></div>
              <div><dt>Markup</dt><dd>{rateAdjustment > 0 ? `+${rateAdjustment}%` : `${rateAdjustment}%`}</dd></div>
            </dl>
          </div>
        )}
      </div>

      <div className="currency-converter-footer">
        <button type="button" className="currency-footer-link" onClick={() => setShowAdvanced((v) => !v)}>
          {showAdvanced ? 'Hide currency data' : 'Advanced currency data'}
        </button>
        <button
          type="button"
          className="currency-footer-link currency-print-btn"
          onClick={() => window.print()}
        >
          <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden>
            <path fillRule="evenodd" d="M5 4v2H3a1 1 0 00-1 1v5a1 1 0 001 1h1v3a1 1 0 001 1h10a1 1 0 001-1v-3h1a1 1 0 001-1V7a1 1 0 00-1-1h-2V4a2 2 0 00-2-2H7a2 2 0 00-2 2zm4 0h2v2H9V4zm-1 8a1 1 0 112 0 1 1 0 01-2 0zm7-1h1v5H4v-5h1v1a1 1 0 001 1h8a1 1 0 001-1v-1z" clipRule="evenodd" />
          </svg>
          Print
        </button>
      </div>

      <ToolLoading loading={loading} text="Fetching live rates" />
      <ToolError message={error} />
    </ToolPanel>
  );
}
