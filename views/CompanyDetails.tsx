import React, { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { UserData, CompanyData } from '../types';
import { API_BASE_URL } from '../config';
import { BuildingIcon, EditIcon } from '../constants/icons';
import apiClient from '../apiClient';

interface CompanyDetailsProps {
    user: UserData | null;
    handleLogout: () => void;
}

// Helper to format date strings for display
const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-CA'); // YYYY-MM-DD format
};

// Skeleton Loader Component
const CompanyDetailsSkeleton: React.FC = () => (
    <div className="p-6 bg-white dark:bg-navy-700 rounded-[20px] shadow-md animate-pulse">
        <div className="h-8 w-1/3 bg-gray-200 dark:bg-navy-600 rounded mb-6"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-4">
                {[...Array(5)].map((_, i) => (
                    <div key={i} className="flex items-center">
                        <div className="w-24 h-5 bg-gray-300 dark:bg-navy-500 rounded"></div>
                        <div className="ml-4 h-5 w-2/3 bg-gray-200 dark:bg-navy-600 rounded"></div>
                    </div>
                ))}
            </div>
            <div className="flex flex-col items-center justify-center space-y-4">
                <div className="w-40 h-40 bg-gray-200 dark:bg-navy-600 rounded-lg"></div>
                <div className="h-6 w-24 bg-gray-300 dark:bg-navy-500 rounded"></div>
            </div>
        </div>
    </div>
);


