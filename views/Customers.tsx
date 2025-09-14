import React, { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import { UserData, Customer, Area } from '../types';
import { EditIcon, DeleteIcon, CloseIcon } from '../constants/icons';
import { API_BASE_URL } from '../config';
import { useToast } from '../contexts/ToastContext';
import apiClient from '../apiClient';

interface CustomersProps {
  user: UserData | null;
}

const emptyCustomer: Omit<Customer, 'id' | 'company_id' | 'created_by' | 'created_at' | 'acc_code'> = {
    name: '',
    address: '',
    city: '',
    area_id: 0,
    phone: '',
    id_proof_type: '',
    id_image: null,
    status: 'active',
};

interface CustomerModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (customer: Partial<Customer>, imageFile: File | null) => Promise<void>;
    customer: Customer | null;
    currentUser: UserData | null;
    areas: Area[];
}

const CustomerModal: React.FC<CustomerModalProps> = ({ isOpen, onClose, onSave, customer, currentUser, areas }) => {
    const [formData, setFormData] = useState(emptyCustomer);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const toast = useToast();
    
    const isEditing = !!customer;

    useEffect(() => {
        if (isOpen) {
            if (customer) {
                setFormData({
                    name: customer.name,
                    address: customer.address,
                    city: customer.city,
                    area_id: customer.area_id,
                    phone: customer.phone,
                    id_proof_type: customer.id_proof_type,
                    id_image: customer.id_image,
                    status: customer.status,
                });
                if (customer.id_image) {
                    setImagePreview(`${API_BASE_URL}/uploads/${customer.id_image}`);
                }
            } else {
                setFormData(emptyCustomer);
            }
        } else {
            // Reset form when modal closes
            setImagePreview(null);
            setImageFile(null);
        }
    }, [customer, isOpen]);

    if (!isOpen) return null;

    const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: name === 'area_id' ? parseInt(value) : value }));
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!currentUser) {
            toast.addToast('error', {
                title: 'Authentication Error',
                message: 'Current user information is not available. Cannot save.'
            });
            return;
        }
        
        setIsSaving(true);
        
        const customerToSave: Partial<Customer> = {
            ...formData,
            company_id: currentUser.company_id,
            created_by: currentUser.id,
        };
        
        await onSave(customerToSave, imageFile);
        setIsSaving(false);
    };

    const inputClasses = "w-full px-4 py-3 mt-2 text-navy-700 bg-lightPrimary border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 dark:bg-navy-900 dark:border-navy-700 dark:text-white";

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex justify-center items-center" aria-modal="true" role="dialog">
            <div className="bg-white dark:bg-navy-800 rounded-[20px] shadow-xl w-full max-w-2xl m-4 p-6">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-2xl font-bold text-navy-700 dark:text-white">{isEditing ? 'Edit Customer' : 'Add New Customer'}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-white" aria-label="Close modal">
                        <CloseIcon className="h-6 w-6" />
                    </button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input type="text" name="name" placeholder="Full Name" value={formData.name} onChange={handleChange} required className={inputClasses} />
                        <input type="tel" name="phone" placeholder="Phone Number" value={formData.phone} onChange={handleChange} required className={inputClasses} />
                    </div>
                    <input type="text" name="address" placeholder="Full Address" value={formData.address} onChange={handleChange} required className={inputClasses} />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input type="text" name="city" placeholder="City" value={formData.city} onChange={handleChange} required className={inputClasses} />
                         <select name="area_id" value={formData.area_id || ''} onChange={handleChange} required className={inputClasses}>
                            <option value="" disabled>Select Area</option>
                            {areas.map(area => <option key={area.id} value={area.id}>{area.name}</option>)}
                        </select>
                    </div>
                    <input type="text" name="id_proof_type" placeholder="ID Proof Type (e.g., Aadhar)" value={formData.id_proof_type} onChange={handleChange} required className={inputClasses} />
                    <div>
                         <label className="text-sm font-bold text-navy-700 dark:text-gray-300">ID Proof Image</label>
                         <div className="mt-2 flex items-center space-x-4">
                            {imagePreview && <img src={imagePreview} onError={(e) => { e.currentTarget.src = 'https://via.placeholder.com/150'; }} alt="ID Preview" className="w-20 h-20 object-contain rounded-lg bg-lightPrimary dark:bg-navy-900 p-1" />}
                            <input type="file" accept="image/*" onChange={handleImageChange} className="text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100"/>
                         </div>
                    </div>
                    <div>
                        <label className="text-sm font-bold text-navy-700 dark:text-gray-300">Status</label>
                        <select name="status" value={formData.status} onChange={handleChange} required className={inputClasses}>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </div>
                    <div className="flex justify-end pt-4 space-x-3">
                        <button type="button" onClick={onClose} className="px-6 py-2 font-bold text-gray-700 bg-gray-200 rounded-xl hover:bg-gray-300 dark:bg-navy-600 dark:text-gray-200 dark:hover:bg-navy-500">Cancel</button>
                        <button type="submit" disabled={isSaving} className="px-6 py-2 font-bold text-white bg-brand-500 rounded-xl hover:bg-brand-600 disabled:opacity-50">
                            {isSaving ? 'Saving...' : 'Save Customer'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const Customers: React.FC<CustomersProps> = ({ user: currentUser }) => {
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [areas, setAreas] = useState<Area[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
    const toast = useToast();

    const areaNameMap = new Map(areas.map(area => [area.id, area.name]));

    const fetchData = async () => {
        try {
            setIsLoading(true);
            setError(null);
            
            const [customersRes, areasRes] = await Promise.all([
                apiClient('/customers'),
                apiClient('/areas')
            ]);

            if (!customersRes.ok) throw new Error("Failed to fetch customers.");
            if (!areasRes.ok) throw new Error("Failed to fetch areas.");

            const customersData: Customer[] = await customersRes.json();
            const areasData: Area[] = await areasRes.json();
            
            setCustomers(customersData.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
            setAreas(areasData);

        } catch (err) {
            setError(err instanceof Error ? err.message : "An unknown error occurred.");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleOpenModal = (customer: Customer | null) => {
        setSelectedCustomer(customer);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedCustomer(null);
    };

    const handleSaveCustomer = async (customerData: Partial<Customer>, imageFile: File | null) => {
        const isEditing = !!selectedCustomer;
        
        try {
            if (isEditing && selectedCustomer) {
                // UPDATE LOGIC
                let imagePath = selectedCustomer.id_image;
                if (imageFile) {
                    const uploadFormData = new FormData();
                    uploadFormData.append('file', imageFile);
                    const uploadRes = await apiClient(`/upload/customer-id-proof/${selectedCustomer.id}`, {
                        method: 'POST',
                        body: uploadFormData,
                    });
                    if (!uploadRes.ok) {
                        const errorData = await uploadRes.json().catch(() => ({ detail: 'Failed to upload ID proof.' }));
                        throw new Error(errorData.detail);
                    }
                    const uploadData = await uploadRes.json();
                    imagePath = uploadData.path;
                }

                const finalCustomerData = { ...customerData, id_image: imagePath };

                const updateRes = await apiClient(`/customers/${selectedCustomer.id}`, {
                    method: 'PUT',
                    body: JSON.stringify(finalCustomerData),
                });
                if (!updateRes.ok) {
                    const errorData = await updateRes.json().catch(() => ({ detail: 'Failed to update customer.' }));
                    throw new Error(errorData.detail);
                }
            } else {
                // CREATE LOGIC
                const initialCustomerData = { ...customerData, id_image: null };
                const createRes = await apiClient('/customers', {
                    method: 'POST',
                    body: JSON.stringify(initialCustomerData),
                });

                if (!createRes.ok) {
                    const errorData = await createRes.json().catch(() => ({ detail: 'Failed to create customer.' }));
                    throw new Error(errorData.detail);
                }
                const newCustomer: Customer = await createRes.json();

                if (imageFile) {
                    const uploadFormData = new FormData();
                    uploadFormData.append('file', imageFile);
                    const uploadRes = await apiClient(`/upload/customer-id-proof/${newCustomer.id}`, {
                        method: 'POST',
                        body: uploadFormData,
                    });

                    if (!uploadRes.ok) {
                        const errorData = await uploadRes.json().catch(() => ({ detail: 'Failed to upload ID proof.' }));
                        throw new Error(`Customer created (ID: ${newCustomer.id}), but ID proof upload failed: ${errorData.detail}`);
                    }
                    const uploadData = await uploadRes.json();
                    const imagePath = uploadData.path;

                    const finalCustomerData = { ...customerData, id_image: imagePath };
                    const updateRes = await apiClient(`/customers/${newCustomer.id}`, {
                        method: 'PUT',
                        body: JSON.stringify(finalCustomerData),
                    });
                    
                    if (!updateRes.ok) {
                        const errorData = await updateRes.json().catch(() => ({ detail: 'Failed to link image to customer.' }));
                        throw new Error(`Customer created and image uploaded, but failed to link them: ${errorData.detail}`);
                    }
                }
            }

            handleCloseModal();
            await fetchData();
            toast.addToast('success', {
                title: 'Success',
                message: `Customer has been ${isEditing ? 'updated' : 'created'} successfully.`
            });
        } catch (err) {
            const message = err instanceof Error ? err.message : "An unknown error occurred.";
            toast.addToast('error', {
                title: 'Save Failed',
                message: message
            });
        }
    };

    const handleDeleteCustomer = async (id: number) => {
        if (window.confirm('Are you sure you want to delete this customer?')) {
            try {
                const response = await apiClient(`/customers/${id}`, {
                    method: 'DELETE',
                });

                if (!response.ok) throw new Error('Failed to delete customer.');
                fetchData();
                toast.addToast('success', {
                    title: 'Success',
                    message: 'Customer has been deleted successfully.'
                });
            } catch (err) {
                const message = err instanceof Error ? err.message : "An unknown error occurred.";
                toast.addToast('error', {
                    title: 'Delete Failed',
                    message: message,
                });
            }
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-navy-700 dark:text-white">Customer Management</h2>
                    <p className="text-gray-500 dark:text-gray-400">Add, edit, or delete customers.</p>
                </div>
                <button onClick={() => handleOpenModal(null)} className="px-5 py-3 font-bold text-white bg-brand-500 rounded-xl hover:bg-brand-600 transform hover:scale-105">
                    Add New Customer
                </button>
            </div>

            {error && <div className="p-4 rounded-lg bg-red-100 text-red-700 dark:bg-red-800 dark:text-red-200">{error}</div>}

            <div className="p-6 bg-white dark:bg-navy-700 rounded-[20px] shadow-md">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-gray-200 dark:border-navy-600">
                                <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">NAME</th>
                                <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">PHONE</th>
                                <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">LOCATION</th>
                                <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">STATUS</th>
                                <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 text-center uppercase">ACTIONS</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr><td colSpan={5} className="p-4 text-center text-gray-500 dark:text-gray-400">Loading customers...</td></tr>
                            ) : customers.length === 0 && !error ? (
                                <tr><td colSpan={5} className="p-4 text-center text-gray-500 dark:text-gray-400">No customers found.</td></tr>
                            ) : (
                                customers.map(customer => (
                                    <tr key={customer.id} className="border-b border-gray-200 dark:border-navy-600 last:border-b-0 hover:bg-gray-50 dark:hover:bg-navy-600/50">
                                        <td className="p-4 font-bold text-navy-700 dark:text-white">{customer.name}</td>
                                        <td className="p-4 text-gray-600 dark:text-gray-300">{customer.phone}</td>
                                        <td className="p-4 text-gray-600 dark:text-gray-300">
                                            <div>{customer.city}</div>
                                            <div className="text-xs text-gray-500">{areaNameMap.get(customer.area_id) || 'N/A'}</div>
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${customer.status === 'active' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'}`}>{customer.status}</span>
                                        </td>
                                        <td className="p-4 text-center">
                                            <div className="flex justify-center items-center space-x-2">
                                                <button onClick={() => handleOpenModal(customer)} className="p-2 rounded-full text-brand-500 hover:bg-brand-50 dark:hover:bg-navy-600" aria-label="Edit customer">
                                                    <EditIcon className="h-5 w-5" />
                                                </button>
                                                <button onClick={() => handleDeleteCustomer(customer.id)} className="p-2 rounded-full text-red-500 hover:bg-red-100 dark:hover:bg-navy-600" aria-label="Delete customer">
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

            <CustomerModal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                onSave={handleSaveCustomer}
                customer={selectedCustomer}
                currentUser={currentUser}
                areas={areas}
            />
        </div>
    );
};

export default Customers;
