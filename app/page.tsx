'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Wallet, TrendingUp, DollarSign, Trash2, ArrowRightLeft } from 'lucide-react';

// --- Types ---
type CapitalEntry = {
  id: number;
  date: string;
  pkr: number;
  rate: number;
  usdtReceived: number;
};

type TradeEntry = {
  id: number;
  date: string;
  pair: string;
  price: number;
  investedAmount: number;
  quantity: number;
};

export default function InvestmentDashboard() {
  // --- State ---
  const [mounted, setMounted] = useState(false); // To prevent hydration mismatch
  const [capitalHistory, setCapitalHistory] = useState<CapitalEntry[]>([]);
  const [trades, setTrades] = useState<TradeEntry[]>([]);

  // --- Inputs State ---
  const [capitalForm, setCapitalForm] = useState({ pkr: '', rate: '', usdt: '' });
  const [tradeForm, setTradeForm] = useState({ pair: 'BTC/USDT', price: '', amount: '', date: new Date().toISOString().split('T')[0] });

  // --- Load Data from Local Storage on Mount ---
  useEffect(() => {
    setMounted(true);
    const savedCapital = localStorage.getItem('capitalHistory');
    const savedTrades = localStorage.getItem('trades');
    if (savedCapital) setCapitalHistory(JSON.parse(savedCapital));
    if (savedTrades) setTrades(JSON.parse(savedTrades));
  }, []);

  // --- Save Data to Local Storage on Change ---
  useEffect(() => {
    if (mounted) {
      localStorage.setItem('capitalHistory', JSON.stringify(capitalHistory));
      localStorage.setItem('trades', JSON.stringify(trades));
    }
  }, [capitalHistory, trades, mounted]);

  // --- Calculations ---
  const summary = useMemo(() => {
    const totalCapitalUSDT = capitalHistory.reduce((acc, curr) => acc + curr.usdtReceived, 0);
    const totalInvestedUSDT = trades.reduce((acc, curr) => acc + curr.investedAmount, 0);
    const freeUSDT = totalCapitalUSDT - totalInvestedUSDT;
    
    // Average Exchange Rate Calculation
    const totalPKR = capitalHistory.reduce((acc, curr) => acc + curr.pkr, 0);
    const avgRate = totalCapitalUSDT > 0 ? (totalPKR / totalCapitalUSDT) : 0;

    return { totalCapitalUSDT, totalInvestedUSDT, freeUSDT, avgRate, totalPKR };
  }, [capitalHistory, trades]);

  // --- Handlers ---
  const handleAddCapital = (e: React.FormEvent) => {
    e.preventDefault();
    if (!capitalForm.pkr || !capitalForm.rate || !capitalForm.usdt) return;

    const newEntry: CapitalEntry = {
      id: Date.now(),
      date: new Date().toISOString().split('T')[0],
      pkr: parseFloat(capitalForm.pkr),
      rate: parseFloat(capitalForm.rate),
      usdtReceived: parseFloat(capitalForm.usdt)
    };
    setCapitalHistory([...capitalHistory, newEntry]);
    setCapitalForm({ pkr: '', rate: '', usdt: '' });
  };

  const handleAddTrade = (e: React.FormEvent) => {
    e.preventDefault();
    const cost = parseFloat(tradeForm.amount);
    
    if (cost > summary.freeUSDT) {
      alert("Insufficient Liquid USDT Balance! Add more capital first.");
      return;
    }

    const newTrade: TradeEntry = {
      id: Date.now(),
      date: tradeForm.date,
      pair: tradeForm.pair.toUpperCase(),
      price: parseFloat(tradeForm.price),
      investedAmount: cost,
      quantity: cost / parseFloat(tradeForm.price)
    };
    setTrades([...trades, newTrade]);
    setTradeForm({ ...tradeForm, price: '', amount: '' });
  };

  const deleteCapital = (id: number) => {
    setCapitalHistory(capitalHistory.filter(item => item.id !== id));
  };

  const deleteTrade = (id: number) => {
    setTrades(trades.filter(item => item.id !== id));
  };

  // Prevent hydration error by waiting for mount
  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans p-6 md:p-12">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <header className="mb-10 flex flex-col md:flex-row md:justify-between md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Portfolio Tracker</h1>
            <p className="text-slate-500">Track your transition from Fiat (PKR) to Crypto.</p>
          </div>
          <div className="bg-white px-4 py-2 rounded-lg shadow-sm border border-slate-200 text-sm">
            <span className="text-slate-500">Avg. Cost Basis: </span>
            <span className="font-semibold text-slate-900">1 USDT = {summary.avgRate.toFixed(2)} PKR</span>
          </div>
        </header>

        {/* --- KPI Cards --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <StatCard 
            icon={<Wallet className="text-blue-600" size={24} />}
            label="Total Capital Added"
            value={`${summary.totalCapitalUSDT.toFixed(2)} USDT`}
            subValue={`≈ ${summary.totalPKR.toLocaleString()} PKR`}
          />
          <StatCard 
            icon={<TrendingUp className="text-indigo-600" size={24} />}
            label="Currently Invested"
            value={`${summary.totalInvestedUSDT.toFixed(2)} USDT`}
            subValue="Allocated in Assets"
          />
          <StatCard 
            icon={<DollarSign className="text-emerald-600" size={24} />}
            label="Liquid Funds (Available)"
            value={`${summary.freeUSDT.toFixed(2)} USDT`}
            subValue="Ready to deploy"
            highlight
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* --- LEFT COLUMN: INPUT FORMS (4 Cols) --- */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Form 1: Capital Injection */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <div className="flex items-center gap-2 mb-4">
                <div className="bg-blue-100 p-2 rounded-lg">
                  <ArrowRightLeft className="text-blue-600" size={18} />
                </div>
                <h3 className="font-semibold text-lg">Add Capital (PKR)</h3>
              </div>
              
              <form onSubmit={handleAddCapital} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold uppercase text-slate-500 tracking-wider">Deposit (PKR)</label>
                  <input 
                    type="number" 
                    value={capitalForm.pkr}
                    onChange={e => setCapitalForm({...capitalForm, pkr: e.target.value})}
                    className="w-full mt-1 p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition" 
                    placeholder="e.g. 10000" 
                    required 
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold uppercase text-slate-500 tracking-wider">Rate</label>
                    <input 
                      type="number" 
                      value={capitalForm.rate}
                      onChange={e => setCapitalForm({...capitalForm, rate: e.target.value})}
                      className="w-full mt-1 p-3 bg-slate-50 border border-slate-200 rounded-lg outline-none" 
                      placeholder="298.65" 
                      required 
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold uppercase text-emerald-600 tracking-wider">USDT Net</label>
                    <input 
                      type="number" 
                      value={capitalForm.usdt}
                      onChange={e => setCapitalForm({...capitalForm, usdt: e.target.value})}
                      className="w-full mt-1 p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold rounded-lg outline-none" 
                      placeholder="33.42" 
                      required 
                    />
                  </div>
                </div>
                <button type="submit" className="w-full bg-slate-900 text-white py-3 rounded-lg font-medium hover:bg-slate-800 transition flex justify-center items-center gap-2">
                  <Plus size={18} /> Add Funds
                </button>
              </form>
            </div>

            {/* Form 2: Trade Entry */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <div className="flex items-center gap-2 mb-4">
                <div className="bg-indigo-100 p-2 rounded-lg">
                  <TrendingUp className="text-indigo-600" size={18} />
                </div>
                <h3 className="font-semibold text-lg">Record Trade</h3>
              </div>

              <form onSubmit={handleAddTrade} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold uppercase text-slate-500 tracking-wider">Date</label>
                    <input 
                      type="date" 
                      value={tradeForm.date}
                      onChange={e => setTradeForm({...tradeForm, date: e.target.value})}
                      className="w-full mt-1 p-3 bg-slate-50 border border-slate-200 rounded-lg outline-none text-sm" 
                      required 
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold uppercase text-slate-500 tracking-wider">Pair</label>
                    <input 
                      type="text" 
                      value={tradeForm.pair}
                      onChange={e => setTradeForm({...tradeForm, pair: e.target.value})}
                      className="w-full mt-1 p-3 bg-slate-50 border border-slate-200 rounded-lg outline-none uppercase font-medium" 
                      placeholder="BTC/USDT" 
                      required 
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold uppercase text-slate-500 tracking-wider">Buy Price</label>
                    <input 
                      type="number" 
                      value={tradeForm.price}
                      onChange={e => setTradeForm({...tradeForm, price: e.target.value})}
                      className="w-full mt-1 p-3 bg-slate-50 border border-slate-200 rounded-lg outline-none" 
                      placeholder="74280" 
                      required 
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold uppercase text-slate-500 tracking-wider">Invested (USDT)</label>
                    <input 
                      type="number" 
                      value={tradeForm.amount}
                      onChange={e => setTradeForm({...tradeForm, amount: e.target.value})}
                      className="w-full mt-1 p-3 bg-slate-50 border border-slate-200 rounded-lg outline-none" 
                      placeholder="33.40" 
                      required 
                    />
                  </div>
                </div>
                <button type="submit" className="w-full bg-indigo-600 text-white py-3 rounded-lg font-medium hover:bg-indigo-700 transition flex justify-center items-center gap-2">
                  <Plus size={18} /> Record Buy
                </button>
              </form>
            </div>

          </div>

          {/* --- RIGHT COLUMN: HISTORY TABLES (8 Cols) --- */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* Trades History */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                <h3 className="font-bold text-slate-800">Trade History</h3>
                <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded">{trades.length} Records</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-500 uppercase text-xs tracking-wider">
                    <tr>
                      <th className="p-4 font-semibold">Date</th>
                      <th className="p-4 font-semibold">Asset</th>
                      <th className="p-4 font-semibold">Entry Price</th>
                      <th className="p-4 font-semibold">Invested</th>
                      <th className="p-4 font-semibold">Qty</th>
                      <th className="p-4 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {trades.map(t => (
                      <tr key={t.id} className="hover:bg-slate-50 transition">
                        <td className="p-4 text-slate-600">{t.date}</td>
                        <td className="p-4 font-bold text-slate-800">{t.pair}</td>
                        <td className="p-4 text-slate-600">${t.price.toLocaleString()}</td>
                        <td className="p-4 font-medium text-slate-900">{t.investedAmount.toFixed(2)} USDT</td>
                        <td className="p-4 text-slate-500 font-mono text-xs">{t.quantity.toFixed(8)}</td>
                        <td className="p-4 text-right">
                          <button onClick={() => deleteTrade(t.id)} className="text-red-400 hover:text-red-600 transition">
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {trades.length === 0 && (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-slate-400">No trades recorded yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

             {/* Capital History */}
             <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                <h3 className="font-bold text-slate-800">Capital Deposits</h3>
                <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded">{capitalHistory.length} Records</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-500 uppercase text-xs tracking-wider">
                    <tr>
                      <th className="p-4 font-semibold">Date</th>
                      <th className="p-4 font-semibold">PKR Sent</th>
                      <th className="p-4 font-semibold">Rate</th>
                      <th className="p-4 font-semibold text-emerald-600">USDT Received</th>
                      <th className="p-4 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {capitalHistory.map(c => (
                      <tr key={c.id} className="hover:bg-slate-50 transition">
                        <td className="p-4 text-slate-600">{c.date}</td>
                        <td className="p-4 text-slate-600">{c.pkr.toLocaleString()} PKR</td>
                        <td className="p-4 text-slate-600">{c.rate}</td>
                        <td className="p-4 font-bold text-emerald-600">+{c.usdtReceived.toFixed(2)}</td>
                        <td className="p-4 text-right">
                          <button onClick={() => deleteCapital(c.id)} className="text-red-400 hover:text-red-600 transition">
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

// --- Sub-Component: StatCard ---
function StatCard({ icon, label, value, subValue, highlight = false }: { icon: any, label: string, value: string, subValue: string, highlight?: boolean }) {
  return (
    <div className={`p-6 rounded-2xl border transition hover:shadow-md ${highlight ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-slate-200'}`}>
      <div className="flex items-center gap-3 mb-3">
        <div className={`p-2 rounded-lg ${highlight ? 'bg-emerald-100' : 'bg-slate-100'}`}>
          {icon}
        </div>
        <span className="text-sm font-semibold text-slate-500 uppercase tracking-wide">{label}</span>
      </div>
      <div className={`text-3xl font-bold ${highlight ? 'text-emerald-800' : 'text-slate-900'}`}>{value}</div>
      <div className="text-sm text-slate-500 mt-1">{subValue}</div>
    </div>
  );
}