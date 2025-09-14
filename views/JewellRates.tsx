import React, { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import { UserData, JewellRate, JewellType } from '../types';
import { EditIcon, DeleteIcon, CloseIcon } from '../constants/icons';
import apiClient from '../apiClient';
import { useToast } from '../contexts/ToastContext';

interface JewellRatesProps {
    user: UserData | null;
}

const emptyRate: Omit<JewellRate, 'id' | 'created_by' | 'created_at'> = {
    date: '',
    jewell_type_id: 0,
    rate: 0,
};

interface RateModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (rate: Partial<JewellRate>) => void;
    rate: JewellRate | null;
    user: UserData | null;
    jewellTypes: JewellType[];
}

const RateModal: React.FC<RateModalProps> = ({ isOpen, onClose, onSave, rate, user, jewellTypes }) => {
    const [formData, setFormData] = useState(emptyRate);

    useEffect(() => {
        if (isOpen) {
            if (rate) {
                setFormData({
                    date: rate.date.split('T')[0],
                    jewell_type_id: rate.jewell_type_id,
                    rate: rate.rate,
                });
            } else {
                const today = new Date().toISOString().split('T')[0];
                setFormData({ ...emptyRate, date: today, jewell_type_id: jewellTypes[0]?.id || 0 });
            }
        }
    }, [rate, isOpen, jewellTypes]);

    if (!isOpen) return null;

    const inputClasses = "w-full px-4 py-3 mt-2 text-navy-700 bg-lightPrimary border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 dark:bg-navy-900 dark:border-navy-700 dark:text-white";

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === 'number' || name === 'jewell_type_id' ? Number(value) : value }));
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!user) {
            alert("User information is not available.");
            return;
        }
        if (formData.jewell_type_id === 0) {
            alert("Please select a Jewell Type.");
            return;
        }
        const rateToSave = {
            ...formData,
            created_by: user.id
        };
        onSave(rateToSave);
    };

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex justify-center items-center" aria-modal="true" role="dialog">
            <div className="bg-white dark:bg-navy-800 rounded-[20px] shadow-xl w-full max-w-md m-4 p-6">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-2xl font-bold text-navy-700 dark:text-white">{rate ? 'Edit Jewell Rate' : 'Add New Jewell Rate'}</h3>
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
                        <label htmlFor="jewell_type_id" className="text-sm font-bold text-navy-700 dark:text-gray-300">Jewell Type</label>
                        <select id="jewell_type_id" name="jewell_type_id" value={formData.jewell_type_id} onChange={handleChange} required className={inputClasses}>
                             <option value="0" disabled>Select a type</option>
                             {jewellTypes.map(type => (
                                 <option key={type.id} value={type.id}>{type.type_name}</option>
                             ))}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="rate" className="text-sm font-bold text-navy-700 dark:text-gray-300">Rate</label>
                        <input type="number" id="rate" name="rate" value={formData.rate} onChange={handleChange} required step="0.01" className={inputClasses} />
                    </div>
                    <div className="flex justify-end pt-4 space-x-3">
                        <button type="button" onClick={onClose} className="px-6 py-2 font-bold text-gray-700 bg-gray-200 rounded-xl hover:bg-gray-300 dark:bg-navy-600 dark:text-gray-200 dark:hover:bg-navy-500">Cancel</button>
                        <button type="submit" className="px-6 py-2 font-bold text-white bg-brand-500 rounded-xl hover:bg-brand-600">Save Rate</button>
                    </div>
                </form>
            </div>
        </div>
    );
};


