import React, { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import { UserData, Account } from '../types';
import { EditIcon, DeleteIcon, CloseIcon } from '../constants/icons';
import apiClient from '../apiClient';

interface AccountsMastersProps {
  user: UserData | null;
}

interface AccountModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (account: Partial<Account>) => void;
    account: Account | null;
    allAccounts: Account[];
    currentUser: UserData | null;
}

const AccountModal: React.FC<AccountModalProps> = ({ isOpen, onClose, onSave, account, allAccounts, currentUser }) => {
    const [formData, setFormData] = useState({
        account_name: '',
        account_code: '',
        parent_id: null as number | null,
        account_type: 'Asset',
        group_name: '',
        is_active: true,
    });

    const isEditing = !!account;

    useEffect(() => {
        if (isOpen) {
            if (account) {
                setFormData({
                    account_name: account.account_name,
                    account_code: account.account_code,
                    parent_id: account.parent_id,
                    account_type: account.account_type,
                    group_name: account.group_name,
                    is_active: account.is_active,
                });
            } else {
                setFormData({
                    account_name: '',
                    account_code: '',
                    parent_id: null,
                    account_type: 'Asset',
                    group_name: '',
                    is_active: true,
                });
            }
        }
    }, [account, isOpen]);

    if (!isOpen) return null;

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        
        if (type === 'checkbox') {
            const checked = (e.target as HTMLInputElement).checked;
            setFormData(prev => ({ ...prev, [name]: checked }));
        } else if (name === 'parent_id') {
            setFormData(prev => ({ ...prev, [name]: value ? parseInt(value) : null }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };
    
    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!currentUser) {
            alert("Current user info missing.");
            return;
        }
        // Fix: Explicitly construct the payload and cast 'account_type' to its specific
        // type to satisfy the 'Partial<Account>' interface. This resolves the type
        // mismatch from the state's inferred 'string' type for 'account_type'.
        const payload: Partial<Account> = {
            account_name: formData.account_name,
            account_code: formData.account_code,
            parent_id: formData.parent_id,
            account_type: formData.account_type as Account['account_type'],
            group_name: formData.group_name,
            is_active: formData.is_active,
            company_id: currentUser.company_id,
        };
        onSave(payload);
    };
    
    const inputClasses = "w-full px-4 py-3 mt-2 text-navy-700 bg-lightPrimary border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 dark:bg-navy-900 dark:border-navy-700 dark:text-white";
    
    const parentOptions = allAccounts.filter(acc => acc.account_id !== account?.account_id);

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex justify-center items-center" aria-modal="true" role="dialog">
            <div className="bg-white dark:bg-navy-800 rounded-[20px] shadow-xl w-full max-w-lg m-4 p-6">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-2xl font-bold text-navy-700 dark:text-white">{isEditing ? 'Edit Account' : 'Add New Account'}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-white" aria-label="Close modal">
                        <CloseIcon className="h-6 w-6" />
                    </button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
                    <div>
                        <label className="text-sm font-bold text-navy-700 dark:text-gray-300">Account Name</label>
                        <input type="text" name="account_name" value={formData.account_name} onChange={handleChange} required className={inputClasses} />
                    </div>
                    <div>
                        <label className="text-sm font-bold text-navy-700 dark:text-gray-300">Account Code</label>
                        <input type="text" name="account_code" value={formData.account_code} onChange={handleChange} required className={inputClasses} />
                    </div>
                     <div>
                        <label className="text-sm font-bold text-navy-700 dark:text-gray-300">Parent Account</label>
                        <select name="parent_id" value={formData.parent_id ?? ''} onChange={handleChange} className={inputClasses}>
                            <option value="">None (Root Account)</option>
                            {parentOptions.map(acc => (
                                <option key={acc.account_id} value={acc.account_id}>{acc.account_name} ({acc.account_code})</option>
                            ))}
                        </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm font-bold text-navy-700 dark:text-gray-300">Account Type</label>
                            <select name="account_type" value={formData.account_type} onChange={handleChange} required className={inputClasses}>
                                <option value="Asset">Asset</option>
                                <option value="Liability">Liability</option>
                                <option value="Income">Income</option>
                                <option value="Expense">Expense</option>
                                <option value="Equity">Equity</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-sm font-bold text-navy-700 dark:text-gray-300">Group Name</label>
                            <input type="text" name="group_name" value={formData.group_name} onChange={handleChange} required className={inputClasses} />
                        </div>
                    </div>
                     <div className="flex items-center pt-2">
                        <input type="checkbox" id="is_active" name="is_active" checked={formData.is_active} onChange={handleChange} className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500" />
                        <label htmlFor="is_active" className="ml-3 text-sm font-bold text-navy-700 dark:text-gray-300">Is Active</label>
                    </div>

                    <div className="flex justify-end pt-4 space-x-3">
                        <button type="button" onClick={onClose} className="px-6 py-2 font-bold text-gray-700 bg-gray-200 rounded-xl hover:bg-gray-300 dark:bg-navy-600 dark:text-gray-200 dark:hover:bg-navy-500">Cancel</button>
                        <button type="submit" className="px-6 py-2 font-bold text-white bg-brand-500 rounded-xl hover:bg-brand-600">Save Account</button>
                    </div>
                </form>
            </div>
        </div>
    );
};


