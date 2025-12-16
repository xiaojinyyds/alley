import axios from 'utils/axios';

const userApi = {
    // 获取用户完整资料（包含统计）
    getProfile: () => {
        return axios.get('/user/profile');
    },

    // 获取用户统计数据
    getStats: () => {
        return axios.get('/user/stats');
    },

    // 更新用户信息
    updateProfile: (data) => {
        return axios.put('/user/profile', data);
    },

    // 修改密码
    changePassword: (oldPassword, newPassword) => {
        return axios.post('/user/change-password', {
            old_password: oldPassword,
            new_password: newPassword
        });
    },

    // 上传头像
    uploadAvatar: (file) => {
        const formData = new FormData();
        formData.append('file', file);
        return axios.post('/user/avatar', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
    }
};

export default userApi;
