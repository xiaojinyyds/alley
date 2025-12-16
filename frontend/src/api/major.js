import axios from 'utils/axios';

const majorApi = {
    // 获取专业列表
    getMajors: (params) => {
        return axios.get('/majors', { params });
    },

    // 获取单个专业详情
    getMajor: (id) => {
        return axios.get(`/majors/${id}`);
    },

    // 创建专业
    createMajor: (data) => {
        return axios.post('/majors', data);
    },

    // 更新专业
    updateMajor: (id, data) => {
        return axios.put(`/majors/${id}`, data);
    },

    // 删除专业
    deleteMajor: (id) => {
        return axios.delete(`/majors/${id}`);
    }
};

export default majorApi;