const AccountsMasters: React.FC<AccountsMastersProps> = ({ user }) => {
    const [accounts, setAccounts] = useState<Account[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
    
    const accountNameMap = new Map(accounts.map(acc => [acc.account_id, acc.account_name]));

    const fetchAccounts = async () => {
        try {
            setIsLoading(true);
            setError(null);
            const response = await apiClient('/accounts');
            if (!response.ok) throw new Error("Failed to fetch accounts.");
            const data: Account[] = await response.json();
            setAccounts(data.sort((a, b) => a.account_id - b.account_id));
        } catch (err) {
            setError(err instanceof Error ? err.message : "An unknown error occurred.");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchAccounts();
    }, []);

    const handleOpenModal = (account: Account | null) => {
        setSelectedAccount(account);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedAccount(null);
    };

    const handleSaveAccount = async (accountData: Partial<Account>) => {
        const isEditing = !!selectedAccount;
        const endpoint = isEditing ? `/accounts/${selectedAccount.account_id}` : `/accounts`;
        const method = isEditing ? 'PUT' : 'POST';

        try {
            const response = await apiClient(endpoint, {
                method,
                body: JSON.stringify(accountData),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || `Failed to save account.`);
            }
            handleCloseModal();
            fetchAccounts();
        } catch (err) {
            alert(err instanceof Error ? err.message : "An unknown error occurred during save.");
        }
    };

    const handleDeleteAccount = async (id: number) => {
        if (window.confirm('Are you sure you want to delete this account? This may affect related records.')) {
            try {
                const response = await apiClient(`/accounts/${id}`, {
                    method: 'DELETE',
                });

                if (!response.ok) throw new Error('Failed to delete account.');
                fetchAccounts();
            } catch (err) {
                alert(err instanceof Error ? err.message : "An unknown error occurred during delete.");
            }
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-navy-700 dark:text-white">Accounts Masters</h2>
                    <p className="text-gray-500 dark:text-gray-400">Manage your chart of accounts.</p>
                </div>
                <button onClick={() => handleOpenModal(null)} className="px-5 py-3 font-bold text-white bg-brand-500 rounded-xl hover:bg-brand-600 transform hover:scale-105">
                    Add New Account
                </button>
            </div>

            {error && <div className="p-4 rounded-lg bg-red-100 text-red-700 dark:bg-red-800 dark:text-red-200">{error}</div>}

            <div className="p-6 bg-white dark:bg-navy-700 rounded-[20px] shadow-md">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-gray-200 dark:border-navy-600">
                                <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">NAME</th>
                                <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">CODE</th>
                                <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">PARENT</th>
                                <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">TYPE</th>
                                <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">STATUS</th>
                                <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 text-center uppercase">ACTIONS</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr><td colSpan={6} className="p-4 text-center text-gray-500 dark:text-gray-400">Loading accounts...</td></tr>
                            ) : accounts.length === 0 && !error ? (
                                <tr><td colSpan={6} className="p-4 text-center text-gray-500 dark:text-gray-400">No accounts found.</td></tr>
                            ) : (
                                accounts.map(account => (
                                    <tr key={account.account_id} className="border-b border-gray-200 dark:border-navy-600 last:border-b-0 hover:bg-gray-50 dark:hover:bg-navy-600/50">
                                        <td className="p-4 font-bold text-navy-700 dark:text-white">{account.account_name}</td>
                                        <td className="p-4 text-gray-600 dark:text-gray-300">{account.account_code}</td>
                                        <td className="p-4 text-gray-600 dark:text-gray-300">{account.parent_id ? accountNameMap.get(account.parent_id) || 'N/A' : '-'}</td>
                                        <td className="p-4 text-gray-600 dark:text-gray-300">{account.account_type}</td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${account.is_active ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'}`}>{account.is_active ? 'Active' : 'Inactive'}</span>
                                        </td>
                                        <td className="p-4 text-center">
                                            <div className="flex justify-center items-center space-x-2">
                                                <button onClick={() => handleOpenModal(account)} className="p-2 rounded-full text-brand-500 hover:bg-brand-50 dark:hover:bg-navy-600" aria-label="Edit account">
                                                    <EditIcon className="h-5 w-5" />
                                                </button>
                                                <button onClick={() => handleDeleteAccount(account.account_id)} className="p-2 rounded-full text-red-500 hover:bg-red-100 dark:hover:bg-navy-600" aria-label="Delete account">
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

            <AccountModal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                onSave={handleSaveAccount}
                account={selectedAccount}
                allAccounts={accounts}
                currentUser={user}
            />
        </div>
    );
};

export default AccountsMasters;
