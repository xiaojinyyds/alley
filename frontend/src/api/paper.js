import axios from 'utils/axios';

const paperApi = {
    // 获取试卷列表
    getPapers: (params) => {
        return axios.get('/papers', { params });
    },

    // 获取试卷详情
    getPaper: (id) => {
        return axios.get(`/papers/${id}`);
    },

    // 上传试卷
    createPaper: (data) => {
        return axios.post('/papers', data);
    },

    // 更新试卷
    updatePaper: (id, data) => {
        return axios.put(`/papers/${id}`, data);
    },

    // 删除试卷
    deletePaper: (id) => {
        return axios.delete(`/papers/${id}`);
    },

    // 审核试卷（管理员）
    reviewPaper: (id, data) => {
        return axios.post(`/papers/${id}/review`, data);
    },

    // 记录浏览
    recordView: (id) => {
        return axios.post(`/papers/${id}/view`);
    },

    // 记录下载
    recordDownload: (id) => {
        return axios.post(`/papers/${id}/download`);
    },

    // 收藏试卷
    addFavorite: (paperId) => {
        return axios.post('/papers/favorites', { paper_id: paperId });
    },

    // 取消收藏
    removeFavorite: (paperId) => {
        return axios.delete(`/papers/favorites/${paperId}`);
    },

    // 获取我的收藏
    getMyFavorites: (params) => {
        return axios.get('/papers/favorites/my', { params });
    },

    // 评分试卷
    ratePaper: (data) => {
        return axios.post('/papers/ratings', data);
    },

    // 获取我上传的试卷
    getMyUploads: (params) => {
        return axios.get('/papers/my/uploads', { params });
    }
};

export default paperApi;
