// assets
import SettingOutlined from '@ant-design/icons/SettingOutlined';
import BankOutlined from '@ant-design/icons/BankOutlined';
import BookOutlined from '@ant-design/icons/BookOutlined';
import UserOutlined from '@ant-design/icons/UserOutlined';
import FolderOutlined from '@ant-design/icons/FolderOutlined';
import FileSearchOutlined from '@ant-design/icons/FileSearchOutlined';
import FileTextOutlined from '@ant-design/icons/FileTextOutlined';

// icons
const icons = {
  SettingOutlined,
  BankOutlined,
  BookOutlined,
  UserOutlined,
  FolderOutlined,
  FileSearchOutlined,
  FileTextOutlined
};

// ==============================|| MENU ITEMS - ADMIN ||============================== //

const admin = {
  id: 'admin',
  title: '系统管理',
  type: 'group',
  roles: ['admin'], // 只有管理员可见
  children: [
    {
      id: 'user-management',
      title: '用户管理',
      type: 'item',
      url: '/admin/users',
      icon: icons.UserOutlined,
      breadcrumbs: false
    },
    {
      id: 'college-management',
      title: '学院管理',
      type: 'item',
      url: '/admin/colleges',
      icon: icons.BankOutlined,
      breadcrumbs: false
    },
    {
      id: 'major-management',
      title: '专业管理',
      type: 'item',
      url: '/admin/majors',
      icon: icons.BookOutlined,
      breadcrumbs: false
    },
    {
      id: 'category-management',
      title: '课程分类管理',
      type: 'item',
      url: '/admin/categories',
      icon: icons.FolderOutlined,
      breadcrumbs: false
    },
    {
      id: 'paper-review',
      title: '试卷审核',
      type: 'item',
      url: '/admin/papers/review',
      icon: icons.FileSearchOutlined,
      breadcrumbs: false
    },
    {
      id: 'paper-management',
      title: '试卷管理',
      type: 'item',
      url: '/admin/papers/manage',
      icon: icons.FileTextOutlined,
      breadcrumbs: false
    }
  ]
};

export default admin;
