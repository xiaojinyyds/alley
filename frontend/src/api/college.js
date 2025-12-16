import axios from 'utils/axios';

const collegeApi = {
    // 获取学院列表（包含专业）
    getColleges: (params) => {
        return axios.get('/colleges', { params });
    },

    // 获取单个学院详情
    getCollege: (id) => {
        return axios.get(`/colleges/${id}`);
    },

    // 创建学院
    createCollege: (data) => {
        return axios.post('/colleges', data);
    },

    // 更新学院
    updateCollege: (id, data) => {
        return axios.put(`/colleges/${id}`, data);
    },

    // 删除学院
    deleteCollege: (id) => {
        return axios.delete(`/colleges/${id}`);
    },

    // 获取学院下的专业
    getCollegeMajors: (collegeId, params) => {
        return axios.get(`/colleges/${collegeId}/majors`, { params });
    }
};

export default collegeApi;