const JewellRates: React.FC<JewellRatesProps> = ({ user }) => {
    const [rates, setRates] = useState<JewellRate[]>([]);
    const [jewellTypes, setJewellTypes] = useState<JewellType[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentRate, setCurrentRate] = useState<JewellRate | null>(null);
    const toast = useToast();

    const jewellTypeMap = new Map(jewellTypes.map(type => [type.id, type.type_name]));

    const fetchData = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const [ratesRes, typesRes] = await Promise.all([
                apiClient('/jewell_rates'),
                apiClient('/jewell_types')
            ]);

            if (!ratesRes.ok) throw new Error("Failed to fetch jewell rates.");
            if (!typesRes.ok) throw new Error("Failed to fetch jewell types.");

            const ratesData: JewellRate[] = await ratesRes.json();
            const typesData: JewellType[] = await typesRes.json();

            setRates(ratesData.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
            setJewellTypes(typesData);

        } catch (err) {
            setError(err instanceof Error ? err.message : "An unknown error occurred.");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleOpenModal = (rate: JewellRate | null) => {
        setCurrentRate(rate);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setCurrentRate(null);
    };

    const handleSaveRate = async (rateToSave: Partial<JewellRate>) => {
        const isEditing = !!currentRate;
        const endpoint = isEditing ? `/jewell_rates/${currentRate.id}` : `/jewell_rates`;
        const method = isEditing ? 'PUT' : 'POST';

        try {
            const response = await apiClient(endpoint, {
                method,
                body: JSON.stringify(rateToSave),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || `Failed to ${isEditing ? 'update' : 'create'} jewell rate.`);
            }
            
            toast.addToast('success', { title: 'Success', message: `Jewell rate ${isEditing ? 'updated' : 'created'}.` });
            handleCloseModal();
            fetchData();
        } catch (err) {
            toast.addToast('error', { title: 'Error', message: err instanceof Error ? err.message : "An unknown error occurred." });
        }
    };

    const handleDeleteRate = async (id: number) => {
        if (window.confirm('Are you sure you want to delete this rate?')) {
            try {
                const response = await apiClient(`/jewell_rates/${id}`, {
                    method: 'DELETE',
                });

                if (!response.ok) throw new Error('Failed to delete rate.');
                
                toast.addToast('success', { title: 'Success', message: 'Jewell rate deleted.' });
                fetchData();
            } catch (err) {
                toast.addToast('error', { title: 'Error', message: err instanceof Error ? err.message : "An unknown error occurred." });
            }
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-navy-700 dark:text-white">Jewell Rate Management</h2>
                    <p className="text-gray-500 dark:text-gray-400">Manage daily rates for different jewell types.</p>
                </div>
                <button onClick={() => handleOpenModal(null)} className="px-5 py-3 font-bold text-white bg-brand-500 rounded-xl hover:bg-brand-600 transform hover:scale-105">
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
                                <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">JEWELL TYPE</th>
                                <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">RATE (₹)</th>
                                <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 text-center uppercase">ACTIONS</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr><td colSpan={4} className="p-4 text-center text-gray-500 dark:text-gray-400">Loading rates...</td></tr>
                            ) : rates.length === 0 && !error ? (
                                <tr><td colSpan={4} className="p-4 text-center text-gray-500 dark:text-gray-400">No rates found.</td></tr>
                            ) : (
                                rates.map(rate => (
                                    <tr key={rate.id} className="border-b border-gray-200 dark:border-navy-600 last:border-b-0 hover:bg-gray-50 dark:hover:bg-navy-600/50">
                                        <td className="p-4 font-bold text-navy-700 dark:text-white">{new Date(rate.date).toLocaleDateString('en-GB')}</td>
                                        <td className="p-4 text-gray-600 dark:text-gray-300">{jewellTypeMap.get(rate.jewell_type_id) || 'Unknown Type'}</td>
                                        <td className="p-4 text-gray-600 dark:text-gray-300">₹{rate.rate.toFixed(2)}</td>
                                        <td className="p-4 text-center">
                                            <div className="flex justify-center items-center space-x-2">
                                                <button onClick={() => handleOpenModal(rate)} className="p-2 rounded-full text-brand-500 hover:bg-brand-50 dark:hover:bg-navy-600" aria-label="Edit rate">
                                                    <EditIcon className="h-5 w-5" />
                                                </button>
                                                <button onClick={() => handleDeleteRate(rate.id)} className="p-2 rounded-full text-red-500 hover:bg-red-100 dark:hover:bg-navy-600" aria-label="Delete rate">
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
                jewellTypes={jewellTypes}
            />
        </div>
    );
};

export default JewellRates;