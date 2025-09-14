import React, { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import { UserData } from '../types';
import { EditIcon, DeleteIcon, CloseIcon } from '../constants/icons';
import apiClient from '../apiClient';

interface UserManagementProps {
    user: UserData | null;
}

const emptyUser: Omit<UserData, 'id' | 'company_id' | 'created_at'> & { password?: string } = {
    username: '',
    email: '',
    role: 'user', // Default role
    password: ''
};

const UserModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onSave: (user: Partial<UserData> & { password?: string }) => void;
    user: UserData | null;
    currentUser: UserData | null;
}> = ({ isOpen, onClose, onSave, user, currentUser }) => {
    const [formData, setFormData] = useState(emptyUser);

    const isEditing = !!user;

    useEffect(() => {
        if (isOpen) {
            if (user) {
                setFormData({
                    username: user.username,
                    email: user.email,
                    role: user.role,
                    password: '' // Don't pre-fill password
                });
            } else {
                setFormData(emptyUser);
            }
        }
    }, [user, isOpen]);

    if (!isOpen) return null;

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!currentUser) {
            alert("Current user information is not available.");
            return;
        }
        
        const userToSave: Partial<UserData> & { password?: string } = {
            ...formData,
            id: user ? user.id : undefined,
            company_id: currentUser.company_id,
        };

        if (!isEditing && (!userToSave.password || userToSave.password.length < 4)) {
            alert("Password is required and must be at least 4 characters long for new users.");
            return;
        }
        if (isEditing && userToSave.password && userToSave.password.length < 4) {
            alert("Password must be at least 4 characters long.");
            return;
        }
        if (isEditing && !userToSave.password) {
            delete userToSave.password;
        }

        onSave(userToSave);
    };

    const inputClasses = "w-full px-4 py-3 mt-2 text-navy-700 bg-lightPrimary border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 dark:bg-navy-900 dark:border-navy-700 dark:text-white";

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex justify-center items-center" aria-modal="true" role="dialog">
            <div className="bg-white dark:bg-navy-800 rounded-[20px] shadow-xl w-full max-w-md m-4 p-6">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-2xl font-bold text-navy-700 dark:text-white">{isEditing ? 'Edit User' : 'Add New User'}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-white" aria-label="Close modal">
                        <CloseIcon className="h-6 w-6" />
                    </button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="text-sm font-bold text-navy-700 dark:text-gray-300">Username</label>
                        <input type="text" name="username" value={formData.username} onChange={handleChange} required className={inputClasses} />
                    </div>
                    <div>
                        <label className="text-sm font-bold text-navy-700 dark:text-gray-300">Email</label>
                        <input type="email" name="email" value={formData.email} onChange={handleChange} required className={inputClasses} />
                    </div>
                     <div>
                        <label className="text-sm font-bold text-navy-700 dark:text-gray-300">Password</label>
                        <input type="password" name="password" value={formData.password} onChange={handleChange} required={!isEditing} placeholder={isEditing ? "Leave blank to keep current password" : ""} className={inputClasses} />
                    </div>
                     <div>
                        <label className="text-sm font-bold text-navy-700 dark:text-gray-300">Role</label>
                        <select name="role" value={formData.role} onChange={handleChange} required className={inputClasses}>
                            <option value="user">User</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>
                    <div className="flex justify-end pt-4 space-x-3">
                        <button type="button" onClick={onClose} className="px-6 py-2 font-bold text-gray-700 bg-gray-200 rounded-xl hover:bg-gray-300 dark:bg-navy-600 dark:text-gray-200 dark:hover:bg-navy-500">Cancel</button>
                        <button type="submit" className="px-6 py-2 font-bold text-white bg-brand-500 rounded-xl hover:bg-brand-600">Save User</button>
                    </div>
                </form>
            </div>
        </div>
    );
};


