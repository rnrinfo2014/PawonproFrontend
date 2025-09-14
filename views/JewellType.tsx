import React from 'react';
import CrudPage from '../components/CrudPage';
import { UserData } from '../types';

interface JewellTypeProps {
  user: UserData | null;
}

const JewellType: React.FC<JewellTypeProps> = ({ user }) => {
  return (
    <CrudPage
      title="Jewell Type Management"
      apiEndpoint="/jewell_types"
      dataKey="type_name"
      user={user}
    />
  );
};

export default JewellType;
