
import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { goldSilverChartData } from '../mock/data';
import { GoldSilverChartData } from '../types';
import { UpArrowIcon, DownArrowIcon, MoreIcon } from '../constants/icons';

// Interface for the fetched rates data
interface RatesData {
    gold: number;
    silver: number;
    prevGold: number;
    prevSilver: number;
}

// Mock API function to simulate fetching live rates
const fetchLiveRates = (): Promise<RatesData> => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            // Simulate a potential API failure
            if (Math.random() > 0.9) {
                reject(new Error("Network error: Failed to fetch live rates. Please try again later."));
            } else {
                // Simulate live rates with some variance
                const liveGoldRate = 7500 + Math.random() * 100; // e.g., 7500-7600
                const liveSilverRate = 94 + Math.random() * 2;   // e.g., 94-96

                resolve({
                    gold: liveGoldRate,
                    silver: liveSilverRate,
                    // Use static previous day's data for comparison
                    prevGold: 7510, 
                    prevSilver: 95
                });
            }
        }, 1500); // Simulate network delay
    });
};


const GoldRateCard: React.FC<{ rate: number; prevRate: number; }> = ({ rate, prevRate }) => {
    const change = rate - prevRate;
    const percentageChange = prevRate > 0 ? (change / prevRate * 100).toFixed(2) : "0.00";
    const isPositive = change >= 0;

    return (
        <div className="p-6 rounded-[20px] shadow-lg bg-gradient-to-br from-yellow-300 to-amber-500 text-white transition-transform transform hover:scale-105">
            <h3 className="text-xl font-bold">Gold Rate (24K)</h3>
            <p className="text-4xl font-bold my-4">₹{rate.toFixed(2)} <span className="text-lg font-normal">/ gram</span></p>
            <div className="flex items-center space-x-2">
                {isPositive ? <UpArrowIcon className="h-5 w-5 text-green-200"/> : <DownArrowIcon className="h-5 w-5 text-red-200"/>}
                <span className={`font-semibold ${isPositive ? 'text-green-100' : 'text-red-100'}`}>
                    {isPositive ? '+' : ''}₹{change.toFixed(2)} ({isPositive ? '+' : ''}{percentageChange}%)
                </span>
                <span className="text-sm text-amber-100">vs yesterday</span>
            </div>
        </div>
    );
};

const SilverRateCard: React.FC<{ rate: number; prevRate: number; }> = ({ rate, prevRate }) => {
    const change = rate - prevRate;
    const percentageChange = prevRate > 0 ? (change / prevRate * 100).toFixed(2) : "0.00";
    const isPositive = change >= 0;
    
    return (
        <div className="p-6 rounded-[20px] shadow-lg bg-gradient-to-br from-slate-400 to-gray-600 text-white transition-transform transform hover:scale-105">
            <h3 className="text-xl font-bold">Silver Rate</h3>
            <p className="text-4xl font-bold my-4">₹{rate.toFixed(2)} <span className="text-lg font-normal">/ gram</span></p>
            <div className="flex items-center space-x-2">
                {isPositive ? <UpArrowIcon className="h-5 w-5 text-green-200"/> : <DownArrowIcon className="h-5 w-5 text-red-200"/>}
                <span className={`font-semibold ${isPositive ? 'text-green-100' : 'text-red-100'}`}>
                    {isPositive ? '+' : ''}₹{change.toFixed(2)} ({isPositive ? '+' : ''}{percentageChange}%)
                </span>
                <span className="text-sm text-gray-200">vs yesterday</span>
            </div>
        </div>
    );
};


const PriceHistoryChart: React.FC<{ data: GoldSilverChartData[] }> = ({ data }) => {
    return (
        <div className="p-6 bg-white dark:bg-navy-700 rounded-[20px] shadow-md">
            <div className="flex justify-between items-center mb-4">
                <div>
                    <p className="text-lg font-bold text-navy-700 dark:text-white">Price History (Last 7 Days)</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Gold vs Silver Price per gram</p>
                </div>
                <button className="text-gray-400 hover:text-brand-500 dark:hover:text-white">
                    <MoreIcon className="h-6 w-6"/>
                </button>
            </div>
            <div style={{ width: '100%', height: 300 }}>
                <ResponsiveContainer>
                    <LineChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(128, 128, 128, 0.1)" />
                        <XAxis dataKey="name" stroke="gray" fontSize={12} />
                        <YAxis stroke="gray" fontSize={12} domain={['auto', 'auto']} />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                                border: '1px solid #ccc',
                                borderRadius: '10px',
                                color: '#333'
                            }}
                            />
                        <Line type="monotone" dataKey="gold" stroke="#facc15" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 8 }} name="Gold (₹)" />
                        <Line type="monotone" dataKey="silver" stroke="#9ca3af" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 8 }} name="Silver (₹)" />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

