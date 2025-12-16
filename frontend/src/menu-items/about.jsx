// assets
import { InfoCircleOutlined } from '@ant-design/icons';

// icons
const icons = {
    InfoCircleOutlined
};

// ==============================|| MENU ITEMS - ABOUT ||============================== //

const about = {
    id: 'about',
    title: '关于',
    type: 'group',
    children: [
        {
            id: 'about-us',
            title: '关于我们',
            type: 'item',
            url: '/about/us',
            icon: icons.InfoCircleOutlined
        }
    ]
};

export default about;
