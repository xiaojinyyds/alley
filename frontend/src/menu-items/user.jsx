// assets
import { UserOutlined, StarOutlined } from '@ant-design/icons';

// icons
const icons = {
    UserOutlined,
    StarOutlined
};

// ==============================|| MENU ITEMS - USER ||============================== //

const user = {
    id: 'user',
    title: '个人',
    type: 'group',
    children: [
        {
            id: 'profile',
            title: '个人中心',
            type: 'item',
            url: '/user/profile',
            icon: icons.UserOutlined
        },
        {
            id: 'favorites',
            title: '收藏夹',
            type: 'item',
            url: '/user/favorites',
            icon: icons.StarOutlined
        }
    ]
};

export default user;
