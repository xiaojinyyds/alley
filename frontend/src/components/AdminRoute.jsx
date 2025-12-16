import { Navigate } from 'react-router-dom';
import { isAuthenticated, isAdmin } from 'utils/auth';
import Alert from '@mui/material/Alert';
import MainCard from 'components/MainCard';

// ==============================|| ADMIN ROUTE ||============================== //

const AdminRoute = ({ children }) => {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin()) {
    return (
      <MainCard title="访问受限">
        <Alert severity="error">
          您没有权限访问此页面，该页面仅限管理员访问。
        </Alert>
      </MainCard>
    );
  }

  return children;
};

export default AdminRoute;
