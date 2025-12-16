import { useEffect, useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';

// material-ui
import Button from '@mui/material/Button';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import Grid from '@mui/material/Grid';
import Link from '@mui/material/Link';
import InputAdornment from '@mui/material/InputAdornment';
import InputLabel from '@mui/material/InputLabel';
import OutlinedInput from '@mui/material/OutlinedInput';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

// third-party
import * as Yup from 'yup';
import { Formik } from 'formik';

// project imports
import IconButton from 'components/@extended/IconButton';
import AnimateButton from 'components/@extended/AnimateButton';
import { strengthColor, strengthIndicator } from 'utils/password-strength';
import authApi from 'api/auth';

// assets
import EyeOutlined from '@ant-design/icons/EyeOutlined';
import EyeInvisibleOutlined from '@ant-design/icons/EyeInvisibleOutlined';

// ============================|| JWT - REGISTER ||============================ //

export default function AuthRegister() {
  const navigate = useNavigate();
  const [level, setLevel] = useState();
  const [showPassword, setShowPassword] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
  const [countdown, setCountdown] = useState(0);

  const handleClickShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const handleMouseDownPassword = (event) => {
    event.preventDefault();
  };

  const changePassword = (value) => {
    const temp = strengthIndicator(value);
    setLevel(strengthColor(temp));
  };

  useEffect(() => {
    changePassword('');
  }, []);

  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [countdown]);

  const handleSendCode = async (email) => {
    if (!email) {
      setSnackbar({ open: true, message: '请先输入邮箱', severity: 'warning' });
      return;
    }
    try {
      await authApi.sendCode(email);
      setSnackbar({ open: true, message: '验证码已发送', severity: 'success' });
      setCountdown(60);
    } catch (err) {
      setSnackbar({ open: true, message: err.detail || '发送失败', severity: 'error' });
    }
  };

  return (
    <>
      <Formik
        initialValues={{
          nickname: '',
          code: '',
          email: '',
          password: '',
          submit: null
        }}
        validationSchema={Yup.object().shape({
          nickname: Yup.string().max(255).required('请输入昵称'),
          code: Yup.string().max(6).required('请输入验证码'),
          email: Yup.string().email('请输入有效的邮箱').max(255).required('请输入邮箱'),
          password: Yup.string().required('请输入密码').max(32, '密码长度不能超过32位')
        })}
        onSubmit={async (values, { setErrors, setStatus, setSubmitting }) => {
          try {
            const response = await authApi.register({
              email: values.email,
              password: values.password,
              code: values.code,
              nickname: values.nickname
            });
            
            // 注册成功后自动登录
            const { access_token, user } = response.data.data;
            if (access_token) {
              localStorage.setItem('token', access_token);
              localStorage.setItem('user', JSON.stringify(user));
              setStatus({ success: true });
              setSubmitting(false);
              setSnackbar({ open: true, message: '注册成功，正在跳转...', severity: 'success' });
              setTimeout(() => {
                navigate('/dashboard/default', { replace: true });
              }, 1000);
            }
          } catch (err) {
            setStatus({ success: false });
            let errorMessage = '注册失败';
            if (err.detail) {
              if (typeof err.detail === 'string') {
                errorMessage = err.detail;
              } else if (Array.isArray(err.detail) && err.detail.length > 0 && err.detail[0].msg) {
                errorMessage = err.detail[0].msg;
              }
            }
            setErrors({ submit: errorMessage });
            setSubmitting(false);
          }
        }}
      >
        {({ errors, handleBlur, handleChange, handleSubmit, isSubmitting, touched, values }) => (
          <form noValidate onSubmit={handleSubmit}>
            <Grid container spacing={3}>
              <Grid size={12}>
                <Stack sx={{ gap: 1 }}>
                  <InputLabel htmlFor="nickname-signup">昵称*</InputLabel>
                  <OutlinedInput
                    id="nickname-signup"
                    value={values.nickname}
                    name="nickname"
                    onBlur={handleBlur}
                    onChange={handleChange}
                    placeholder="请输入昵称"
                    fullWidth
                    error={Boolean(touched.nickname && errors.nickname)}
                  />
                </Stack>
                {touched.nickname && errors.nickname && (
                  <FormHelperText error id="helper-text-nickname-signup">
                    {errors.nickname}
                  </FormHelperText>
                )}
              </Grid>
              <Grid size={12}>
                <Stack sx={{ gap: 1 }}>
                  <InputLabel htmlFor="email-signup">邮箱*</InputLabel>
                  <OutlinedInput
                    fullWidth
                    error={Boolean(touched.email && errors.email)}
                    id="email-signup"
                    type="email"
                    value={values.email}
                    name="email"
                    onBlur={handleBlur}
                    onChange={handleChange}
                    placeholder="your@email.com"
                  />
                </Stack>
                {touched.email && errors.email && (
                  <FormHelperText error id="helper-text-email-signup">
                    {errors.email}
                  </FormHelperText>
                )}
              </Grid>
              <Grid size={12}>
                <Stack sx={{ gap: 1 }}>
                  <InputLabel htmlFor="code-signup">验证码*</InputLabel>
                  <OutlinedInput
                    fullWidth
                    error={Boolean(touched.code && errors.code)}
                    id="code-signup"
                    value={values.code}
                    name="code"
                    onBlur={handleBlur}
                    onChange={handleChange}
                    placeholder="请输入验证码"
                    endAdornment={
                      <InputAdornment position="end">
                        <Button
                          variant="outlined"
                          size="small"
                          onClick={() => handleSendCode(values.email)}
                          disabled={countdown > 0}
                        >
                          {countdown > 0 ? `${countdown}s` : '发送验证码'}
                        </Button>
                      </InputAdornment>
                    }
                  />
                </Stack>
                {touched.code && errors.code && (
                  <FormHelperText error id="helper-text-code-signup">
                    {errors.code}
                  </FormHelperText>
                )}
              </Grid>
              <Grid size={12}>
                <Stack sx={{ gap: 1 }}>
                  <InputLabel htmlFor="password-signup">密码</InputLabel>
                  <OutlinedInput
                    fullWidth
                    error={Boolean(touched.password && errors.password)}
                    id="password-signup"
                    type={showPassword ? 'text' : 'password'}
                    value={values.password}
                    name="password"
                    onBlur={handleBlur}
                    onChange={(e) => {
                      handleChange(e);
                      changePassword(e.target.value);
                    }}
                    endAdornment={
                      <InputAdornment position="end">
                        <IconButton
                          aria-label="toggle password visibility"
                          onClick={handleClickShowPassword}
                          onMouseDown={handleMouseDownPassword}
                          edge="end"
                          color="secondary"
                        >
                          {showPassword ? <EyeOutlined /> : <EyeInvisibleOutlined />}
                        </IconButton>
                      </InputAdornment>
                    }
                    placeholder="******"
                  />
                </Stack>
                {touched.password && errors.password && (
                  <FormHelperText error id="helper-text-password-signup">
                    {errors.password}
                  </FormHelperText>
                )}
                <FormControl fullWidth sx={{ mt: 2 }}>
                  <Grid container spacing={2} alignItems="center">
                    <Grid>
                      <Box sx={{ bgcolor: level?.color, width: 85, height: 8, borderRadius: '7px' }} />
                    </Grid>
                    <Grid>
                      <Typography variant="subtitle1" fontSize="0.75rem">
                        {level?.label}
                      </Typography>
                    </Grid>
                  </Grid>
                </FormControl>
              </Grid>
              {errors.submit && (
                <Grid size={12}>
                  <FormHelperText error>{errors.submit}</FormHelperText>
                </Grid>
              )}
              <Grid size={12}>
                <AnimateButton>
                  <Button
                    disableElevation
                    disabled={isSubmitting}
                    fullWidth
                    size="large"
                    type="submit"
                    variant="contained"
                    color="primary"
                  >
                    注册
                  </Button>
                </AnimateButton>
              </Grid>
            </Grid>
          </form>
        )}
      </Formik>
      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
        <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}

