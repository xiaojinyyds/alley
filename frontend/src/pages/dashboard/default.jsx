import { useContext } from 'react';
import AuthContext from 'contexts/AuthContext';
import UserDashboard from './UserDashboard';
import AdminDashboard from './AdminDashboard';

// ==============================|| DASHBOARD - DEFAULT ||============================== //

export default function DashboardDefault() {
    const { user } = useContext(AuthContext);

    // 管理员显示管理面板，普通用户显示用户首页
    if (user?.role === 'admin') {
        return <AdminDashboard />;
    }

    return <UserDashboard />;
}