const DetailedRatesTable: React.FC<{ goldRate24k: number; silverRate: number; }> = ({ goldRate24k, silverRate }) => {
    const goldRate22k = goldRate24k * (22/24);

    const rates = [
        { metal: 'Gold', purity: '24K', perGram: goldRate24k, per10Gram: goldRate24k * 10 },
        { metal: 'Gold', purity: '22K', perGram: goldRate22k, per10Gram: goldRate22k * 10 },
        { metal: 'Silver', purity: '999 Fine', perGram: silverRate, per10Gram: silverRate * 10, perKg: silverRate * 1000 },
    ];
    
    return (
        <div className="p-6 bg-white dark:bg-navy-700 rounded-[20px] shadow-md">
            <h3 className="text-xl font-bold text-navy-700 dark:text-white mb-4">Detailed Rates</h3>
             <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b border-gray-200 dark:border-navy-600">
                            <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">METAL</th>
                            <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">PURITY / WEIGHT</th>
                            <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">PRICE / GRAM</th>
                            <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">PRICE / 10 GRAMS</th>
                            <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">PRICE / KG</th>
                        </tr>
                    </thead>
                    <tbody>
                       {rates.map((item, index) => (
                           <tr key={index} className="border-b border-gray-200 dark:border-navy-600 last:border-b-0">
                               <td className="p-4 font-bold text-navy-700 dark:text-white">{item.metal}</td>
                               <td className="p-4 text-gray-600 dark:text-gray-300">{item.purity}</td>
                               <td className="p-4 text-gray-600 dark:text-gray-300">₹{item.perGram.toFixed(2)}</td>
                               <td className="p-4 text-gray-600 dark:text-gray-300">₹{item.per10Gram.toFixed(2)}</td>
                               <td className="p-4 text-gray-600 dark:text-gray-300">{item.perKg ? `₹${item.perKg.toFixed(2)}` : '-'}</td>
                           </tr>
                       ))}
                    </tbody>
                </table>
             </div>
        </div>
    );
};

const RateCardSkeleton: React.FC = () => (
    <div className="p-6 rounded-[20px] shadow-lg bg-gray-200 dark:bg-navy-700 animate-pulse">
        <div className="h-6 w-3/4 bg-gray-300 dark:bg-navy-600 rounded"></div>
        <div className="h-10 w-1/2 my-4 bg-gray-300 dark:bg-navy-600 rounded"></div>
        <div className="flex items-center space-x-2">
            <div className="h-5 w-5 bg-gray-300 dark:bg-navy-600 rounded-full"></div>
            <div className="h-5 w-1/3 bg-gray-300 dark:bg-navy-600 rounded"></div>
        </div>
    </div>
);

const TableSkeleton: React.FC = () => (
    <div className="p-6 bg-white dark:bg-navy-700 rounded-[20px] shadow-md">
        <div className="h-7 w-1/3 bg-gray-200 dark:bg-navy-600 rounded mb-4 animate-pulse"></div>
        <div className="overflow-x-auto">
            <div className="w-full text-left">
                {/* Header */}
                <div className="flex justify-between p-4 border-b border-gray-200 dark:border-navy-600">
                    {[...Array(5)].map((_, i) => <div key={i} className="h-5 w-1/6 bg-gray-200 dark:bg-navy-500 rounded animate-pulse"></div>)}
                </div>
                {/* Rows */}
                <div className="space-y-2 mt-2">
                    {[...Array(3)].map((_, i) => (
                        <div key={i} className="flex justify-between p-4">
                           {[...Array(5)].map((_, j) => <div key={j} className="h-5 w-1/6 bg-gray-200 dark:bg-navy-600 rounded animate-pulse"></div>)}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    </div>
);

const GoldSilverRates: React.FC = () => {
    const [rates, setRates] = useState<RatesData | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const getRates = async () => {
            try {
                setLoading(true);
                const data = await fetchLiveRates();
                setRates(data);
                setError(null);
            } catch (err) {
                if (err instanceof Error) {
                    setError(err.message);
                } else {
                    setError("An unknown error occurred.");
                }
                setRates(null);
            } finally {
                setLoading(false);
            }
        };

        getRates();
    }, []);

    const today = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-navy-700 dark:text-white">Gold & Silver Daily Rates</h2>
                <p className="text-gray-500 dark:text-gray-400">{today}</p>
            </div>

            {error && (
                <div className="p-4 rounded-lg bg-red-100 border border-red-400 text-red-700 dark:bg-red-800 dark:border-red-600 dark:text-red-200" role="alert">
                    <p className="font-bold">Error!</p>
                    <p>{error}</p>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {loading ? (
                    <>
                        <RateCardSkeleton />
                        <RateCardSkeleton />
                    </>
                ) : rates && !error && (
                    <>
                        <GoldRateCard rate={rates.gold} prevRate={rates.prevGold} />
                        <SilverRateCard rate={rates.silver} prevRate={rates.prevSilver} />
                    </>
                )}
            </div>

            <div>
                {/* Note: The historical chart still uses mock data as a live historical API is beyond the scope of this request. */}
                <PriceHistoryChart data={goldSilverChartData} />
            </div>

            <div>
                {loading ? <TableSkeleton /> : rates && !error && <DetailedRatesTable goldRate24k={rates.gold} silverRate={rates.silver} />}
            </div>
        </div>
    );
};

export default GoldSilverRates;
