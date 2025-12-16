import axios from 'utils/axios';

const uploadApi = {
    // 上传试卷文件
    uploadPaper: (file) => {
        const formData = new FormData();
        formData.append('file', file);
        
        return axios.post('/upload/paper', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
    },

    // 上传头像
    uploadAvatar: (file) => {
        const formData = new FormData();
        formData.append('file', file);
        
        return axios.post('/upload/avatar', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
    },

    // 删除文件
    deleteFile: (objectKey) => {
        return axios.delete('/upload/file', {
            params: { object_key: objectKey }
        });
    },

    // 获取下载链接
    getDownloadUrl: (objectKey, expires = 3600) => {
        return axios.get('/upload/download-url', {
            params: { object_key: objectKey, expires }
        });
    },

    // 获取预览链接
    getPreviewUrl: (objectKey, expires = 3600) => {
        return axios.get('/upload/preview-url', {
            params: { object_key: objectKey, expires }
        });
    },

    // 获取代理预览URL（解决CORS问题）
    getProxyUrl: (objectKey) => {
        // 返回后端代理的URL，带上token
        const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
        const token = localStorage.getItem('token');
        return `${baseUrl}/upload/proxy/${objectKey}?token=${encodeURIComponent(token || '')}`;
    }
};


export default uploadApi;
