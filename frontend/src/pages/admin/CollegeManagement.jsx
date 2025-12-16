import { useState, useEffect } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Grid from '@mui/material/Grid';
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
import TextField from '@mui/material/TextField';
import FormHelperText from '@mui/material/FormHelperText';

// third-party
import * as Yup from 'yup';
import { Formik } from 'formik';

// project imports
import MainCard from 'components/MainCard';
import AnimateButton from 'components/@extended/AnimateButton';
import collegeApi from 'api/college';

// assets
import EditOutlined from '@ant-design/icons/EditOutlined';
import DeleteOutlined from '@ant-design/icons/DeleteOutlined';
import PlusOutlined from '@ant-design/icons/PlusOutlined';

export default function CollegeManagement() {
    const [colleges, setColleges] = useState([]);
    const [loading, setLoading] = useState(true);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingCollege, setEditingCollege] = useState(null);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

    useEffect(() => {
        fetchColleges();
    }, []);

    const fetchColleges = async () => {
        try {
            const response = await collegeApi.getColleges();
            setColleges(response.data);
        } catch (err) {
            console.error('Failed to fetch colleges:', err);
            setSnackbar({ open: true, message: '获取学院列表失败', severity: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = () => {
        setEditingCollege(null);
        setDialogOpen(true);
    };

    const handleEdit = (college) => {
        setEditingCollege(college);
        setDialogOpen(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('确定要删除这个学院吗？删除后该学院下的所有专业也会被删除！')) {
            return;
        }

        try {
            await collegeApi.deleteCollege(id);
            setSnackbar({ open: true, message: '删除成功', severity: 'success' });
            fetchColleges();
        } catch (err) {
            setSnackbar({ open: true, message: err.detail || '删除失败', severity: 'error' });
        }
    };

    const handleSubmit = async (values, { setSubmitting, setErrors }) => {
        try {
            if (editingCollege) {
                await collegeApi.updateCollege(editingCollege.id, values);
                setSnackbar({ open: true, message: '更新成功', severity: 'success' });
            } else {
                await collegeApi.createCollege(values);
                setSnackbar({ open: true, message: '创建成功', severity: 'success' });
            }
            setDialogOpen(false);
            fetchColleges();
        } catch (err) {
            setErrors({ submit: err.detail || '操作失败' });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <>
            <MainCard
                title={
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="h4">学院管理</Typography>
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
                            添加学院
                        </Button>
                    </Box>
                }
            >
                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>ID</TableCell>
                                <TableCell>学院名称</TableCell>
                                <TableCell>学院代码</TableCell>
                                <TableCell>专业数量</TableCell>
                                <TableCell>排序</TableCell>
                                <TableCell>状态</TableCell>
                                <TableCell align="center">操作</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {colleges.map((college) => (
                                <TableRow key={college.id} hover>
                                    <TableCell>{college.id}</TableCell>
                                    <TableCell>
                                        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                                            {college.name}
                                        </Typography>
                                    </TableCell>
                                    <TableCell>{college.code || '-'}</TableCell>
                                    <TableCell>
                                        <Chip
                                            label={`${college.majors?.length || 0} 个专业`}
                                            size="small"
                                            color="primary"
                                            variant="outlined"
                                        />
                                    </TableCell>
                                    <TableCell>{college.sort_order}</TableCell>
                                    <TableCell>
                                        <Chip
                                            label={college.status === 'active' ? '启用' : '禁用'}
                                            size="small"
                                            color={college.status === 'active' ? 'success' : 'default'}
                                        />
                                    </TableCell>
                                    <TableCell align="center">
                                        <Stack direction="row" spacing={1} justifyContent="center">
                                            <IconButton
                                                color="primary"
                                                size="small"
                                                onClick={() => handleEdit(college)}
                                            >
                                                <EditOutlined />
                                            </IconButton>
                                            <IconButton
                                                color="error"
                                                size="small"
                                                onClick={() => handleDelete(college.id)}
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

                {colleges.length === 0 && !loading && (
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                        <Typography color="text.secondary">暂无学院数据</Typography>
                    </Box>
                )}
            </MainCard>

            {/* 添加/编辑对话框 */}
            <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>{editingCollege ? '编辑学院' : '添加学院'}</DialogTitle>
                <Formik
                    initialValues={{
                        name: editingCollege?.name || '',
                        code: editingCollege?.code || '',
                        description: editingCollege?.description || '',
                        sort_order: editingCollege?.sort_order || 0,
                        status: editingCollege?.status || 'active',
                        submit: null
                    }}
                    validationSchema={Yup.object().shape({
                        name: Yup.string().required('请输入学院名称').max(100, '学院名称不能超过100个字符'),
                        code: Yup.string().max(50, '学院代码不能超过50个字符'),
                        sort_order: Yup.number().min(0, '排序不能为负数')
                    })}
                    onSubmit={handleSubmit}
                >
                    {({ errors, handleBlur, handleChange, handleSubmit, isSubmitting, touched, values }) => (
                        <form noValidate onSubmit={handleSubmit}>
                            <DialogContent>
                                <Stack spacing={3}>
                                    <Box>
                                        <InputLabel htmlFor="name">学院名称 *</InputLabel>
                                        <OutlinedInput
                                            id="name"
                                            type="text"
                                            value={values.name}
                                            name="name"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            placeholder="请输入学院名称"
                                            fullWidth
                                            error={Boolean(touched.name && errors.name)}
                                        />
                                        {touched.name && errors.name && (
                                            <FormHelperText error>{errors.name}</FormHelperText>
                                        )}
                                    </Box>

                                    <Box>
                                        <InputLabel htmlFor="code">学院代码</InputLabel>
                                        <OutlinedInput
                                            id="code"
                                            type="text"
                                            value={values.code}
                                            name="code"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            placeholder="请输入学院代码"
                                            fullWidth
                                        />
                                    </Box>

                                    <Box>
                                        <InputLabel htmlFor="description">学院简介</InputLabel>
                                        <TextField
                                            id="description"
                                            value={values.description}
                                            name="description"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            placeholder="请输入学院简介"
                                            fullWidth
                                            multiline
                                            rows={3}
                                        />
                                    </Box>

                                    <Box>
                                        <InputLabel htmlFor="sort_order">排序</InputLabel>
                                        <OutlinedInput
                                            id="sort_order"
                                            type="number"
                                            value={values.sort_order}
                                            name="sort_order"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            fullWidth
                                        />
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
                                        {editingCollege ? '更新' : '创建'}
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
