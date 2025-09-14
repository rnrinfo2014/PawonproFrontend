import React, { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import { GoldSilverRate, UserData } from '../types';
import { EditIcon, DeleteIcon, CloseIcon } from '../constants/icons';
import apiClient from '../apiClient';

interface GoldSilverRateAdminProps {
    user: UserData | null;
}

const emptyRate: Omit<GoldSilverRate, 'id' | 'company_id' | 'created_by' | 'created_at'> = {
    date: '',
    gold_rate_per_gram: 0,
    silver_rate_per_gram: 0
};

interface RateModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (rate: Omit<GoldSilverRate, 'id' | 'created_at'>) => void;
    rate: GoldSilverRate | null;
    user: UserData | null;
}

const RateModal: React.FC<RateModalProps> = ({ isOpen, onClose, onSave, rate, user }) => {
    const [formData, setFormData] = useState(emptyRate);

    useEffect(() => {
        if (isOpen) {
            if (rate) {
                setFormData({
                    date: rate.date,
                    gold_rate_per_gram: rate.gold_rate_per_gram,
                    silver_rate_per_gram: rate.silver_rate_per_gram
                });
            } else {
                const today = new Date().toISOString().split('T')[0];
                setFormData({ ...emptyRate, date: today });
            }
        }
    }, [rate, isOpen]);

    if (!isOpen) return null;

    const inputClasses = "w-full px-4 py-3 mt-2 text-navy-700 bg-lightPrimary border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 dark:bg-navy-900 dark:border-navy-700 dark:text-white";

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === 'number' ? parseFloat(value) : value }));
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!user) {
            alert("User information is not available.");
            return;
        }
        const rateToSave = {
            ...formData,
            id: rate ? rate.id : 0, // id is not needed for payload but useful for onSave
            company_id: user.company_id,
            created_by: user.id
        };
        onSave(rateToSave);
    };

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex justify-center items-center" aria-modal="true" role="dialog">
            <div className="bg-white dark:bg-navy-800 rounded-[20px] shadow-xl w-full max-w-md m-4 p-6 transform transition-all duration-300 ease-in-out">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-2xl font-bold text-navy-700 dark:text-white">{rate ? 'Edit Rate' : 'Add New Rate'}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-white" aria-label="Close modal">
                        <CloseIcon className="h-6 w-6" />
                    </button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="date" className="text-sm font-bold text-navy-700 dark:text-gray-300">Date</label>
                        <input type="date" id="date" name="date" value={formData.date} onChange={handleChange} required className={inputClasses} />
                    </div>
                    <div>
                        <label htmlFor="gold_rate_per_gram" className="text-sm font-bold text-navy-700 dark:text-gray-300">Gold Rate (per gram)</label>
                        <input type="number" id="gold_rate_per_gram" name="gold_rate_per_gram" value={formData.gold_rate_per_gram} onChange={handleChange} required step="0.01" className={inputClasses} />
                    </div>
                    <div>
                        <label htmlFor="silver_rate_per_gram" className="text-sm font-bold text-navy-700 dark:text-gray-300">Silver Rate (per gram)</label>
                        <input type="number" id="silver_rate_per_gram" name="silver_rate_per_gram" value={formData.silver_rate_per_gram} onChange={handleChange} required step="0.01" className={inputClasses} />
                    </div>
                    <div className="flex justify-end pt-4 space-x-3">
                        <button type="button" onClick={onClose} className="px-6 py-2 font-bold text-gray-700 bg-gray-200 rounded-xl hover:bg-gray-300 dark:bg-navy-600 dark:text-gray-200 dark:hover:bg-navy-500 transition-colors">Cancel</button>
                        <button type="submit" className="px-6 py-2 font-bold text-white bg-brand-500 rounded-xl hover:bg-brand-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 transition-colors">Save Rate</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const GoldSilverRateAdmin: React.FC<GoldSilverRateAdminProps> = ({ user }) => {
    const [rates, setRates] = useState<GoldSilverRate[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentRate, setCurrentRate] = useState<GoldSilverRate | null>(null);

    const fetchRates = async () => {
        try {
            setIsLoading(true);
            setError(null);
            const response = await apiClient('/gold_silver_rates');
            if (!response.ok) throw new Error("Failed to fetch rates.");
            const data: GoldSilverRate[] = await response.json();
            setRates(data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
        } catch (err) {
            setError(err instanceof Error ? err.message : "An unknown error occurred.");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchRates();
    }, []);

    const handleOpenModal = (rate: GoldSilverRate | null) => {
        setCurrentRate(rate);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setCurrentRate(null);
    };

    const handleSaveRate = async (rateToSave: Omit<GoldSilverRate, 'id' | 'created_at'>) => {
        const isEditing = !!currentRate;
        const endpoint = isEditing ? `/gold_silver_rates/${currentRate.id}` : `/gold_silver_rates`;
        const method = isEditing ? 'PUT' : 'POST';

        try {
            const response = await apiClient(endpoint, {
                method,
                body: JSON.stringify(rateToSave),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || `Failed to ${isEditing ? 'update' : 'create'} rate.`);
            }
            
            handleCloseModal();
            fetchRates(); // Refresh data from server
        } catch (err) {
            alert(err instanceof Error ? err.message : "An unknown error occurred.");
        }
    };

    const handleDeleteRate = async (id: number) => {
        if (window.confirm('Are you sure you want to delete this rate? This action cannot be undone.')) {
            try {
                const response = await apiClient(`/gold_silver_rates/${id}`, {
                    method: 'DELETE',
                });

                if (!response.ok) {
                    throw new Error('Failed to delete rate.');
                }
                
                fetchRates(); // Refresh data
            } catch (err) {
                alert(err instanceof Error ? err.message : "An unknown error occurred.");
            }
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-navy-700 dark:text-white">Rate Management</h2>
                    <p className="text-gray-500 dark:text-gray-400">Add, edit, or delete gold and silver daily rates.</p>
                </div>
                <button onClick={() => handleOpenModal(null)} className="px-5 py-3 font-bold text-white bg-brand-500 rounded-xl hover:bg-brand-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 transition-all duration-300 transform hover:scale-105">
                    Add New Rate
                </button>
            </div>
            
             {error && <div className="p-4 rounded-lg bg-red-100 text-red-700 dark:bg-red-800 dark:text-red-200">{error}</div>}

            <div className="p-6 bg-white dark:bg-navy-700 rounded-[20px] shadow-md">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-gray-200 dark:border-navy-600">
                                <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">DATE</th>
                                <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">GOLD RATE (₹/gram)</th>
                                <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">SILVER RATE (₹/gram)</th>
                                <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 text-center uppercase">ACTIONS</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr>
                                    <td colSpan={4} className="p-4 text-center text-gray-500 dark:text-gray-400">Loading rates...</td>
                                </tr>
                            ) : rates.length === 0 && !error ? (
                                <tr>
                                    <td colSpan={4} className="p-4 text-center text-gray-500 dark:text-gray-400">No rates found. Add one to get started.</td>
                                </tr>
                            ) : (
                                rates.map(rate => (
                                    <tr key={rate.id} className="border-b border-gray-200 dark:border-navy-600 last:border-b-0 hover:bg-gray-50 dark:hover:bg-navy-600/50 transition-colors">
                                        <td className="p-4 font-bold text-navy-700 dark:text-white">{new Date(rate.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                                        <td className="p-4 text-gray-600 dark:text-gray-300">₹{rate.gold_rate_per_gram.toFixed(2)}</td>
                                        <td className="p-4 text-gray-600 dark:text-gray-300">₹{rate.silver_rate_per_gram.toFixed(2)}</td>
                                        <td className="p-4 text-center">
                                            <div className="flex justify-center items-center space-x-2">
                                                <button onClick={() => handleOpenModal(rate)} className="p-2 rounded-full text-brand-500 hover:bg-brand-50 dark:hover:bg-navy-600 transition-colors" aria-label={`Edit rate for ${rate.date}`}>
                                                    <EditIcon className="h-5 w-5" />
                                                </button>
                                                <button onClick={() => handleDeleteRate(rate.id)} className="p-2 rounded-full text-red-500 hover:bg-red-100 dark:hover:bg-navy-600 transition-colors" aria-label={`Delete rate for ${rate.date}`}>
                                                    <DeleteIcon className="h-5 w-5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <RateModal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                onSave={handleSaveRate}
                rate={currentRate}
                user={user}
            />
        </div>
    );
};

export default GoldSilverRateAdmin;
