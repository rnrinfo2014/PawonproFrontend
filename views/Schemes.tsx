import React, { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import { UserData, Scheme, JewellType } from '../types';
import { EditIcon, DeleteIcon, CloseIcon } from '../constants/icons';
import apiClient from '../apiClient';
import { useToast } from '../contexts/ToastContext';

interface SchemesProps {
    user: UserData | null;
}

const emptyScheme: Omit<Scheme, 'id' | 'company_id' | 'created_at'> = {
    jewell_category: '',
    jewell_type_id: 0,
    scheme_name: '',
    prefix: '',
    interest_rate_monthly: 0,
    duration: 0,
    loan_allowed_percent: 0,
    slippage_percent: 0,
    status: 'active',
    acc_code: '',
};

interface SchemeModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (scheme: Partial<Scheme>) => void;
    scheme: Scheme | null;
    user: UserData | null;
    jewellTypes: JewellType[];
}

const SchemeModal: React.FC<SchemeModalProps> = ({ isOpen, onClose, onSave, scheme, user, jewellTypes }) => {
    const [formData, setFormData] = useState(emptyScheme);

    useEffect(() => {
        if (isOpen) {
            if (scheme) {
                setFormData({
                    jewell_category: scheme.jewell_category,
                    jewell_type_id: scheme.jewell_type_id,
                    scheme_name: scheme.scheme_name,
                    prefix: scheme.prefix,
                    interest_rate_monthly: scheme.interest_rate_monthly,
                    duration: scheme.duration,
                    loan_allowed_percent: scheme.loan_allowed_percent,
                    slippage_percent: scheme.slippage_percent,
                    status: scheme.status,
                    acc_code: scheme.acc_code,
                });
            } else {
                setFormData({ ...emptyScheme, jewell_type_id: jewellTypes[0]?.id || 0 });
            }
        }
    }, [scheme, isOpen, jewellTypes]);

    if (!isOpen) return null;

    const inputClasses = "w-full px-4 py-3 mt-1 text-navy-700 bg-lightPrimary border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 dark:bg-navy-900 dark:border-navy-700 dark:text-white";

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === 'number' ? Number(value) : value }));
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
        const schemeToSave = {
            ...formData,
            company_id: user.company_id,
        };
        onSave(schemeToSave);
    };

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex justify-center items-center" aria-modal="true" role="dialog">
            <div className="bg-white dark:bg-navy-800 rounded-[20px] shadow-xl w-full max-w-2xl m-4 p-6">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-2xl font-bold text-navy-700 dark:text-white">{scheme ? 'Edit Scheme' : 'Add New Scheme'}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-white" aria-label="Close modal">
                        <CloseIcon className="h-6 w-6" />
                    </button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm font-bold text-navy-700 dark:text-gray-300">Scheme Name</label>
                            <input type="text" name="scheme_name" value={formData.scheme_name} onChange={handleChange} required className={inputClasses} />
                        </div>
                        <div>
                            <label className="text-sm font-bold text-navy-700 dark:text-gray-300">Scheme Prefix</label>
                            <input type="text" name="prefix" value={formData.prefix} onChange={handleChange} required className={inputClasses} />
                        </div>
                    </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm font-bold text-navy-700 dark:text-gray-300">Jewell Category</label>
                            <input type="text" name="jewell_category" value={formData.jewell_category} onChange={handleChange} required className={inputClasses} />
                        </div>
                        <div>
                            <label className="text-sm font-bold text-navy-700 dark:text-gray-300">Jewell Type</label>
                            <select name="jewell_type_id" value={formData.jewell_type_id} onChange={handleChange} required className={inputClasses}>
                                <option value="0" disabled>Select a type</option>
                                {jewellTypes.map(type => <option key={type.id} value={type.id}>{type.type_name}</option>)}
                            </select>
                        </div>
                    </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm font-bold text-navy-700 dark:text-gray-300">Interest Rate (% Monthly)</label>
                            <input type="number" name="interest_rate_monthly" value={formData.interest_rate_monthly} onChange={handleChange} required step="0.01" className={inputClasses} />
                        </div>
                        <div>
                            <label className="text-sm font-bold text-navy-700 dark:text-gray-300">Duration (Months)</label>
                            <input type="number" name="duration" value={formData.duration} onChange={handleChange} required className={inputClasses} />
                        </div>
                    </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm font-bold text-navy-700 dark:text-gray-300">Loan Allowed (%)</label>
                            <input type="number" name="loan_allowed_percent" value={formData.loan_allowed_percent} onChange={handleChange} required step="0.01" className={inputClasses} />
                        </div>
                        <div>
                            <label className="text-sm font-bold text-navy-700 dark:text-gray-300">Slippage (%)</label>
                            <input type="number" name="slippage_percent" value={formData.slippage_percent} onChange={handleChange} required step="0.01" className={inputClasses} />
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm font-bold text-navy-700 dark:text-gray-300">Account Code</label>
                            <input type="text" name="acc_code" value={formData.acc_code} onChange={handleChange} required className={inputClasses} />
                        </div>
                         <div>
                            <label className="text-sm font-bold text-navy-700 dark:text-gray-300">Status</label>
                            <select name="status" value={formData.status} onChange={handleChange} required className={inputClasses}>
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </div>
                    </div>
                    <div className="flex justify-end pt-4 space-x-3">
                        <button type="button" onClick={onClose} className="px-6 py-2 font-bold text-gray-700 bg-gray-200 rounded-xl hover:bg-gray-300 dark:bg-navy-600 dark:text-gray-200 dark:hover:bg-navy-500">Cancel</button>
                        <button type="submit" className="px-6 py-2 font-bold text-white bg-brand-500 rounded-xl hover:bg-brand-600">Save Scheme</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const Schemes: React.FC<SchemesProps> = ({ user }) => {
    const [schemes, setSchemes] = useState<Scheme[]>([]);
    const [jewellTypes, setJewellTypes] = useState<JewellType[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentScheme, setCurrentScheme] = useState<Scheme | null>(null);
    const toast = useToast();

    const jewellTypeMap = new Map(jewellTypes.map(type => [type.id, type.type_name]));

    const fetchData = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const [schemesRes, typesRes] = await Promise.all([
                apiClient('/schemes'),
                apiClient('/jewell_types')
            ]);

            if (!schemesRes.ok) throw new Error("Failed to fetch schemes.");
            if (!typesRes.ok) throw new Error("Failed to fetch jewell types.");

            const schemesData: Scheme[] = await schemesRes.json();
            const typesData: JewellType[] = await typesRes.json();

            setSchemes(schemesData.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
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

    const handleOpenModal = (scheme: Scheme | null) => {
        setCurrentScheme(scheme);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setCurrentScheme(null);
    };

    const handleSaveScheme = async (schemeData: Partial<Scheme>) => {
        // Uniqueness validation
        const nameExists = schemes.some(s => s.scheme_name.toLowerCase() === schemeData.scheme_name?.toLowerCase() && s.id !== currentScheme?.id);
        if (nameExists) {
            toast.addToast('error', { title: 'Validation Error', message: 'Scheme name already exists. Please use a unique name.' });
            return;
        }
        const prefixExists = schemes.some(s => s.prefix.toLowerCase() === schemeData.prefix?.toLowerCase() && s.id !== currentScheme?.id);
        if (prefixExists) {
            toast.addToast('error', { title: 'Validation Error', message: 'Scheme prefix already exists. Please use a unique prefix.' });
            return;
        }

        const isEditing = !!currentScheme;
        const endpoint = isEditing ? `/schemes/${currentScheme.id}` : `/schemes`;
        const method = isEditing ? 'PUT' : 'POST';

        try {
            const response = await apiClient(endpoint, {
                method,
                body: JSON.stringify(schemeData),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || `Failed to ${isEditing ? 'update' : 'create'} scheme.`);
            }
            
            toast.addToast('success', { title: 'Success', message: `Scheme ${isEditing ? 'updated' : 'created'} successfully.` });
            handleCloseModal();
            fetchData();
        } catch (err) {
            toast.addToast('error', { title: 'Error', message: err instanceof Error ? err.message : "An unknown error occurred." });
        }
    };

    const handleDeleteScheme = async (id: number) => {
        if (window.confirm('Are you sure you want to delete this scheme?')) {
            try {
                const response = await apiClient(`/schemes/${id}`, { method: 'DELETE' });
                if (!response.ok) throw new Error('Failed to delete scheme.');
                toast.addToast('success', { title: 'Success', message: 'Scheme deleted successfully.' });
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
                    <h2 className="text-2xl font-bold text-navy-700 dark:text-white">Scheme Management</h2>
                    <p className="text-gray-500 dark:text-gray-400">Add, edit, or delete schemes for jewells.</p>
                </div>
                <button onClick={() => handleOpenModal(null)} className="px-5 py-3 font-bold text-white bg-brand-500 rounded-xl hover:bg-brand-600 transform hover:scale-105">
                    Add New Scheme
                </button>
            </div>
            
             {error && <div className="p-4 rounded-lg bg-red-100 text-red-700 dark:bg-red-800 dark:text-red-200">{error}</div>}

            <div className="p-6 bg-white dark:bg-navy-700 rounded-[20px] shadow-md">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-gray-200 dark:border-navy-600">
                                <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">Scheme Name / Prefix</th>
                                <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">Jewell Type</th>
                                <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">Interest / Duration</th>
                                <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">Status</th>
                                <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 text-center uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr><td colSpan={5} className="p-4 text-center text-gray-500 dark:text-gray-400">Loading schemes...</td></tr>
                            ) : schemes.length === 0 && !error ? (
                                <tr><td colSpan={5} className="p-4 text-center text-gray-500 dark:text-gray-400">No schemes found.</td></tr>
                            ) : (
                                schemes.map(scheme => (
                                    <tr key={scheme.id} className="border-b border-gray-200 dark:border-navy-600 last:border-b-0 hover:bg-gray-50 dark:hover:bg-navy-600/50">
                                        <td className="p-4">
                                            <p className="font-bold text-navy-700 dark:text-white">{scheme.scheme_name}</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">{scheme.prefix}</p>
                                        </td>
                                        <td className="p-4 text-gray-600 dark:text-gray-300">{jewellTypeMap.get(scheme.jewell_type_id) || 'Unknown Type'}</td>
                                        <td className="p-4 text-gray-600 dark:text-gray-300">
                                            <p>{scheme.interest_rate_monthly}% / mo</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">{scheme.duration} Months</p>
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${scheme.status === 'active' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'}`}>{scheme.status}</span>
                                        </td>
                                        <td className="p-4 text-center">
                                            <div className="flex justify-center items-center space-x-2">
                                                <button onClick={() => handleOpenModal(scheme)} className="p-2 rounded-full text-brand-500 hover:bg-brand-50 dark:hover:bg-navy-600" aria-label="Edit scheme">
                                                    <EditIcon className="h-5 w-5" />
                                                </button>
                                                <button onClick={() => handleDeleteScheme(scheme.id)} className="p-2 rounded-full text-red-500 hover:bg-red-100 dark:hover:bg-navy-600" aria-label="Delete scheme">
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

            <SchemeModal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                onSave={handleSaveScheme}
                scheme={currentScheme}
                user={user}
                jewellTypes={jewellTypes}
            />
        </div>
    );
};

export default Schemes;
