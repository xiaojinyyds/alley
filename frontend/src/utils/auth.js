// 认证相关工具函数

/**
 * 检查是否已登录
 */
export const isAuthenticated = () => {
  return !!localStorage.getItem('token');
};

/**
 * 获取存储的token
 */
export const getToken = () => {
  return localStorage.getItem('token');
};

/**
 * 设置token
 */
export const setToken = (token) => {
  localStorage.setItem('token', token);
};

/**
 * 移除token
 */
export const removeToken = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

/**
 * 获取存储的用户信息
 */
export const getStoredUser = () => {
  const userStr = localStorage.getItem('user');
  try {
    return userStr ? JSON.parse(userStr) : null;
  } catch (err) {
    console.error('Failed to parse user data:', err);
    return null;
  }
};

/**
 * 设置用户信息
 */
export const setStoredUser = (user) => {
  localStorage.setItem('user', JSON.stringify(user));
};

/**
 * 检查用户角色
 */
export const isAdmin = () => {
  const user = getStoredUser();
  return user?.role === 'admin';
};

/**
 * 检查用户状态
 */
export const isActive = () => {
  const user = getStoredUser();
  return user?.status === 'active';
};

/**
 * 格式化用户显示名称
 */
export const getUserDisplayName = (user) => {
  if (!user) return '未登录';
  return user.nickname || user.username || user.email?.split('@')[0] || '用户';
};
