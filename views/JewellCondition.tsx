import React from 'react';
import CrudPage from '../components/CrudPage';
import { UserData } from '../types';

interface JewellConditionProps {
  user: UserData | null;
}

const JewellCondition: React.FC<JewellConditionProps> = ({ user }) => {
  return (
    <CrudPage
      title="Jewell Condition Management"
      apiEndpoint="/jewell_conditions"
      dataKey="condition"
      user={user}
    />
  );
};

export default JewellCondition;
