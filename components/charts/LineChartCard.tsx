
import React from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { ChartData } from '../../types';
import { MoreIcon } from '../../constants/icons';


interface LineChartCardProps {
  data: ChartData[];
}

const LineChartCard: React.FC<LineChartCardProps> = ({ data }) => {
  return (
    <div className="p-6 bg-white dark:bg-navy-700 rounded-[20px] shadow-md">
      <div className="flex justify-between items-center mb-4">
        <div>
          <p className="text-sm font-medium text-gray-600 dark:text-gray-300">This month</p>
          <p className="text-2xl font-bold text-navy-700 dark:text-white">$37.5K</p>
        </div>
        <div className="flex items-center space-x-2">
            <div className="flex items-center text-sm font-bold text-green-500">
                <span>+2.45%</span>
            </div>
            <button className="text-gray-400 hover:text-brand-500 dark:hover:text-white">
              <MoreIcon className="h-6 w-6"/>
            </button>
        </div>
      </div>
      <div style={{ width: '100%', height: 300 }}>
        <ResponsiveContainer>
          <LineChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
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
            <Line type="monotone" dataKey="pv" stroke="#4318FF" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 8 }} />
            <Line type="monotone" dataKey="uv" stroke="#868CFF" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 8 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default LineChartCard;
