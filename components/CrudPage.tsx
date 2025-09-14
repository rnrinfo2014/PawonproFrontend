import React, { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import { UserData } from '../types';
import { EditIcon, DeleteIcon, CloseIcon } from '../constants/icons';
import apiClient from '../apiClient';

// Generic item type that can be used for Areas, JewellTypes, etc.
type CrudItem = {
    id: number;
    status: 'active' | 'inactive';
    created_at: string;
    [key: string]: any; // Allows for dynamic properties like 'name', 'type', 'condition'
};

interface CrudPageProps {
    title: string;
    apiEndpoint: string;
    dataKey: string; // The main property to display/edit e.g., 'name', 'type', 'condition'
    user: UserData | null;
    requiresCompanyId?: boolean; // Flag if the API payload needs company_id
}

const CrudModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onSave: (item: Partial<CrudItem>) => void;
    item: CrudItem | null;
    dataKey: string;
    title: string;
}> = ({ isOpen, onClose, onSave, item, dataKey, title }) => {
    const [formData, setFormData] = useState<{ status: 'active' | 'inactive', [key: string]: any }>({ [dataKey]: '', status: 'active' });

    useEffect(() => {
        if (isOpen) {
            if (item) {
                setFormData({ [dataKey]: item[dataKey], status: item.status });
            } else {
                setFormData({ [dataKey]: '', status: 'active' });
            }
        }
    }, [item, isOpen, dataKey]);

    if (!isOpen) return null;

    const inputClasses = "w-full px-4 py-3 mt-2 text-navy-700 bg-lightPrimary border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 dark:bg-navy-900 dark:border-navy-700 dark:text-white";

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex justify-center items-center" aria-modal="true" role="dialog">
            <div className="bg-white dark:bg-navy-800 rounded-[20px] shadow-xl w-full max-w-md m-4 p-6">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-2xl font-bold text-navy-700 dark:text-white">{title}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-white" aria-label="Close modal">
                        <CloseIcon className="h-6 w-6" />
                    </button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor={dataKey} className="text-sm font-bold text-navy-700 dark:text-gray-300 capitalize">{dataKey}</label>
                        <input type="text" id={dataKey} name={dataKey} value={formData[dataKey]} onChange={handleChange} required className={inputClasses} />
                    </div>
                    <div>
                        <label htmlFor="status" className="text-sm font-bold text-navy-700 dark:text-gray-300">Status</label>
                        <select id="status" name="status" value={formData.status} onChange={handleChange} required className={inputClasses}>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </div>
                    <div className="flex justify-end pt-4 space-x-3">
                        <button type="button" onClick={onClose} className="px-6 py-2 font-bold text-gray-700 bg-gray-200 rounded-xl hover:bg-gray-300 dark:bg-navy-600 dark:text-gray-200 dark:hover:bg-navy-500">Cancel</button>
                        <button type="submit" className="px-6 py-2 font-bold text-white bg-brand-500 rounded-xl hover:bg-brand-600">Save</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const CrudPage: React.FC<CrudPageProps> = ({ title, apiEndpoint, dataKey, user, requiresCompanyId = false }) => {
    const [items, setItems] = useState<CrudItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentItem, setCurrentItem] = useState<CrudItem | null>(null);

    const fetchItems = async () => {
        try {
            setIsLoading(true);
            setError(null);
            const response = await apiClient(apiEndpoint);
            if (!response.ok) throw new Error(`Failed to fetch ${title}.`);
            const data: CrudItem[] = await response.json();
            setItems(data.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
        } catch (err) {
            setError(err instanceof Error ? err.message : "An unknown error occurred.");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchItems();
    }, [apiEndpoint]);

    const handleOpenModal = (item: CrudItem | null) => {
        setCurrentItem(item);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setCurrentItem(null);
    };

    const handleSaveItem = async (itemData: Partial<CrudItem>) => {
        if (requiresCompanyId && (!user || user.company_id === undefined)) {
            alert("Company information is missing.");
            return;
        }

        const isEditing = !!currentItem;
        const endpoint = isEditing ? `${apiEndpoint}/${currentItem.id}` : apiEndpoint;
        const method = isEditing ? 'PUT' : 'POST';

        const payload = { ...itemData };
        if (requiresCompanyId) {
            payload.company_id = user?.company_id;
        }

        try {
            const response = await apiClient(endpoint, {
                method,
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || `Failed to save item.`);
            }
            handleCloseModal();
            fetchItems();
        } catch (err) {
            alert(err instanceof Error ? err.message : "An unknown error occurred during save.");
        }
    };

    const handleDeleteItem = async (id: number) => {
        if (window.confirm('Are you sure you want to delete this item?')) {
            try {
                const response = await apiClient(`${apiEndpoint}/${id}`, {
                    method: 'DELETE',
                });

                if (!response.ok) throw new Error('Failed to delete item.');
                fetchItems();
            } catch (err) {
                alert(err instanceof Error ? err.message : "An unknown error occurred during delete.");
            }
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-navy-700 dark:text-white">{title}</h2>
                    <p className="text-gray-500 dark:text-gray-400">Manage your {title.toLowerCase()}.</p>
                </div>
                <button onClick={() => handleOpenModal(null)} className="px-5 py-3 font-bold text-white bg-brand-500 rounded-xl hover:bg-brand-600 transition-all transform hover:scale-105">
                    Add New
                </button>
            </div>

            {error && <div className="p-4 rounded-lg bg-red-100 text-red-700 dark:bg-red-800 dark:text-red-200">{error}</div>}

            <div className="p-6 bg-white dark:bg-navy-700 rounded-[20px] shadow-md">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-gray-200 dark:border-navy-600">
                                <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">{dataKey}</th>
                                <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">STATUS</th>
                                <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">CREATED AT</th>
                                <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 text-center uppercase">ACTIONS</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr><td colSpan={4} className="p-4 text-center text-gray-500">Loading...</td></tr>
                            ) : items.length === 0 && !error ? (
                                <tr><td colSpan={4} className="p-4 text-center text-gray-500">No items found.</td></tr>
                            ) : (
                                items.map(item => (
                                    <tr key={item.id} className="border-b border-gray-200 dark:border-navy-600 last:border-b-0 hover:bg-gray-50 dark:hover:bg-navy-600/50">
                                        <td className="p-4 font-bold text-navy-700 dark:text-white">{item[dataKey]}</td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${item.status === 'active' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'}`}>{item.status}</span>
                                        </td>
                                        <td className="p-4 text-gray-600 dark:text-gray-300">{new Date(item.created_at).toLocaleDateString()}</td>
                                        <td className="p-4 text-center">
                                            <div className="flex justify-center items-center space-x-2">
                                                <button onClick={() => handleOpenModal(item)} className="p-2 rounded-full text-brand-500 hover:bg-brand-50 dark:hover:bg-navy-600" aria-label="Edit item">
                                                    <EditIcon className="h-5 w-5" />
                                                </button>
                                                <button onClick={() => handleDeleteItem(item.id)} className="p-2 rounded-full text-red-500 hover:bg-red-100 dark:hover:bg-navy-600" aria-label="Delete item">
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

            <CrudModal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                onSave={handleSaveItem}
                item={currentItem}
                dataKey={dataKey}
                title={currentItem ? `Edit ${dataKey}` : `Add New ${dataKey}`}
            />
        </div>
    );
};

export default CrudPage;
