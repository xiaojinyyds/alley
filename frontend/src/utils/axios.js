import axios from 'axios';
import { APP_BASE_NAME } from '../config';

const axiosServices = axios.create({
    baseURL: 'http://localhost:8000/api',
    timeout: 10000
});

// interceptor for http
axiosServices.interceptors.request.use(
    async (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

axiosServices.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            localStorage.removeItem('token');
            window.location.href = `${APP_BASE_NAME}/login`;
        }
        return Promise.reject((error.response && error.response.data) || 'Wrong Services');
    }
);

export default axiosServices;
