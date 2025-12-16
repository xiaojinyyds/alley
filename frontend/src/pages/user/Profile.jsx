import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// material-ui
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import OutlinedInput from '@mui/material/OutlinedInput';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import InputAdornment from '@mui/material/InputAdornment';
import FormHelperText from '@mui/material/FormHelperText';

// third-party
import * as Yup from 'yup';
import { Formik } from 'formik';

// project imports
import MainCard from 'components/MainCard';
import AnimateButton from 'components/@extended/AnimateButton';
import IconButton from 'components/@extended/IconButton';
import authApi from 'api/auth';
import userApi from 'api/user';

// assets
import EyeOutlined from '@ant-design/icons/EyeOutlined';
import EyeInvisibleOutlined from '@ant-design/icons/EyeInvisibleOutlined';
import CameraOutlined from '@ant-design/icons/CameraOutlined';
import avatar1 from 'assets/images/users/avatar-1.png';

export default function Profile() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
    const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
    const [showOldPassword, setShowOldPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    useEffect(() => {
        fetchUserInfo();
    }, []);

    const fetchUserInfo = async () => {
        try {
            const response = await authApi.me();
            if (response.data) {
                setUser(response.data);
            }
        } catch (err) {
            console.error('Failed to fetch user info:', err);
            setSnackbar({ open: true, message: '获取用户信息失败', severity: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateProfile = async (values, { setSubmitting }) => {
        try {
            await userApi.updateProfile({
                nickname: values.nickname,
                phone: values.phone || null
            });
            setSnackbar({ open: true, message: '个人信息更新成功', severity: 'success' });
            fetchUserInfo();
        } catch (err) {
            setSnackbar({ open: true, message: err.detail || '更新失败', severity: 'error' });
        } finally {
            setSubmitting(false);
        }
    };

    const handleChangePassword = async (values, { setSubmitting, setErrors, resetForm }) => {
        try {
            await userApi.changePassword(values.oldPassword, values.newPassword);
            setSnackbar({ open: true, message: '密码修改成功，请重新登录', severity: 'success' });
            resetForm();
            setPasswordDialogOpen(false);
            setTimeout(() => {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                navigate('/login');
            }, 1500);
        } catch (err) {
            setErrors({ submit: err.detail || '密码修改失败' });
        } finally {
            setSubmitting(false);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return '-';
        return new Date(dateString).toLocaleDateString('zh-CN');
    };

    if (loading) {
        return (
            <MainCard title="个人中心">
                <Typography>加载中...</Typography>
            </MainCard>
        );
    }

    if (!user) {
        return (
            <MainCard title="个人中心">
                <Alert severity="warning">未登录，请先登录</Alert>
            </MainCard>
        );
    }

    return (
        <>
        <Grid container spacing={3}>
            {/* 左侧：用户信息卡片 */}
            <Grid item xs={12} md={4} lg={3}>
                    <MainCard
                        sx={{
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            color: 'white',
                            position: 'relative',
                            overflow: 'hidden',
                            '&::before': {
                                content: '""',
                                position: 'absolute',
                                width: '210px',
                                height: '210px',
                                background: 'rgba(255, 255, 255, 0.1)',
                                borderRadius: '50%',
                                top: '-85px',
                                right: '-95px'
                            },
                            '&::after': {
                                content: '""',
                                position: 'absolute',
                                width: '210px',
                                height: '210px',
                                background: 'rgba(255, 255, 255, 0.1)',
                                borderRadius: '50%',
                                bottom: '-85px',
                                left: '-95px'
                            }
                        }}
                    >
                        <Stack spacing={2.5} alignItems="center" sx={{ position: 'relative', zIndex: 1, py: 2 }}>
                            <Box sx={{ position: 'relative', mt: 1 }}>
                                <Avatar
                                    src={user.avatar_url || avatar1}
                                    sx={{
                                        width: 100,
                                        height: 100,
                                        border: '4px solid white',
                                        boxShadow: '0 8px 16px rgba(0,0,0,0.2)'
                                    }}
                                />
                                <IconButton
                                    color="primary"
                                    size="small"
                                    sx={{
                                        position: 'absolute',
                                        bottom: -5,
                                        right: -5,
                                        bgcolor: 'white',
                                        boxShadow: 2,
                                        width: 32,
                                        height: 32,
                                        '&:hover': {
                                            bgcolor: 'white',
                                            transform: 'scale(1.15)',
                                            transition: 'transform 0.2s'
                                        }
                                    }}
                                >
                                    <CameraOutlined style={{ color: '#667eea', fontSize: '16px' }} />
                                </IconButton>
                            </Box>
                            
                            <Box sx={{ textAlign: 'center' }}>
                                <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>
                                    {user.nickname || '未设置昵称'}
                                </Typography>
                                <Typography variant="body2" sx={{ opacity: 0.85, fontSize: '0.875rem' }}>
                                    {user.email}
                                </Typography>
                            </Box>

                            <Stack direction="row" spacing={1}>
                                <Chip
                                    label={user.role === 'admin' ? '👑 管理员' : '👤 普通用户'}
                                    sx={{
                                        bgcolor: 'rgba(255, 255, 255, 0.25)',
                                        color: 'white',
                                        fontWeight: 600,
                                        backdropFilter: 'blur(10px)',
                                        fontSize: '0.75rem'
                                    }}
                                    size="small"
                                />
                                <Chip
                                    label={user.status === 'active' ? '✓ 正常' : '✗ 禁用'}
                                    sx={{
                                        bgcolor: user.status === 'active' ? 'rgba(76, 175, 80, 0.35)' : 'rgba(244, 67, 54, 0.35)',
                                        color: 'white',
                                        fontWeight: 600,
                                        backdropFilter: 'blur(10px)',
                                        fontSize: '0.75rem'
                                    }}
                                    size="small"
                                />
                            </Stack>

                            <Divider sx={{ width: '100%', borderColor: 'rgba(255, 255, 255, 0.25)', my: 1 }} />
                            
                            <Stack spacing={1.5} sx={{ width: '100%', px: 1 }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <Typography variant="body2" sx={{ opacity: 0.85, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                        📅 注册时间
                                    </Typography>
                                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                        {formatDate(user.created_at)}
                                    </Typography>
                                </Box>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <Typography variant="body2" sx={{ opacity: 0.85, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                        🕐 最后登录
                                    </Typography>
                                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                        {formatDate(user.last_login_at)}
                                    </Typography>
                                </Box>
                            </Stack>
                        </Stack>
                    </MainCard>
                </Grid>

            {/* 右侧：数据统计 + 编辑表单 */}
            <Grid item xs={12} md={8} lg={9}>
                <Stack spacing={3}>
                    {/* 用户贡献统计 - 现代化设计 */}
                    <Grid container spacing={2}>
                        <Grid item xs={6} md={3}>
                            <Box
                                sx={{
                                    bgcolor: 'white',
                                    borderRadius: 2,
                                    p: 3,
                                    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                                    transition: 'all 0.3s',
                                    '&:hover': {
                                        boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
                                        transform: 'translateY(-4px)'
                                    }
                                }}
                            >
                                <Box
                                    sx={{
                                        width: 48,
                                        height: 48,
                                        borderRadius: 2,
                                        bgcolor: 'rgba(102, 126, 234, 0.1)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        mb: 2
                                    }}
                                >
                                    <Typography sx={{ fontSize: '1.5rem' }}>📄</Typography>
                                </Box>
                                <Typography variant="h3" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
                                    {user?.upload_count || 0}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    试卷上传
                                </Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={6} md={3}>
                            <Box
                                sx={{
                                    bgcolor: 'white',
                                    borderRadius: 2,
                                    p: 3,
                                    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                                    transition: 'all 0.3s',
                                    '&:hover': {
                                        boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
                                        transform: 'translateY(-4px)'
                                    }
                                }}
                            >
                                <Box
                                    sx={{
                                        width: 48,
                                        height: 48,
                                        borderRadius: 2,
                                        bgcolor: 'rgba(245, 87, 108, 0.1)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        mb: 2
                                    }}
                                >
                                    <Typography sx={{ fontSize: '1.5rem' }}>⬇️</Typography>
                                </Box>
                                <Typography variant="h3" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
                                    {user?.paper_downloaded_count || 0}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    被下载次数
                                </Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={6} md={3}>
                            <Box
                                sx={{
                                    bgcolor: 'white',
                                    borderRadius: 2,
                                    p: 3,
                                    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                                    transition: 'all 0.3s',
                                    '&:hover': {
                                        boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
                                        transform: 'translateY(-4px)'
                                    }
                                }}
                            >
                                <Box
                                    sx={{
                                        width: 48,
                                        height: 48,
                                        borderRadius: 2,
                                        bgcolor: 'rgba(79, 172, 254, 0.1)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        mb: 2
                                    }}
                                >
                                    <Typography sx={{ fontSize: '1.5rem' }}>⭐</Typography>
                                </Box>
                                <Typography variant="h3" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
                                    {user?.download_count || 0}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    下载次数
                                </Typography>
                            </Box>
                        </Grid>
                    </Grid>

                    {/* 编辑信息表单 */}
                    <MainCard
                        title={
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                <Box
                                    sx={{
                                        width: 40,
                                        height: 40,
                                        borderRadius: 2,
                                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '1.2rem'
                                    }}
                                >
                                    ✏️
                                </Box>
                                <Typography variant="h4" sx={{ fontWeight: 600 }}>
                                    编辑个人信息
                                </Typography>
                            </Box>
                        }
                        sx={{
                            boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
                        }}
                    >
                        <Formik
                            initialValues={{
                                nickname: user.nickname || '',
                                email: user.email || '',
                                phone: user.phone || '',
                                username: user.username || ''
                            }}
                            validationSchema={Yup.object().shape({
                                nickname: Yup.string().max(50, '昵称不能超过50个字符'),
                                phone: Yup.string().matches(/^1[3-9]\d{9}$/, '请输入有效的手机号').nullable()
                            })}
                            onSubmit={handleUpdateProfile}
                        >
                            {({ errors, handleBlur, handleChange, handleSubmit, isSubmitting, touched, values }) => (
                                <form noValidate onSubmit={handleSubmit}>
                                    <Grid container spacing={3}>
                                        {/* 左列 */}
                                        <Grid item xs={12} md={6}>
                                            <Stack spacing={3}>
                                                <Box>
                                                    <OutlinedInput
                                                        id="nickname-profile"
                                                        type="text"
                                                        value={values.nickname}
                                                        name="nickname"
                                                        onBlur={handleBlur}
                                                        onChange={handleChange}
                                                        placeholder="昵称"
                                                        fullWidth
                                                        startAdornment={
                                                            <InputAdornment position="start">
                                                                <Box sx={{ fontSize: '1.2rem' }}>👤</Box>
                                                            </InputAdornment>
                                                        }
                                                        error={Boolean(touched.nickname && errors.nickname)}
                                                        sx={{
                                                            borderRadius: 2,
                                                            '&:hover .MuiOutlinedInput-notchedOutline': {
                                                                borderColor: '#667eea'
                                                            },
                                                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                                                borderColor: '#667eea',
                                                                borderWidth: 2
                                                            }
                                                        }}
                                                    />
                                                    {touched.nickname && errors.nickname && (
                                                        <FormHelperText error sx={{ ml: 1 }}>
                                                            {errors.nickname}
                                                        </FormHelperText>
                                                    )}
                                                </Box>

                                                <Box>
                                                    <OutlinedInput
                                                        id="phone-profile"
                                                        type="text"
                                                        value={values.phone}
                                                        name="phone"
                                                        onBlur={handleBlur}
                                                        onChange={handleChange}
                                                        placeholder="手机号"
                                                        fullWidth
                                                        startAdornment={
                                                            <InputAdornment position="start">
                                                                <Box sx={{ fontSize: '1.2rem' }}>📱</Box>
                                                            </InputAdornment>
                                                        }
                                                        error={Boolean(touched.phone && errors.phone)}
                                                        sx={{
                                                            borderRadius: 2,
                                                            '&:hover .MuiOutlinedInput-notchedOutline': {
                                                                borderColor: '#667eea'
                                                            },
                                                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                                                borderColor: '#667eea',
                                                                borderWidth: 2
                                                            }
                                                        }}
                                                    />
                                                    {touched.phone && errors.phone && (
                                                        <FormHelperText error sx={{ ml: 1 }}>
                                                            {errors.phone}
                                                        </FormHelperText>
                                                    )}
                                                </Box>
                                            </Stack>
                                        </Grid>

                                        {/* 右列 */}
                                        <Grid item xs={12} md={6}>
                                            <Stack spacing={3}>
                                                <Box>
                                                    <OutlinedInput
                                                        id="email-profile"
                                                        type="email"
                                                        value={values.email}
                                                        name="email"
                                                        disabled
                                                        fullWidth
                                                        startAdornment={
                                                            <InputAdornment position="start">
                                                                <Box sx={{ fontSize: '1.2rem' }}>📧</Box>
                                                            </InputAdornment>
                                                        }
                                                        placeholder="邮箱地址"
                                                        sx={{
                                                            bgcolor: 'action.hover',
                                                            borderRadius: 2,
                                                            '& .MuiOutlinedInput-notchedOutline': {
                                                                borderColor: 'divider'
                                                            }
                                                        }}
                                                    />
                                                    <Typography variant="caption" color="text.secondary" sx={{ ml: 1, mt: 0.5, display: 'block' }}>
                                                        邮箱不可修改
                                                    </Typography>
                                                </Box>

                                                <Box>
                                                    <OutlinedInput
                                                        id="username-profile"
                                                        type="text"
                                                        value={values.username || '未设置'}
                                                        name="username"
                                                        disabled
                                                        fullWidth
                                                        startAdornment={
                                                            <InputAdornment position="start">
                                                                <Box sx={{ fontSize: '1.2rem' }}>🆔</Box>
                                                            </InputAdornment>
                                                        }
                                                        placeholder="用户名"
                                                        sx={{
                                                            bgcolor: 'action.hover',
                                                            borderRadius: 2,
                                                            '& .MuiOutlinedInput-notchedOutline': {
                                                                borderColor: 'divider'
                                                            }
                                                        }}
                                                    />
                                                    <Typography variant="caption" color="text.secondary" sx={{ ml: 1, mt: 0.5, display: 'block' }}>
                                                        用户名不可修改
                                                    </Typography>
                                                </Box>
                                            </Stack>
                                        </Grid>

                                        {/* 底部按钮区 */}
                                        <Grid item xs={12}>
                                            <Divider sx={{ my: 2 }} />
                                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                                                <Button
                                                    variant="outlined"
                                                    onClick={() => setPasswordDialogOpen(true)}
                                                    sx={{
                                                        px: 3,
                                                        py: 1.2,
                                                        fontSize: '0.95rem',
                                                        fontWeight: 600,
                                                        borderWidth: 2,
                                                        borderColor: '#f5576c',
                                                        color: '#f5576c',
                                                        borderRadius: 2,
                                                        '&:hover': {
                                                            borderWidth: 2,
                                                            borderColor: '#e04858',
                                                            bgcolor: 'rgba(245, 87, 108, 0.05)',
                                                            transform: 'translateY(-2px)'
                                                        }
                                                    }}
                                                >
                                                    🔐 修改密码
                                                </Button>
                                                <AnimateButton>
                                                    <Button
                                                        disableElevation
                                                        disabled={isSubmitting}
                                                        type="submit"
                                                        variant="contained"
                                                        sx={{
                                                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                                            px: 4,
                                                            py: 1.2,
                                                            fontSize: '0.95rem',
                                                            fontWeight: 600,
                                                            borderRadius: 2,
                                                            '&:hover': {
                                                                background: 'linear-gradient(135deg, #5568d3 0%, #6a3f8f 100%)',
                                                                transform: 'translateY(-2px)',
                                                                boxShadow: '0 6px 20px rgba(102, 126, 234, 0.4)'
                                                            }
                                                        }}
                                                    >
                                                        💾 保存修改
                                                    </Button>
                                                </AnimateButton>
                                            </Box>
                                        </Grid>
                                    </Grid>
                                </form>
                            )}
                        </Formik>
                    </MainCard>
                </Stack>
            </Grid>
        </Grid>

        {/* 修改密码对话框 */}
        <Dialog
                open={passwordDialogOpen}
                onClose={() => setPasswordDialogOpen(false)}
                maxWidth="sm"
                fullWidth
                PaperProps={{
                    sx: {
                        borderRadius: 3,
                        boxShadow: '0 8px 32px rgba(0,0,0,0.12)'
                    }
                }}
            >
                <DialogTitle
                    sx={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: 'white',
                        py: 3,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.5
                    }}
                >
                    <Box
                        sx={{
                            width: 40,
                            height: 40,
                            borderRadius: 2,
                            bgcolor: 'rgba(255, 255, 255, 0.2)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}
                    >
                        🔐
                    </Box>
                    <Typography variant="h4" sx={{ fontWeight: 600 }}>
                        修改密码
                    </Typography>
                </DialogTitle>
                <Formik
                    initialValues={{
                        oldPassword: '',
                        newPassword: '',
                        confirmPassword: '',
                        submit: null
                    }}
                    validationSchema={Yup.object().shape({
                        oldPassword: Yup.string().required('请输入当前密码'),
                        newPassword: Yup.string()
                            .min(6, '密码至少6个字符')
                            .max(32, '密码不能超过32个字符')
                            .required('请输入新密码'),
                        confirmPassword: Yup.string()
                            .oneOf([Yup.ref('newPassword'), null], '两次密码输入不一致')
                            .required('请确认新密码')
                    })}
                    onSubmit={handleChangePassword}
                >
                    {({ errors, handleBlur, handleChange, handleSubmit, isSubmitting, touched, values }) => (
                        <form noValidate onSubmit={handleSubmit}>
                            <DialogContent>
                                <Stack spacing={3}>
                                    <Stack spacing={1}>
                                        <InputLabel htmlFor="old-password">当前密码</InputLabel>
                                        <OutlinedInput
                                            id="old-password"
                                            type={showOldPassword ? 'text' : 'password'}
                                            value={values.oldPassword}
                                            name="oldPassword"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            placeholder="请输入当前密码"
                                            fullWidth
                                            error={Boolean(touched.oldPassword && errors.oldPassword)}
                                            endAdornment={
                                                <InputAdornment position="end">
                                                    <IconButton
                                                        onClick={() => setShowOldPassword(!showOldPassword)}
                                                        edge="end"
                                                    >
                                                        {showOldPassword ? <EyeOutlined /> : <EyeInvisibleOutlined />}
                                                    </IconButton>
                                                </InputAdornment>
                                            }
                                        />
                                        {touched.oldPassword && errors.oldPassword && (
                                            <FormHelperText error>
                                                {errors.oldPassword}
                                            </FormHelperText>
                                        )}
                                    </Stack>

                                    <Stack spacing={1}>
                                        <InputLabel htmlFor="new-password">新密码</InputLabel>
                                        <OutlinedInput
                                            id="new-password"
                                            type={showNewPassword ? 'text' : 'password'}
                                            value={values.newPassword}
                                            name="newPassword"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            placeholder="请输入新密码"
                                            fullWidth
                                            error={Boolean(touched.newPassword && errors.newPassword)}
                                            endAdornment={
                                                <InputAdornment position="end">
                                                    <IconButton
                                                        onClick={() => setShowNewPassword(!showNewPassword)}
                                                        edge="end"
                                                    >
                                                        {showNewPassword ? <EyeOutlined /> : <EyeInvisibleOutlined />}
                                                    </IconButton>
                                                </InputAdornment>
                                            }
                                        />
                                        {touched.newPassword && errors.newPassword && (
                                            <FormHelperText error>
                                                {errors.newPassword}
                                            </FormHelperText>
                                        )}
                                    </Stack>

                                    <Stack spacing={1}>
                                        <InputLabel htmlFor="confirm-password">确认新密码</InputLabel>
                                        <OutlinedInput
                                            id="confirm-password"
                                            type={showConfirmPassword ? 'text' : 'password'}
                                            value={values.confirmPassword}
                                            name="confirmPassword"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            placeholder="请再次输入新密码"
                                            fullWidth
                                            error={Boolean(touched.confirmPassword && errors.confirmPassword)}
                                            endAdornment={
                                                <InputAdornment position="end">
                                                    <IconButton
                                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                        edge="end"
                                                    >
                                                        {showConfirmPassword ? <EyeOutlined /> : <EyeInvisibleOutlined />}
                                                    </IconButton>
                                                </InputAdornment>
                                            }
                                        />
                                        {touched.confirmPassword && errors.confirmPassword && (
                                            <FormHelperText error>
                                                {errors.confirmPassword}
                                            </FormHelperText>
                                        )}
                                    </Stack>

                                    {errors.submit && (
                                        <Alert severity="error">{errors.submit}</Alert>
                                    )}
                                </Stack>
                            </DialogContent>
                            <DialogActions sx={{ p: 3, gap: 2 }}>
                                <Button
                                    onClick={() => setPasswordDialogOpen(false)}
                                    sx={{
                                        px: 3,
                                        py: 1,
                                        fontSize: '0.95rem',
                                        color: 'text.secondary'
                                    }}
                                >
                                    取消
                                </Button>
                                <Button
                                    type="submit"
                                    variant="contained"
                                    disabled={isSubmitting}
                                    sx={{
                                        px: 4,
                                        py: 1,
                                        fontSize: '0.95rem',
                                        fontWeight: 600,
                                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                        '&:hover': {
                                            background: 'linear-gradient(135deg, #5568d3 0%, #6a3f8f 100%)',
                                            boxShadow: '0 4px 12px rgba(102, 126, 234, 0.4)'
                                        }
                                    }}
                                >
                                    ✓ 确认修改
                                </Button>
                            </DialogActions>
                        </form>
                    )}
                </Formik>
            </Dialog>

            {/* 提示消息 */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
            >
                <Alert
                    onClose={() => setSnackbar({ ...snackbar, open: false })}
                    severity={snackbar.severity}
                    sx={{ width: '100%' }}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </>
    );
}
