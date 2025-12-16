import { useContext } from 'react';
import AuthContext from 'contexts/AuthContext';

// ==============================|| AUTH HOOK ||============================== //

const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
};

export default useAuth;
