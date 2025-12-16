// assets
import { CloudUploadOutlined, UnorderedListOutlined } from '@ant-design/icons';

// icons
const icons = {
    CloudUploadOutlined,
    UnorderedListOutlined
};

// ==============================|| MENU ITEMS - CONTRIBUTION ||============================== //

const contribution = {
    id: 'contribution',
    title: '贡献',
    type: 'group',
    children: [
        {
            id: 'upload',
            title: '上传试卷',
            type: 'item',
            url: '/contribution/upload',
            icon: icons.CloudUploadOutlined
        },
        {
            id: 'my-uploads',
            title: '我的上传',
            type: 'item',
            url: '/contribution/my-uploads',
            icon: icons.UnorderedListOutlined
        }
    ]
};

export default contribution;