const UserManagement: React.FC<UserManagementProps> = ({ user: currentUser }) => {
    const [users, setUsers] = useState<UserData[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<UserData | null>(null);

    const fetchUsers = async () => {
        try {
            setIsLoading(true);
            setError(null);
            const response = await apiClient('/users');
            if (!response.ok) throw new Error("Failed to fetch users.");
            const data: UserData[] = await response.json();
            setUsers(data.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
        } catch (err) {
            setError(err instanceof Error ? err.message : "An unknown error occurred.");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleOpenModal = (user: UserData | null) => {
        setSelectedUser(user);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedUser(null);
    };

    const handleSaveUser = async (userData: Partial<UserData> & { password?: string }) => {
        const isEditing = !!selectedUser;
        const endpoint = isEditing ? `/users/${selectedUser.id}` : `/users/`;
        const method = isEditing ? 'PUT' : 'POST';

        try {
            const response = await apiClient(endpoint, {
                method,
                body: JSON.stringify(userData),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || `Failed to save user.`);
            }
            handleCloseModal();
            fetchUsers();
        } catch (err) {
            alert(err instanceof Error ? err.message : "An unknown error occurred.");
        }
    };

    const handleDeleteUser = async (id: number) => {
        if (id === currentUser?.id) {
            alert("You cannot delete your own account.");
            return;
        }
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                const response = await apiClient(`/users/${id}`, {
                    method: 'DELETE',
                });

                if (!response.ok) throw new Error('Failed to delete user.');
                fetchUsers();
            } catch (err) {
                alert(err instanceof Error ? err.message : "An unknown error occurred.");
            }
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-navy-700 dark:text-white">User Management</h2>
                    <p className="text-gray-500 dark:text-gray-400">Add, edit, or delete users.</p>
                </div>
                <button onClick={() => handleOpenModal(null)} className="px-5 py-3 font-bold text-white bg-brand-500 rounded-xl hover:bg-brand-600 transform hover:scale-105">
                    Add New User
                </button>
            </div>

            {error && <div className="p-4 rounded-lg bg-red-100 text-red-700 dark:bg-red-800 dark:text-red-200">{error}</div>}

            <div className="p-6 bg-white dark:bg-navy-700 rounded-[20px] shadow-md">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-gray-200 dark:border-navy-600">
                                <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">USERNAME</th>
                                <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">EMAIL</th>
                                <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">ROLE</th>
                                <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">CREATED AT</th>
                                <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 text-center uppercase">ACTIONS</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr><td colSpan={5} className="p-4 text-center text-gray-500 dark:text-gray-400">Loading users...</td></tr>
                            ) : users.length === 0 && !error ? (
                                <tr><td colSpan={5} className="p-4 text-center text-gray-500 dark:text-gray-400">No users found.</td></tr>
                            ) : (
                                users.map(user => (
                                    <tr key={user.id} className="border-b border-gray-200 dark:border-navy-600 last:border-b-0 hover:bg-gray-50 dark:hover:bg-navy-600/50">
                                        <td className="p-4 font-bold text-navy-700 dark:text-white">{user.username}</td>
                                        <td className="p-4 text-gray-600 dark:text-gray-300">{user.email}</td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-semibold capitalize ${user.role === 'admin' ? 'bg-brand-100 text-brand-800 dark:bg-brand-900 dark:text-brand-200' : 'bg-gray-100 text-gray-800 dark:bg-navy-600 dark:text-gray-200'}`}>{user.role}</span>
                                        </td>
                                        <td className="p-4 text-gray-600 dark:text-gray-300">{new Date(user.created_at).toLocaleDateString()}</td>
                                        <td className="p-4 text-center">
                                            <div className="flex justify-center items-center space-x-2">
                                                <button onClick={() => handleOpenModal(user)} className="p-2 rounded-full text-brand-500 hover:bg-brand-50 dark:hover:bg-navy-600" aria-label="Edit user">
                                                    <EditIcon className="h-5 w-5" />
                                                </button>
                                                <button onClick={() => handleDeleteUser(user.id)} disabled={user.id === currentUser?.id} className="p-2 rounded-full text-red-500 hover:bg-red-100 dark:hover:bg-navy-600 disabled:opacity-50 disabled:cursor-not-allowed" aria-label="Delete user">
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

            <UserModal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                onSave={handleSaveUser}
                user={selectedUser}
                currentUser={currentUser}
            />
        </div>
    );
};

export default UserManagement;
