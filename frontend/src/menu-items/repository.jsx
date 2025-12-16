// assets
import { ReadOutlined, FileSearchOutlined } from '@ant-design/icons';

// icons
const icons = {
    ReadOutlined,
    FileSearchOutlined
};

// ==============================|| MENU ITEMS - REPOSITORY ||============================== //

const repository = {
    id: 'repository',
    title: '试卷库',
    type: 'group',
    children: [
        {
            id: 'browse',
            title: '浏览试卷',
            type: 'item',
            url: '/repository/list',
            icon: icons.ReadOutlined
        }
    ]
};

export default repository;
