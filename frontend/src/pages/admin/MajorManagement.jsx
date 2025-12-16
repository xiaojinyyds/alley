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
import TextField from '@mui/material/TextField';
import FormHelperText from '@mui/material/FormHelperText';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';

// third-party
import * as Yup from 'yup';
import { Formik } from 'formik';

// project imports
import MainCard from 'components/MainCard';
import AnimateButton from 'components/@extended/AnimateButton';
import majorApi from 'api/major';
import collegeApi from 'api/college';

// assets
import EditOutlined from '@ant-design/icons/EditOutlined';
import DeleteOutlined from '@ant-design/icons/DeleteOutlined';
import PlusOutlined from '@ant-design/icons/PlusOutlined';

export default function MajorManagement() {
    const [majors, setMajors] = useState([]);
    const [colleges, setColleges] = useState([]);
    const [loading, setLoading] = useState(true);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingMajor, setEditingMajor] = useState(null);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [majorsRes, collegesRes] = await Promise.all([
                majorApi.getMajors(),
                collegeApi.getColleges()
            ]);
            setMajors(majorsRes.data);
            setColleges(collegesRes.data);
        } catch (err) {
            console.error('Failed to fetch data:', err);
            setSnackbar({ open: true, message: '获取数据失败', severity: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = () => {
        setEditingMajor(null);
        setDialogOpen(true);
    };

    const handleEdit = (major) => {
        setEditingMajor(major);
        setDialogOpen(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('确定要删除这个专业吗？')) {
            return;
        }

        try {
            await majorApi.deleteMajor(id);
            setSnackbar({ open: true, message: '删除成功', severity: 'success' });
            fetchData();
        } catch (err) {
            setSnackbar({ open: true, message: err.detail || '删除失败', severity: 'error' });
        }
    };

    const handleSubmit = async (values, { setSubmitting, setErrors }) => {
        try {
            if (editingMajor) {
                await majorApi.updateMajor(editingMajor.id, values);
                setSnackbar({ open: true, message: '更新成功', severity: 'success' });
            } else {
                await majorApi.createMajor(values);
                setSnackbar({ open: true, message: '创建成功', severity: 'success' });
            }
            setDialogOpen(false);
            fetchData();
        } catch (err) {
            setErrors({ submit: err.detail || '操作失败' });
        } finally {
            setSubmitting(false);
        }
    };

    const getCollegeName = (collegeId) => {
        const college = colleges.find(c => c.id === collegeId);
        return college?.name || '-';
    };

    return (
        <>
            <MainCard
                title={
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="h4">专业管理</Typography>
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
                            添加专业
                        </Button>
                    </Box>
                }
            >
                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>ID</TableCell>
                                <TableCell>专业名称</TableCell>
                                <TableCell>专业代码</TableCell>
                                <TableCell>所属学院</TableCell>
                                <TableCell>排序</TableCell>
                                <TableCell>状态</TableCell>
                                <TableCell align="center">操作</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {majors.map((major) => (
                                <TableRow key={major.id} hover>
                                    <TableCell>{major.id}</TableCell>
                                    <TableCell>
                                        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                                            {major.name}
                                        </Typography>
                                    </TableCell>
                                    <TableCell>{major.code || '-'}</TableCell>
                                    <TableCell>
                                        <Chip
                                            label={getCollegeName(major.college_id)}
                                            size="small"
                                            color="primary"
                                            variant="outlined"
                                        />
                                    </TableCell>
                                    <TableCell>{major.sort_order}</TableCell>
                                    <TableCell>
                                        <Chip
                                            label={major.status === 'active' ? '启用' : '禁用'}
                                            size="small"
                                            color={major.status === 'active' ? 'success' : 'default'}
                                        />
                                    </TableCell>
                                    <TableCell align="center">
                                        <Stack direction="row" spacing={1} justifyContent="center">
                                            <IconButton
                                                color="primary"
                                                size="small"
                                                onClick={() => handleEdit(major)}
                                            >
                                                <EditOutlined />
                                            </IconButton>
                                            <IconButton
                                                color="error"
                                                size="small"
                                                onClick={() => handleDelete(major.id)}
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

                {majors.length === 0 && !loading && (
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                        <Typography color="text.secondary">暂无专业数据</Typography>
                    </Box>
                )}
            </MainCard>

            {/* 添加/编辑对话框 */}
            <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>{editingMajor ? '编辑专业' : '添加专业'}</DialogTitle>
                <Formik
                    initialValues={{
                        college_id: editingMajor?.college_id || '',
                        name: editingMajor?.name || '',
                        code: editingMajor?.code || '',
                        description: editingMajor?.description || '',
                        sort_order: editingMajor?.sort_order || 0,
                        status: editingMajor?.status || 'active',
                        submit: null
                    }}
                    validationSchema={Yup.object().shape({
                        college_id: Yup.number().required('请选择所属学院'),
                        name: Yup.string().required('请输入专业名称').max(100, '专业名称不能超过100个字符'),
                        code: Yup.string().max(50, '专业代码不能超过50个字符'),
                        sort_order: Yup.number().min(0, '排序不能为负数')
                    })}
                    onSubmit={handleSubmit}
                >
                    {({ errors, handleBlur, handleChange, handleSubmit, isSubmitting, touched, values }) => (
                        <form noValidate onSubmit={handleSubmit}>
                            <DialogContent>
                                <Stack spacing={3}>
                                    <Box>
                                        <InputLabel htmlFor="college_id">所属学院 *</InputLabel>
                                        <Select
                                            id="college_id"
                                            value={values.college_id}
                                            name="college_id"
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                            fullWidth
                                            error={Boolean(touched.college_id && errors.college_id)}
                                        >
                                            <MenuItem value="">请选择学院</MenuItem>
                                            {colleges.map((college) => (
                                                <MenuItem key={college.id} value={college.id}>
                                                    {college.name}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                        {touched.college_id && errors.college_id && (
                                            <FormHelperText error>{errors.college_id}</FormHelperText>
                                        )}
                                    </Box>

                                    <Box>
                                        <InputLabel htmlFor="name">专业名称 *</InputLabel>
                                        <OutlinedInput
                                            id="name"
                                            type="text"
                                            value={values.name}
                                            name="name"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            placeholder="请输入专业名称"
                                            fullWidth
                                            error={Boolean(touched.name && errors.name)}
                                        />
                                        {touched.name && errors.name && (
                                            <FormHelperText error>{errors.name}</FormHelperText>
                                        )}
                                    </Box>

                                    <Box>
                                        <InputLabel htmlFor="code">专业代码</InputLabel>
                                        <OutlinedInput
                                            id="code"
                                            type="text"
                                            value={values.code}
                                            name="code"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            placeholder="请输入专业代码"
                                            fullWidth
                                        />
                                    </Box>

                                    <Box>
                                        <InputLabel htmlFor="description">专业简介</InputLabel>
                                        <TextField
                                            id="description"
                                            value={values.description}
                                            name="description"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            placeholder="请输入专业简介"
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
                                        {editingMajor ? '更新' : '创建'}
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
