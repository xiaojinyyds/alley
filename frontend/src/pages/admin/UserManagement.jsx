import { useState, useEffect } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import IconButton from '@mui/material/IconButton';
import InputLabel from '@mui/material/InputLabel';
import OutlinedInput from '@mui/material/OutlinedInput';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import FormHelperText from '@mui/material/FormHelperText';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import InputAdornment from '@mui/material/InputAdornment';

// third-party
import * as Yup from 'yup';
import { Formik } from 'formik';

// project imports
import MainCard from 'components/MainCard';
import AnimateButton from 'components/@extended/AnimateButton';
import adminApi from 'api/admin';
import { formatDate } from 'utils/format';

// assets
import EditOutlined from '@ant-design/icons/EditOutlined';
import DeleteOutlined from '@ant-design/icons/DeleteOutlined';
import PlusOutlined from '@ant-design/icons/PlusOutlined';
import EyeOutlined from '@ant-design/icons/EyeOutlined';
import EyeInvisibleOutlined from '@ant-design/icons/EyeInvisibleOutlined';

export default function UserManagement() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [showPassword, setShowPassword] = useState(false);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const response = await adminApi.getUsers();
            setUsers(response.data);
        } catch (err) {
            console.error('Failed to fetch users:', err);
            setSnackbar({ open: true, message: '获取用户列表失败', severity: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = () => {
        setEditingUser(null);
        setDialogOpen(true);
    };

    const handleEdit = (user) => {
        setEditingUser(user);
        setDialogOpen(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('确定要删除这个用户吗？此操作不可恢复！')) {
            return;
        }

        try {
            await adminApi.deleteUser(id);
            setSnackbar({ open: true, message: '删除成功', severity: 'success' });
            fetchUsers();
        } catch (err) {
            setSnackbar({ open: true, message: err.detail || '删除失败', severity: 'error' });
        }
    };

    const handleSubmit = async (values, { setSubmitting, setErrors }) => {
        try {
            if (editingUser) {
                // 更新用户时，如果密码为空则不更新密码
                const updateData = { ...values };
                if (!updateData.password) {
                    delete updateData.password;
                }
                await adminApi.updateUser(editingUser.id, updateData);
                setSnackbar({ open: true, message: '更新成功', severity: 'success' });
            } else {
                await adminApi.createUser(values);
                setSnackbar({ open: true, message: '创建成功', severity: 'success' });
            }
            setDialogOpen(false);
            fetchUsers();
        } catch (err) {
            setErrors({ submit: err.detail || '操作失败' });
        } finally {
            setSubmitting(false);
        }
    };

    const getRoleName = (role) => {
        return role === 'admin' ? '管理员' : '普通用户';
    };

    const getStatusName = (status) => {
        return status === 'active' ? '正常' : '禁用';
    };

    return (
        <>
            <MainCard
                title={
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="h4">用户管理</Typography>
                        <Button
                            variant="contained"
                            startIcon={<PlusOutlined />}
                            onClick={handleCreate}
                            sx={{
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                '&:hover': {
                                    background: 'linear-gradient(135deg, #5568d3 0%, #6a3f8f 100%)'
                                }
                            }}
                        >
                            添加用户
                        </Button>
                    </Box>
                }
            >
                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>ID</TableCell>
                                <TableCell>邮箱</TableCell>
                                <TableCell>昵称</TableCell>
                                <TableCell>用户名</TableCell>
                                <TableCell>角色</TableCell>
                                <TableCell>状态</TableCell>
                                <TableCell>注册时间</TableCell>
                                <TableCell>最后登录</TableCell>
                                <TableCell align="center">操作</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {users.map((user) => (
                                <TableRow key={user.id} hover>
                                    <TableCell>{user.id}</TableCell>
                                    <TableCell>
                                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                            {user.email}
                                        </Typography>
                                    </TableCell>
                                    <TableCell>{user.nickname || '-'}</TableCell>
                                    <TableCell>{user.username || '-'}</TableCell>
                                    <TableCell>
                                        <Chip
                                            label={getRoleName(user.role)}
                                            size="small"
                                            color={user.role === 'admin' ? 'primary' : 'default'}
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            label={getStatusName(user.status)}
                                            size="small"
                                            color={user.status === 'active' ? 'success' : 'error'}
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2" color="text.secondary">
                                            {formatDate(user.created_at)}
                                        </Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2" color="text.secondary">
                                            {formatDate(user.last_login_at)}
                                        </Typography>
                                    </TableCell>
                                    <TableCell align="center">
                                        <Stack direction="row" spacing={1} justifyContent="center">
                                            <IconButton
                                                color="primary"
                                                size="small"
                                                onClick={() => handleEdit(user)}
                                            >
                                                <EditOutlined />
                                            </IconButton>
                                            <IconButton
                                                color="error"
                                                size="small"
                                                onClick={() => handleDelete(user.id)}
                                            >
                                                <DeleteOutlined />
                                            </IconButton>
                                        </Stack>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>

                {users.length === 0 && !loading && (
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                        <Typography color="text.secondary">暂无用户数据</Typography>
                    </Box>
                )}
            </MainCard>

            {/* 添加/编辑对话框 */}
            <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>{editingUser ? '编辑用户' : '添加用户'}</DialogTitle>
                <Formik
                    initialValues={{
                        email: editingUser?.email || '',
                        nickname: editingUser?.nickname || '',
                        password: '',
                        role: editingUser?.role || 'user',
                        status: editingUser?.status || 'active',
                        submit: null
                    }}
                    validationSchema={Yup.object().shape({
                        email: Yup.string().email('请输入有效的邮箱').required('请输入邮箱'),
                        nickname: Yup.string().required('请输入昵称').max(50, '昵称不能超过50个字符'),
                        password: editingUser
                            ? Yup.string().min(6, '密码至少6个字符').max(32, '密码不能超过32个字符')
                            : Yup.string().required('请输入密码').min(6, '密码至少6个字符').max(32, '密码不能超过32个字符')
                    })}
                    onSubmit={handleSubmit}
                >
                    {({ errors, handleBlur, handleChange, handleSubmit, isSubmitting, touched, values }) => (
                        <form noValidate onSubmit={handleSubmit}>
                            <DialogContent>
                                <Stack spacing={3}>
                                    <Box>
                                        <InputLabel htmlFor="email">邮箱 *</InputLabel>
                                        <OutlinedInput
                                            id="email"
                                            type="email"
                                            value={values.email}
                                            name="email"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            placeholder="请输入邮箱"
                                            fullWidth
                                            disabled={!!editingUser}
                                            error={Boolean(touched.email && errors.email)}
                                        />
                                        {touched.email && errors.email && (
                                            <FormHelperText error>{errors.email}</FormHelperText>
                                        )}
                                    </Box>

                                    <Box>
                                        <InputLabel htmlFor="nickname">昵称 *</InputLabel>
                                        <OutlinedInput
                                            id="nickname"
                                            type="text"
                                            value={values.nickname}
                                            name="nickname"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            placeholder="请输入昵称"
                                            fullWidth
                                            error={Boolean(touched.nickname && errors.nickname)}
                                        />
                                        {touched.nickname && errors.nickname && (
                                            <FormHelperText error>{errors.nickname}</FormHelperText>
                                        )}
                                    </Box>

                                    <Box>
                                        <InputLabel htmlFor="password">
                                            密码 {editingUser ? '(留空则不修改)' : '*'}
                                        </InputLabel>
                                        <OutlinedInput
                                            id="password"
                                            type={showPassword ? 'text' : 'password'}
                                            value={values.password}
                                            name="password"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            placeholder={editingUser ? '留空则不修改密码' : '请输入密码'}
                                            fullWidth
                                            error={Boolean(touched.password && errors.password)}
                                            endAdornment={
                                                <InputAdornment position="end">
                                                    <IconButton
                                                        onClick={() => setShowPassword(!showPassword)}
                                                        edge="end"
                                                    >
                                                        {showPassword ? <EyeOutlined /> : <EyeInvisibleOutlined />}
                                                    </IconButton>
                                                </InputAdornment>
                                            }
                                        />
                                        {touched.password && errors.password && (
                                            <FormHelperText error>{errors.password}</FormHelperText>
                                        )}
                                    </Box>

                                    <Box>
                                        <InputLabel htmlFor="role">角色</InputLabel>
                                        <Select
                                            id="role"
                                            value={values.role}
                                            name="role"
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                            fullWidth
                                        >
                                            <MenuItem value="user">普通用户</MenuItem>
                                            <MenuItem value="admin">管理员</MenuItem>
                                        </Select>
                                    </Box>

                                    <Box>
                                        <InputLabel htmlFor="status">状态</InputLabel>
                                        <Select
                                            id="status"
                                            value={values.status}
                                            name="status"
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                            fullWidth
                                        >
                                            <MenuItem value="active">正常</MenuItem>
                                            <MenuItem value="disabled">禁用</MenuItem>
                                        </Select>
                                    </Box>

                                    {errors.submit && (
                                        <Alert severity="error">{errors.submit}</Alert>
                                    )}
                                </Stack>
                            </DialogContent>
                            <DialogActions sx={{ p: 3 }}>
                                <Button onClick={() => setDialogOpen(false)}>取消</Button>
                                <AnimateButton>
                                    <Button
                                        type="submit"
                                        variant="contained"
                                        disabled={isSubmitting}
                                        sx={{
                                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                            '&:hover': {
                                                background: 'linear-gradient(135deg, #5568d3 0%, #6a3f8f 100%)'
                                            }
                                        }}
                                    >
                                        {editingUser ? '更新' : '创建'}
                                    </Button>
                                </AnimateButton>
                            </DialogActions>
                        </form>
                    )}
                </Formik>
            </Dialog>

            {/* 提示消息 */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={3000}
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
