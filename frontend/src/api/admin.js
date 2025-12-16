import axios from 'utils/axios';

const adminApi = {
    // 获取用户列表
    getUsers: (params) => {
        return axios.get('/admin/users', { params });
    },

    // 创建用户
    createUser: (data) => {
        return axios.post('/admin/users', data);
    },

    // 更新用户
    updateUser: (id, data) => {
        return axios.put(`/admin/users/${id}`, data);
    },

    // 删除用户
    deleteUser: (id) => {
        return axios.delete(`/admin/users/${id}`);
    }
};

export default adminApi;
