
import React from 'react';
import { UserData } from '../types';
import { PersonIcon, DocumentIcon, BuildingIcon } from '../constants/icons';

interface ProfileProps {
    user: UserData | null;
}

const InfoCard: React.FC<{ icon: React.ReactNode; label: string; value: string | number }> = ({ icon, label, value }) => (
    <div className="flex items-center p-4 bg-lightPrimary dark:bg-navy-700 rounded-[20px]">
        <div className="mr-4 text-brand-500 dark:text-brand-300">
            {icon}
        </div>
        <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
            <p className="font-semibold text-navy-700 dark:text-white">{value}</p>
        </div>
    </div>
);

const Profile: React.FC<ProfileProps> = ({ user }) => {
    if (!user) {
        return <div className="text-center text-gray-500 dark:text-gray-400">User data not found.</div>;
    }
    
    const joinDate = new Date(user.created_at).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });

    return (
        <div className="space-y-6">
            <div className="relative h-48 w-full">
                <img 
                    src="https://images.unsplash.com/photo-1501854140801-50d01698950b?q=80&w=2550&auto=format&fit=crop" 
                    alt="Profile banner" 
                    className="w-full h-full object-cover rounded-[20px]"
                />
                <div className="absolute -bottom-12 left-8">
                    <div className="w-28 h-28 rounded-full bg-white dark:bg-navy-700 p-1.5 shadow-lg">
                         <img 
                            src={`https://i.pravatar.cc/150?u=${user.id}`} 
                            alt="Profile avatar" 
                            className="w-full h-full rounded-full object-cover"
                         />
                    </div>
                </div>
            </div>

            {/* Spacer for avatar overlap */}
            <div className="pt-16">
                <div className="p-6 bg-white dark:bg-navy-700 rounded-[20px] shadow-md">
                    <div className="flex justify-between items-start">
                        <div>
                            <h2 className="text-3xl font-bold text-navy-700 dark:text-white capitalize">{user.username}</h2>
                            <p className="text-gray-500 dark:text-gray-400">{user.email}</p>
                        </div>
                        <button className="px-5 py-2 font-bold text-white bg-brand-500 rounded-xl hover:bg-brand-600 transition-colors">
                            Edit Profile
                        </button>
                    </div>

                    <div className="mt-8 border-t border-gray-200 dark:border-navy-600 pt-6">
                        <h3 className="text-xl font-bold text-navy-700 dark:text-white mb-4">Profile Information</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                           <InfoCard 
                                icon={<PersonIcon className="h-6 w-6"/>}
                                label="Role"
                                value={user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                           />
                           <InfoCard 
                                icon={<BuildingIcon className="h-6 w-6"/>}
                                label="Company ID"
                                value={user.company_id}
                           />
                           <InfoCard 
                                icon={<DocumentIcon className="h-6 w-6"/>}
                                label="Member Since"
                                value={joinDate}
                           />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
