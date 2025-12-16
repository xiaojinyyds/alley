import axios from 'utils/axios';

const statisticsApi = {
    // 获取公开统计数据（首页）
    getPublicStats: () => {
        return axios.get('/statistics/public');
    },

    // 获取管理员统计数据（管理面板）
    getAdminStats: () => {
        return axios.get('/statistics/admin');
    }
};

export default statisticsApi;
