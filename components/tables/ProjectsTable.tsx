
import React from 'react';
import { ProjectData } from '../../types';
import { MoreIcon } from '../../constants/icons';

interface ProjectsTableProps {
  tableData: ProjectData[];
}

const ProjectsTable: React.FC<ProjectsTableProps> = ({ tableData }) => {
  return (
    <div className="p-6 bg-white dark:bg-navy-700 rounded-[20px] shadow-md">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-bold text-navy-700 dark:text-white">Complex Table</h3>
        <button className="text-gray-400 hover:text-brand-500 dark:hover:text-white">
            <MoreIcon className="h-6 w-6"/>
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-gray-200 dark:border-navy-600">
              <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">NAME</th>
              <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">STATUS</th>
              <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">DATE</th>
              <th className="p-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">PROGRESS</th>
            </tr>
          </thead>
          <tbody>
            {tableData.map((project, index) => (
              <tr key={index} className="border-b border-gray-200 dark:border-navy-600 last:border-b-0">
                <td className="p-4">
                  <span className="font-bold text-navy-700 dark:text-white">{project.name}</span>
                </td>
                <td className="p-4">
                   <span className="font-medium text-gray-600 dark:text-gray-300">{project.budget}</span>
                </td>
                <td className="p-4">
                   <span className="font-medium text-gray-600 dark:text-gray-300">18 Apr 2022</span>
                </td>
                <td className="p-4">
                  <div className="w-full bg-gray-200 dark:bg-navy-800 rounded-full h-2">
                    <div className="bg-brand-500 h-2 rounded-full" style={{ width: `${project.progression}%` }}></div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProjectsTable;
