import React from 'react';
import CrudPage from '../components/CrudPage';
import { UserData } from '../types';

interface AreasProps {
  user: UserData | null;
}

const Areas: React.FC<AreasProps> = ({ user }) => {
  return (
    <CrudPage
      title="Area Management"
      apiEndpoint="/areas"
      dataKey="name"
      user={user}
      requiresCompanyId={true}
    />
  );
};

export default Areas;
