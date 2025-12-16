import PropTypes from 'prop-types';
import { createContext, useEffect, useReducer, useCallback } from 'react';

// project imports
import authApi from 'api/auth';
import { APP_BASE_NAME } from 'config';

// constant
const initialState = {
  isLoggedIn: false,
  isInitialized: false,
  user: null
};

// ==============================|| AUTH REDUCER ||============================== //

const authReducer = (state, action) => {
  switch (action.type) {
    case 'INIT': {
      const { isLoggedIn, user } = action.payload;
      return {
        ...state,
        isLoggedIn,
        isInitialized: true,
        user
      };
    }
    case 'LOGIN': {
      const { user } = action.payload;
      return {
        ...state,
        isLoggedIn: true,
        user
      };
    }
    case 'LOGOUT': {
      return {
        ...state,
        isLoggedIn: false,
        user: null
      };
    }
    case 'UPDATE_USER': {
      const { user } = action.payload;
      return {
        ...state,
        user
      };
    }
    default: {
      return state;
    }
  }
};

// ==============================|| AUTH CONTEXT ||============================== //

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // 初始化认证状态
  useEffect(() => {
    const init = async () => {
      try {
        const token = localStorage.getItem('token');
        if (token) {
          const response = await authApi.me();
          if (response.data) {
            dispatch({
              type: 'INIT',
              payload: {
                isLoggedIn: true,
                user: response.data
              }
            });
          } else {
            dispatch({
              type: 'INIT',
              payload: {
                isLoggedIn: false,
                user: null
              }
            });
          }
        } else {
          dispatch({
            type: 'INIT',
            payload: {
              isLoggedIn: false,
              user: null
            }
          });
        }
      } catch (err) {
        console.error('Auth initialization error:', err);
        localStorage.removeItem('token');
        dispatch({
          type: 'INIT',
          payload: {
            isLoggedIn: false,
            user: null
          }
        });
      }
    };

    init();
  }, []);

  // 登录
  const login = useCallback(async (email, password) => {
    const response = await authApi.login(email, password);
    const { access_token, user } = response.data;
    
    localStorage.setItem('token', access_token);
    
    dispatch({
      type: 'LOGIN',
      payload: {
        user
      }
    });

    return user;
  }, []);

  // 注册
  const register = useCallback(async (email, code, password, nickname) => {
    const response = await authApi.register({ email, code, password, nickname });
    const { access_token, user } = response.data.data;
    
    localStorage.setItem('token', access_token);
    
    dispatch({
      type: 'LOGIN',
      payload: {
        user
      }
    });

    return user;
  }, []);

  // 登出
  const logout = useCallback(() => {
    localStorage.removeItem('token');
    dispatch({ type: 'LOGOUT' });
    window.location.href = `${APP_BASE_NAME}/login`;
  }, []);

  // 更新用户信息
  const updateUser = useCallback(async () => {
    try {
      const response = await authApi.me();
      if (response.data) {
        dispatch({
          type: 'UPDATE_USER',
          payload: {
            user: response.data
          }
        });
        return response.data;
      }
    } catch (err) {
      console.error('Failed to update user info:', err);
      return null;
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        register,
        logout,
        updateUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

AuthProvider.propTypes = {
  children: PropTypes.node
};

export default AuthContext;
