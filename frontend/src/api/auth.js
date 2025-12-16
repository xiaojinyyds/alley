import axios from 'utils/axios';

const authApi = {
    // 发送验证码
    sendCode: (email, type = 'register') => {
        return axios.post('/auth/send-code', { email, type });
    },

    // 注册
    register: (data) => {
        return axios.post('/auth/register', data);
    },

    // 登录
    login: (email, password) => {
        return axios.post('/auth/login', { account: email, password });
    },

    // 获取当前用户信息
    me: () => {
        return axios.get('/auth/me');
    },

    // 忘记密码
    forgotPassword: (email) => {
        return axios.post('/auth/forgot-password', { email });
    },

    // 重置密码
    resetPassword: (email, code, new_password) => {
        return axios.post('/auth/reset-password', { email, code, new_password });
    }
};

export default authApi;
