import { lazy } from 'react';

// project imports
import Loadable from 'components/Loadable';
import DashboardLayout from 'layout/Dashboard';

// render - Dashboard
const DashboardDefault = Loadable(lazy(() => import('pages/dashboard/default')));

// render - Repository
const PaperList = Loadable(lazy(() => import('pages/repository/PaperList')));
const PaperDetail = Loadable(lazy(() => import('pages/repository/PaperDetail')));

// render - Contribution
const Upload = Loadable(lazy(() => import('pages/contribution/Upload')));
const MyUploads = Loadable(lazy(() => import('pages/contribution/MyUploads')));

// render - User
const Profile = Loadable(lazy(() => import('pages/user/Profile')));
const Favorites = Loadable(lazy(() => import('pages/user/Favorites')));

// render - Admin
const UserManagement = Loadable(lazy(() => import('pages/admin/UserManagement')));
const CollegeManagement = Loadable(lazy(() => import('pages/admin/CollegeManagement')));
const MajorManagement = Loadable(lazy(() => import('pages/admin/MajorManagement')));
const CategoryManagement = Loadable(lazy(() => import('pages/admin/CategoryManagement')));
const PaperReview = Loadable(lazy(() => import('pages/admin/PaperReview')));
const PaperManagement = Loadable(lazy(() => import('pages/admin/PaperManagement')));

// render - About
const AboutUs = Loadable(lazy(() => import('pages/about/AboutUs')));

// components
import AdminRoute from 'components/AdminRoute';

// ==============================|| MAIN ROUTING ||============================== //

const MainRoutes = {
  path: '/',
  element: <DashboardLayout />,
  children: [
    {
      path: '/',
      element: <DashboardDefault />
    },
    {
      path: 'dashboard',
      children: [
        {
          path: 'default',
          element: <DashboardDefault />
        }
      ]
    },
    {
      path: 'repository',
      children: [
        {
          path: 'list',
          element: <PaperList />
        },
        {
          path: 'paper/:id',
          element: <PaperDetail />
        }
      ]
    },
    {
      path: 'contribution',
      children: [
        {
          path: 'upload',
          element: <Upload />
        },
        {
          path: 'my-uploads',
          element: <MyUploads />
        }
      ]
    },
    {
      path: 'user',
      children: [
        {
          path: 'profile',
          element: <Profile />
        },
        {
          path: 'favorites',
          element: <Favorites />
        }
      ]
    },
    {
      path: 'admin',
      children: [
        {
          path: 'users',
          element: (
            <AdminRoute>
              <UserManagement />
            </AdminRoute>
          )
        },
        {
          path: 'colleges',
          element: (
            <AdminRoute>
              <CollegeManagement />
            </AdminRoute>
          )
        },
        {
          path: 'majors',
          element: (
            <AdminRoute>
              <MajorManagement />
            </AdminRoute>
          )
        },
        {
          path: 'categories',
          element: (
            <AdminRoute>
              <CategoryManagement />
            </AdminRoute>
          )
        },
        {
          path: 'papers/review',
          element: (
            <AdminRoute>
              <PaperReview />
            </AdminRoute>
          )
        },
        {
          path: 'papers/manage',
          element: (
            <AdminRoute>
              <PaperManagement />
            </AdminRoute>
          )
        }
      ]
    },
    {
      path: 'about',
      children: [
        {
          path: 'us',
          element: <AboutUs />
        }
      ]
    }
  ]
};

export default MainRoutes;