const CompanyDetails: React.FC<CompanyDetailsProps> = ({ user, handleLogout }) => {
    const [companyData, setCompanyData] = useState<CompanyData | null>(null);
    const [formData, setFormData] = useState<Partial<CompanyData>>({});
    const [isLoading, setIsLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [logoPreview, setLogoPreview] = useState<string | null>(null);
    const [logoFile, setLogoFile] = useState<File | null>(null);

    useEffect(() => {
        const fetchCompanyData = async () => {
            // Fix: Check for null/undefined specifically to allow company_id: 0
            if (!user || user.company_id == null) {
                setError("User or Company ID not found.");
                setIsLoading(false);
                return;
            }

            try {
                setIsLoading(true);
                const response = await apiClient(`/companies/${user.company_id}`);

                if (!response.ok) {
                    const errorData = await response.json().catch(() => ({ detail: 'Failed to fetch company details.' }));
                    throw new Error(errorData.detail || `Request failed with status ${response.status}`);
                }

                const data: CompanyData = await response.json();
                setCompanyData(data);
                setFormData({
                    ...data,
                    financial_year_start: formatDate(data.financial_year_start),
                    financial_year_end: formatDate(data.financial_year_end),
                });
                setError(null);
            } catch (err) {
                setError(err instanceof Error ? err.message : "An unknown error occurred.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchCompanyData();
    }, [user, handleLogout]);
    
    const handleEditToggle = () => {
      if (isEditing) { // If canceling edit
          if(companyData) {
            setFormData({
                ...companyData,
                financial_year_start: formatDate(companyData.financial_year_start),
                financial_year_end: formatDate(companyData.financial_year_end),
            });
          }
          setLogoFile(null);
          setLogoPreview(null);
      }
      setIsEditing(!isEditing);
    };
    
    const inputClasses = "w-full px-4 py-3 mt-2 text-navy-700 bg-lightPrimary border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 dark:bg-navy-900 dark:border-navy-700 dark:text-white";

    const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };
    
    const handleLogoChange = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setLogoFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setLogoPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };
    
    const uploadLogo = async (file: File): Promise<string> => {
        if (!user || user.company_id == null) {
            throw new Error("Cannot upload logo: User or Company ID is missing.");
        }
        
        const uploadFormData = new FormData();
        uploadFormData.append('file', file);

        const response = await apiClient(`/upload/company-logo/${user.company_id}`, {
            method: 'POST',
            body: uploadFormData,
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ detail: 'Failed to upload logo.' }));
            throw new Error(errorData.detail || `Logo upload failed with status ${response.status}`);
        }

        const result = await response.json();
        return result.path;
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!user || user.company_id == null) {
            setError("Cannot save: User or Company ID is missing.");
            return;
        }

        setIsSaving(true);
        setError(null);

        try {
            let logoPath = formData.logo;
            if (logoFile) {
                // If a new logo was selected, upload it and get the server path.
                logoPath = await uploadLogo(logoFile);
            }

            const payload = {
                name: formData.name,
                address: formData.address,
                city: formData.city,
                phone_number: formData.phone_number,
                logo: logoPath,
                license_no: formData.license_no,
                status: formData.status,
                financial_year_start: formData.financial_year_start,
                financial_year_end: formData.financial_year_end,
            };

            const response = await apiClient(`/companies/${user.company_id}`, {
                method: 'PUT',
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || 'Failed to update company details.');
            }
            
            const updatedData = await response.json();
            setCompanyData(updatedData);
            setIsEditing(false);
            setLogoFile(null);
            setLogoPreview(null);

        } catch (err) {
            setError(err instanceof Error ? err.message : "An unknown error occurred while saving.");
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return <CompanyDetailsSkeleton />;
    }

    if (error && !companyData) {
        return <div className="p-6 bg-red-100 text-red-700 dark:bg-red-800 dark:text-red-200 rounded-[20px]">{error}</div>;
    }
    
    if (!companyData) {
        return <div className="p-6 text-center text-gray-500 dark:text-gray-400">No company details available.</div>;
    }
    
    const logoSrc = logoPreview || (companyData.logo ? `${API_BASE_URL}/uploads/${companyData.logo}` : 'https://via.placeholder.com/150');


    return (
        <div className="p-6 bg-white dark:bg-navy-700 rounded-[20px] shadow-md">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-navy-700 dark:text-white">Company Details</h3>
                {!isEditing && (
                    <button onClick={handleEditToggle} className="flex items-center px-4 py-2 font-bold text-white bg-brand-500 rounded-xl hover:bg-brand-600 transition-colors">
                        <EditIcon className="h-5 w-5 mr-2" />
                        Edit Details
                    </button>
                )}
            </div>
            
            {error && <div className="mb-4 p-3 bg-red-100 text-red-700 dark:bg-red-800 dark:text-red-200 rounded-lg">{error}</div>}

            {!isEditing ? (
                 // VIEW MODE
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2 space-y-4 text-navy-700 dark:text-gray-200">
                        <p><strong>Address:</strong> {companyData.address}</p>
                        <p><strong>City:</strong> {companyData.city}</p>
                        <p><strong>Phone:</strong> {companyData.phone_number}</p>
                        <p><strong>License No:</strong> {companyData.license_no}</p>
                        <p><strong>Financial Year:</strong> {formatDate(companyData.financial_year_start)} to {formatDate(companyData.financial_year_end)}</p>
                        <p><strong>Status:</strong> <span className={`px-2 py-1 rounded-full text-sm font-semibold ${companyData.status === 'active' ? 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100' : 'bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100'}`}>{companyData.status}</span></p>
                    </div>
                    <div className="flex flex-col items-center justify-start">
                         <img src={logoSrc} onError={(e) => { e.currentTarget.src = 'https://via.placeholder.com/150'; }} alt="Company Logo" className="w-40 h-40 object-contain rounded-lg bg-lightPrimary dark:bg-navy-800 p-2"/>
                         <h4 className="mt-4 text-xl font-bold text-navy-700 dark:text-white">{companyData.name}</h4>
                    </div>
                </div>
            ) : (
                // EDIT MODE
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <div>
                                <label className="text-sm font-bold text-navy-700 dark:text-gray-300">Company Name</label>
                                <input type="text" name="name" value={formData.name || ''} onChange={handleInputChange} className={inputClasses} />
                            </div>
                             <div>
                                <label className="text-sm font-bold text-navy-700 dark:text-gray-300">Address</label>
                                <input type="text" name="address" value={formData.address || ''} onChange={handleInputChange} className={inputClasses} />
                            </div>
                             <div>
                                <label className="text-sm font-bold text-navy-700 dark:text-gray-300">City</label>
                                <input type="text" name="city" value={formData.city || ''} onChange={handleInputChange} className={inputClasses} />
                            </div>
                             <div>
                                <label className="text-sm font-bold text-navy-700 dark:text-gray-300">Phone</label>
                                <input type="tel" name="phone_number" value={formData.phone_number || ''} onChange={handleInputChange} className={inputClasses} />
                            </div>
                             <div>
                                <label className="text-sm font-bold text-navy-700 dark:text-gray-300">License No.</label>
                                <input type="text" name="license_no" value={formData.license_no || ''} onChange={handleInputChange} className={inputClasses} />
                            </div>
                        </div>
                        <div className="space-y-4">
                             <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-bold text-navy-700 dark:text-gray-300">Financial Year Start</label>
                                    <input type="date" name="financial_year_start" value={formData.financial_year_start || ''} onChange={handleInputChange} className={inputClasses} />
                                </div>
                                <div>
                                    <label className="text-sm font-bold text-navy-700 dark:text-gray-300">Financial Year End</label>
                                    <input type="date" name="financial_year_end" value={formData.financial_year_end || ''} onChange={handleInputChange} className={inputClasses} />
                                </div>
                            </div>
                            <div>
                                <label className="text-sm font-bold text-navy-700 dark:text-gray-300">Status</label>
                                <select name="status" value={formData.status || 'active'} onChange={handleInputChange} className={inputClasses}>
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                </select>
                            </div>
                             <div>
                                 <label className="text-sm font-bold text-navy-700 dark:text-gray-300">Company Logo</label>
                                 <div className="mt-2 flex items-center space-x-4">
                                    <img src={logoSrc} onError={(e) => { e.currentTarget.src = 'https://via.placeholder.com/150'; }} alt="Logo Preview" className="w-20 h-20 object-contain rounded-lg bg-lightPrimary dark:bg-navy-800 p-1" />
                                    <input type="file" accept="image/*" onChange={handleLogoChange} className="text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100"/>
                                 </div>
                             </div>
                        </div>
                    </div>
                    <div className="flex justify-end pt-4 space-x-3">
                        <button type="button" onClick={handleEditToggle} className="px-6 py-2 font-bold text-gray-700 bg-gray-200 rounded-xl hover:bg-gray-300 dark:bg-navy-600 dark:text-gray-200 dark:hover:bg-navy-500 transition-colors">Cancel</button>
                        <button type="submit" disabled={isSaving} className="px-6 py-2 font-bold text-white bg-brand-500 rounded-xl hover:bg-brand-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 disabled:opacity-50 transition-all duration-300">
                            {isSaving ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            )}
        </div>
    );
};

export default CompanyDetails;
