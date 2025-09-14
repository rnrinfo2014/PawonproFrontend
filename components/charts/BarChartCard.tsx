
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { ChartData } from '../../types';
import { MoreIcon } from '../../constants/icons';

interface BarChartCardProps {
  data: ChartData[];
}

const BarChartCard: React.FC<BarChartCardProps> = ({ data }) => {
  return (
    <div className="p-6 bg-white dark:bg-navy-700 rounded-[20px] shadow-md">
      <div className="flex justify-between items-center mb-4">
        <div>
          <p className="text-lg font-bold text-navy-700 dark:text-white">Weekly Revenue</p>
        </div>
        <button className="text-gray-400 hover:text-brand-500 dark:hover:text-white">
            <MoreIcon className="h-6 w-6"/>
        </button>
      </div>
      <div style={{ width: '100%', height: 300 }}>
        <ResponsiveContainer>
          <BarChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(128, 128, 128, 0.1)" />
            <XAxis dataKey="name" stroke="gray" fontSize={12} />
            <YAxis stroke="gray" fontSize={12} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#fff',
                border: '1px solid #ccc',
                borderRadius: '10px',
              }}
            />
            <Bar dataKey="uv" fill="#4318FF" radius={[10, 10, 0, 0]} barSize={20} />
            <Bar dataKey="pv" fill="#868CFF" radius={[10, 10, 0, 0]} barSize={20} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default BarChartCard;
