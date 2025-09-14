import React from 'react';
import CrudPage from '../components/CrudPage';
import { UserData } from '../types';

interface JewellDesignsProps {
  user: UserData | null;
}

const JewellDesigns: React.FC<JewellDesignsProps> = ({ user }) => {
  return (
    <CrudPage
      title="Jewell Design Management"
      apiEndpoint="/jewell_designs"
      dataKey="design_name"
      user={user}
    />
  );
};

export default JewellDesigns;