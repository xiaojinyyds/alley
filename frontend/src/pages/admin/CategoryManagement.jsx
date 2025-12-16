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
import TextField from '@mui/material/TextField';

// third-party
import * as Yup from 'yup';
import { Formik } from 'formik';

// project imports
import MainCard from 'components/MainCard';
import AnimateButton from 'components/@extended/AnimateButton';
import categoryApi from 'api/category';
import { formatDate } from 'utils/format';

// assets
import EditOutlined from '@ant-design/icons/EditOutlined';
import DeleteOutlined from '@ant-design/icons/DeleteOutlined';
import PlusOutlined from '@ant-design/icons/PlusOutlined';
import FolderOutlined from '@ant-design/icons/FolderOutlined';
import FileOutlined from '@ant-design/icons/FileOutlined';

export default function CategoryManagement() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const response = await categoryApi.getCategories();
            setCategories(response.data);
        } catch (err) {
            console.error('Failed to fetch categories:', err);
            setSnackbar({ open: true, message: '获取分类列表失败', severity: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = () => {
        setEditingCategory(null);
        setDialogOpen(true);
    };

    const handleEdit = (category) => {
        setEditingCategory(category);
        setDialogOpen(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('确定要删除这个分类吗？此操作不可恢复！')) {
            return;
        }

        try {
            await categoryApi.deleteCategory(id);
            setSnackbar({ open: true, message: '删除成功', severity: 'success' });
            fetchCategories();
        } catch (err) {
            setSnackbar({ open: true, message: err.detail || '删除失败', severity: 'error' });
        }
    };

    const handleSubmit = async (values, { setSubmitting, setErrors }) => {
        try {
            if (editingCategory) {
                await categoryApi.updateCategory(editingCategory.id, values);
                setSnackbar({ open: true, message: '更新成功', severity: 'success' });
            } else {
                await categoryApi.createCategory(values);
                setSnackbar({ open: true, message: '创建成功', severity: 'success' });
            }
            setDialogOpen(false);
            fetchCategories();
        } catch (err) {
            setErrors({ submit: err.detail || '操作失败' });
        } finally {
            setSubmitting(false);
        }
    };

    const getStatusName = (status) => {
        return status === 'active' ? '启用' : '禁用';
    };

    const getLevelName = (level) => {
        return level === 1 ? '一级分类' : '二级分类';
    };

    const getParentName = (parentId) => {
        if (!parentId) return '-';
        const parent = categories.find(c => c.id === parentId);
        return parent ? parent.name : '-';
    };

    // 获取一级分类列表（用于父分类选择）
    const rootCategories = categories.filter(c => c.level === 1);

    return (
        <>
            <MainCard
                title={
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="h4">课程分类管理</Typography>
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
                            添加分类
                        </Button>
                    </Box>
                }
            >
                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>ID</TableCell>
                                <TableCell>分类名称</TableCell>
                                <TableCell>编码</TableCell>
                                <TableCell>层级</TableCell>
                                <TableCell>父分类</TableCell>
                                <TableCell>排序</TableCell>
                                <TableCell>状态</TableCell>
                                <TableCell>创建时间</TableCell>
                                <TableCell align="center">操作</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {categories.map((category) => (
                                <TableRow key={category.id} hover>
                                    <TableCell>{category.id}</TableCell>
                                    <TableCell>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            {category.level === 1 ? (
                                                <FolderOutlined style={{ color: '#667eea' }} />
                                            ) : (
                                                <FileOutlined style={{ color: '#999' }} />
                                            )}
                                            <Typography variant="body2" sx={{ fontWeight: category.level === 1 ? 600 : 400 }}>
                                                {category.level === 2 && '　'}
                                                {category.name}
                                            </Typography>
                                        </Box>
                                    </TableCell>
                                    <TableCell>{category.code || '-'}</TableCell>
                                    <TableCell>
                                        <Chip
                                            label={getLevelName(category.level)}
                                            size="small"
                                            color={category.level === 1 ? 'primary' : 'default'}
                                        />
                                    </TableCell>
                                    <TableCell>{getParentName(category.parent_id)}</TableCell>
                                    <TableCell>{category.sort_order}</TableCell>
                                    <TableCell>
                                        <Chip
                                            label={getStatusName(category.status)}
                                            size="small"
                                            color={category.status === 'active' ? 'success' : 'error'}
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2" color="text.secondary">
                                            {formatDate(category.created_at)}
                                        </Typography>
                                    </TableCell>
                                    <TableCell align="center">
                                        <Stack direction="row" spacing={1} justifyContent="center">
                                            <IconButton
                                                color="primary"
                                                size="small"
                                                onClick={() => handleEdit(category)}
                                            >
                                                <EditOutlined />
                                            </IconButton>
                                            <IconButton
                                                color="error"
                                                size="small"
                                                onClick={() => handleDelete(category.id)}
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

                {categories.length === 0 && !loading && (
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                        <Typography color="text.secondary">暂无分类数据</Typography>
                    </Box>
                )}
            </MainCard>

            {/* 添加/编辑对话框 */}
            <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>{editingCategory ? '编辑分类' : '添加分类'}</DialogTitle>
                <Formik
                    initialValues={{
                        name: editingCategory?.name || '',
                        code: editingCategory?.code || '',
                        parent_id: editingCategory?.parent_id || '',
                        level: editingCategory?.level || 1,
                        description: editingCategory?.description || '',
                        sort_order: editingCategory?.sort_order || 0,
                        status: editingCategory?.status || 'active',
                        icon: editingCategory?.icon || '',
                        submit: null
                    }}
                    validationSchema={Yup.object().shape({
                        name: Yup.string().required('请输入分类名称').max(100, '分类名称不能超过100个字符'),
                        code: Yup.string().max(50, '编码不能超过50个字符'),
                        sort_order: Yup.number().min(0, '排序值不能为负数')
                    })}
                    onSubmit={handleSubmit}
                >
                    {({ errors, handleBlur, handleChange, handleSubmit, isSubmitting, touched, values, setFieldValue }) => (
                        <form noValidate onSubmit={handleSubmit}>
                            <DialogContent>
                                <Stack spacing={3}>
                                    <Box>
                                        <InputLabel htmlFor="name">分类名称 *</InputLabel>
                                        <OutlinedInput
                                            id="name"
                                            type="text"
                                            value={values.name}
                                            name="name"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            placeholder="请输入分类名称"
                                            fullWidth
                                            error={Boolean(touched.name && errors.name)}
                                        />
                                        {touched.name && errors.name && (
                                            <FormHelperText error>{errors.name}</FormHelperText>
                                        )}
                                    </Box>

                                    <Box>
                                        <InputLabel htmlFor="code">分类编码</InputLabel>
                                        <OutlinedInput
                                            id="code"
                                            type="text"
                                            value={values.code}
                                            name="code"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            placeholder="例如：CS101"
                                            fullWidth
                                            error={Boolean(touched.code && errors.code)}
                                        />
                                        {touched.code && errors.code && (
                                            <FormHelperText error>{errors.code}</FormHelperText>
                                        )}
                                    </Box>

                                    <Box>
                                        <InputLabel htmlFor="level">层级</InputLabel>
                                        <Select
                                            id="level"
                                            value={values.level}
                                            name="level"
                                            onChange={(e) => {
                                                setFieldValue('level', e.target.value);
                                                // 如果选择一级分类，清空父分类
                                                if (e.target.value === 1) {
                                                    setFieldValue('parent_id', '');
                                                }
                                            }}
                                            onBlur={handleBlur}
                                            fullWidth
                                        >
                                            <MenuItem value={1}>一级分类</MenuItem>
                                            <MenuItem value={2}>二级分类</MenuItem>
                                        </Select>
                                    </Box>

                                    {values.level === 2 && (
                                        <Box>
                                            <InputLabel htmlFor="parent_id">父分类</InputLabel>
                                            <Select
                                                id="parent_id"
                                                value={values.parent_id}
                                                name="parent_id"
                                                onChange={handleChange}
                                                onBlur={handleBlur}
                                                fullWidth
                                            >
                                                <MenuItem value="">请选择父分类</MenuItem>
                                                {rootCategories.map((cat) => (
                                                    <MenuItem key={cat.id} value={cat.id}>
                                                        {cat.name}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </Box>
                                    )}

                                    <Box>
                                        <InputLabel htmlFor="description">分类描述</InputLabel>
                                        <TextField
                                            id="description"
                                            value={values.description}
                                            name="description"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            placeholder="请输入分类描述"
                                            fullWidth
                                            multiline
                                            rows={3}
                                        />
                                    </Box>

                                    <Box>
                                        <InputLabel htmlFor="sort_order">排序权重</InputLabel>
                                        <OutlinedInput
                                            id="sort_order"
                                            type="number"
                                            value={values.sort_order}
                                            name="sort_order"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            placeholder="数字越小越靠前"
                                            fullWidth
                                            error={Boolean(touched.sort_order && errors.sort_order)}
                                        />
                                        {touched.sort_order && errors.sort_order && (
                                            <FormHelperText error>{errors.sort_order}</FormHelperText>
                                        )}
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
                                            <MenuItem value="active">启用</MenuItem>
                                            <MenuItem value="disabled">禁用</MenuItem>
                                        </Select>
                                    </Box>

                                    <Box>
                                        <InputLabel htmlFor="icon">图标</InputLabel>
                                        <OutlinedInput
                                            id="icon"
                                            type="text"
                                            value={values.icon}
                                            name="icon"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            placeholder="例如：BookOutlined"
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
                                        {editingCategory ? '更新' : '创建'}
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
