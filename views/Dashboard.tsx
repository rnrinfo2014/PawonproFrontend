
import React from 'react';
import MiniStatistics from '../components/cards/MiniStatistics';
import BarChartCard from '../components/charts/BarChartCard';
import LineChartCard from '../components/charts/LineChartCard';
import ProjectsTable from '../components/tables/ProjectsTable';
import { BarChartIcon, DocumentIcon, CartIcon, PersonIcon } from '../constants/icons';
import { barChartData, lineChartData, projectsData } from '../mock/data';

const Dashboard: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <MiniStatistics
          title="Earnings"
          value="$350.4"
          icon={<BarChartIcon className="h-7 w-7" />}
          iconBg="bg-blue-100 dark:bg-blue-800"
          iconColor="text-blue-500 dark:text-blue-300"
        />
        <MiniStatistics
          title="Spend this month"
          value="$642.39"
          icon={<DocumentIcon className="h-7 w-7" />}
          iconBg="bg-orange-100 dark:bg-orange-800"
          iconColor="text-orange-500 dark:text-orange-300"
        />
        <MiniStatistics
          title="Sales"
          value="$574.34"
          growth="+23%"
          icon={<CartIcon className="h-7 w-7" />}
          iconBg="bg-pink-100 dark:bg-pink-800"
          iconColor="text-pink-500 dark:text-pink-300"
        />
        <MiniStatistics
          title="Your balance"
          value="$1,000"
          icon={<PersonIcon className="h-7 w-7" />}
          iconBg="bg-green-100 dark:bg-green-800"
          iconColor="text-green-500 dark:text-green-300"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <LineChartCard data={lineChartData} />
        <BarChartCard data={barChartData} />
      </div>

      {/* Projects Table */}
      <div>
        <ProjectsTable tableData={projectsData} />
      </div>
    </div>
  );
};

export default Dashboard;
