
import React from 'react';

interface MiniStatisticsProps {
  title: string;
  value: string;
  growth?: string;
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
}

const MiniStatistics: React.FC<MiniStatisticsProps> = ({ title, value, growth, icon, iconBg, iconColor }) => {
  return (
    <div className="p-4 bg-white dark:bg-navy-700 rounded-[20px] shadow-md flex items-center justify-between transition-shadow hover:shadow-lg">
      <div>
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
        <p className="text-2xl font-bold text-navy-700 dark:text-white mt-1">{value}</p>
        {growth && <p className="text-sm text-green-500 mt-2">{growth} since last month</p>}
      </div>
      <div className={`flex items-center justify-center h-14 w-14 rounded-full ${iconBg} ${iconColor}`}>
        {icon}
      </div>
    </div>
  );
};

export default MiniStatistics;
