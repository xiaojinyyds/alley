import axios from 'utils/axios';

const categoryApi = {
    // 获取分类列表
    getCategories: (params) => {
        return axios.get('/categories', { params });
    },

    // 获取分类树形结构
    getCategoriesTree: (params) => {
        return axios.get('/categories/tree', { params });
    },

    // 获取单个分类
    getCategory: (id) => {
        return axios.get(`/categories/${id}`);
    },

    // 创建分类
    createCategory: (data) => {
        return axios.post('/categories', data);
    },

    // 更新分类
    updateCategory: (id, data) => {
        return axios.put(`/categories/${id}`, data);
    },

    // 删除分类
    deleteCategory: (id) => {
        return axios.delete(`/categories/${id}`);
    }
};

export default categoryApi;
