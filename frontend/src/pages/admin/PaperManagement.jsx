import { useState, useEffect } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';

// 设置 PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();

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
import Grid from '@mui/material/Grid';
import CircularProgress from '@mui/material/CircularProgress';
import Pagination from '@mui/material/Pagination';

// third-party
import * as Yup from 'yup';
import { Formik } from 'formik';

// project imports
import MainCard from 'components/MainCard';
import AnimateButton from 'components/@extended/AnimateButton';
import paperApi from 'api/paper';
import categoryApi from 'api/category';
import collegeApi from 'api/college';
import majorApi from 'api/major';
import uploadApi from 'api/upload';
import { formatDate } from 'utils/format';

// assets
import EditOutlined from '@ant-design/icons/EditOutlined';
import DeleteOutlined from '@ant-design/icons/DeleteOutlined';
import SearchOutlined from '@ant-design/icons/SearchOutlined';
import EyeOutlined from '@ant-design/icons/EyeOutlined';
import DownloadOutlined from '@ant-design/icons/DownloadOutlined';
import LeftOutlined from '@ant-design/icons/LeftOutlined';
import RightOutlined from '@ant-design/icons/RightOutlined';
import ZoomInOutlined from '@ant-design/icons/ZoomInOutlined';
import ZoomOutOutlined from '@ant-design/icons/ZoomOutOutlined';
import FolderOutlined from '@ant-design/icons/FolderOutlined';
import FileOutlined from '@ant-design/icons/FileOutlined';

export default function PaperManagement() {
    const [papers, setPapers] = useState([]);
    const [categories, setCategories] = useState([]);
    const [colleges, setColleges] = useState([]);
    const [majors, setMajors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingPaper, setEditingPaper] = useState(null);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

    // 筛选条件
    const [filters, setFilters] = useState({
        keyword: '',
        status: '',
        category_id: '',
        year: ''
    });

    // 分页
    const [page, setPage] = useState(1);
    const [pageSize] = useState(20);
    const [total, setTotal] = useState(0);

    // 预览相关状态
    const [previewDialog, setPreviewDialog] = useState(false);
    const [previewUrl, setPreviewUrl] = useState('');
    const [previewFileName, setPreviewFileName] = useState('');
    const [numPages, setNumPages] = useState(null);
    const [pageNumber, setPageNumber] = useState(1);
    const [scale, setScale] = useState(1.2);
    const [pdfLoading, setPdfLoading] = useState(true);

    useEffect(() => {
        fetchCategories();
        fetchColleges();
    }, []);

    useEffect(() => {
        fetchPapers();
    }, [page, filters]);

    const fetchCategories = async () => {
        try {
            const response = await categoryApi.getCategories({ status: 'active' });
            setCategories(response.data);
        } catch (err) {
            console.error('Failed to fetch categories:', err);
        }
    };

    const fetchColleges = async () => {
        try {
            const response = await collegeApi.getColleges({ status: 'active' });
            setColleges(response.data);
        } catch (err) {
            console.error('Failed to fetch colleges:', err);
        }
    };

    const fetchMajors = async (collegeId) => {
        if (!collegeId) {
            setMajors([]);
            return;
        }
        try {
            const response = await majorApi.getMajors({ college_id: collegeId, status: 'active' });
            setMajors(response.data);
        } catch (err) {
            console.error('Failed to fetch majors:', err);
        }
    };

    const fetchPapers = async () => {
        try {
            setLoading(true);
            const params = {
                skip: (page - 1) * pageSize,
                limit: pageSize,
                all_status: true, // 管理员查看所有状态的试卷
                ...filters
            };

            // 移除空值
            Object.keys(params).forEach((key) => {
                if (params[key] === '' || params[key] === null) {
                    delete params[key];
                }
            });

            const response = await paperApi.getPapers(params);
            setPapers(response.data);
            setTotal(response.data.length);
        } catch (err) {
            console.error('Failed to fetch papers:', err);
            setSnackbar({ open: true, message: '获取试卷列表失败', severity: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (field, value) => {
        setFilters((prev) => ({ ...prev, [field]: value }));
        setPage(1);
    };

    const handleSearch = () => {
        setPage(1);
        fetchPapers();
    };

    const handleReset = () => {
        setFilters({ keyword: '', status: '', category_id: '', year: '' });
        setPage(1);
    };

    const handleEdit = (paper) => {
        setEditingPaper(paper);
        if (paper.college_id) {
            fetchMajors(paper.college_id);
        }
        setDialogOpen(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('确定要删除这份试卷吗？此操作不可恢复！')) {
            return;
        }

        try {
            await paperApi.deletePaper(id);
            setSnackbar({ open: true, message: '删除成功', severity: 'success' });
            fetchPapers();
        } catch (err) {
            setSnackbar({ open: true, message: err.detail || '删除失败', severity: 'error' });
        }
    };

    const handleSubmit = async (values, { setSubmitting, setErrors }) => {
        try {
            // 处理空字符串，转换为 null（避免后端整数字段验证错误）
            const updateData = { ...values };
            if (updateData.college_id === '') updateData.college_id = null;
            if (updateData.major_id === '') updateData.major_id = null;
            if (updateData.category_id === '') updateData.category_id = null;
            if (updateData.exam_type === '') updateData.exam_type = null;
            if (updateData.year === '') updateData.year = null;
            
            await paperApi.updatePaper(editingPaper.id, updateData);
            setSnackbar({ open: true, message: '更新成功', severity: 'success' });
            setDialogOpen(false);
            fetchPapers();
        } catch (err) {
            setErrors({ submit: err.detail || '操作失败' });
        } finally {
            setSubmitting(false);
        }
    };

    // 预览功能
    const handlePreview = (paper) => {
        try {
            let objectKey = paper.file_url;
            if (objectKey.includes('aliyuncs.com')) {
                const urlParts = objectKey.split('.com/');
                if (urlParts.length > 1) {
                    objectKey = decodeURIComponent(urlParts[1].split('?')[0]);
                }
            }

            const proxyUrl = uploadApi.getProxyUrl(objectKey);
            setPreviewUrl(proxyUrl);
            setPreviewFileName(paper.file_name || '');
            setPageNumber(1);
            setNumPages(null);
            setPdfLoading(true);
            setPreviewDialog(true);
        } catch (err) {
            console.error('Preview error:', err);
            setSnackbar({ open: true, message: '预览失败', severity: 'error' });
        }
    };

    const handleDownload = async (paper) => {
        try {
            const response = await paperApi.recordDownload(paper.id);
            window.open(response.data.download_url, '_blank');
            setSnackbar({ open: true, message: '开始下载', severity: 'success' });
        } catch (err) {
            setSnackbar({ open: true, message: err.detail || '下载失败', severity: 'error' });
        }
    };

    const onDocumentLoadSuccess = ({ numPages }) => {
        setNumPages(numPages);
        setPdfLoading(false);
    };

    const onDocumentLoadError = (error) => {
        console.error('PDF load error:', error);
        setPdfLoading(false);
        setSnackbar({ open: true, message: 'PDF加载失败', severity: 'error' });
    };

    const goToPrevPage = () => setPageNumber((prev) => Math.max(prev - 1, 1));
    const goToNextPage = () => setPageNumber((prev) => Math.min(prev + 1, numPages || 1));
    const zoomIn = () => setScale((prev) => Math.min(prev + 0.2, 3));
    const zoomOut = () => setScale((prev) => Math.max(prev - 0.2, 0.5));

    const handleClosePreview = () => {
        setPreviewDialog(false);
        setPreviewUrl('');
        setNumPages(null);
        setPageNumber(1);
    };

    const getStatusName = (status) => {
        const statusMap = { pending: '待审核', approved: '已通过', rejected: '已拒绝' };
        return statusMap[status] || status;
    };

    const getStatusColor = (status) => {
        const colorMap = { pending: 'warning', approved: 'success', rejected: 'error' };
        return colorMap[status] || 'default';
    };

    const getSemesterName = (semester) => {
        const semesters = { fall: '上学期', spring: '下学期' };
        return semesters[semester] || semester;
    };

    const getExamTypeName = (type) => {
        const types = { midterm: '期中考试', final: '期末考试', quiz: '随堂测验', mock: '模拟考试' };
        return types[type] || type || '-';
    };

    const getPaperTypeName = (type) => {
        const types = { exam: '试卷', answer: '答案', both: '试卷+答案' };
        return types[type] || type;
    };

    const isPreviewable = (fileType) => {
        const previewableTypes = ['pdf', 'jpg', 'jpeg', 'png'];
        return previewableTypes.includes(fileType?.toLowerCase());
    };

    // 构建树形分类列表（一级分类 + 其下的二级分类）
    const buildCategoryTree = () => {
        const tree = [];
        const rootCategories = categories.filter(c => c.level === 1).sort((a, b) => a.sort_order - b.sort_order);
        
        rootCategories.forEach(root => {
            tree.push(root);
            const children = categories.filter(c => c.parent_id === root.id).sort((a, b) => a.sort_order - b.sort_order);
            tree.push(...children);
        });
        
        return tree;
    };

    const categoryTree = buildCategoryTree();

    return (
        <>
            <MainCard
                title={
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="h4">试卷管理</Typography>
                    </Box>
                }
            >
                {/* 筛选区域 */}
                <Box sx={{ mb: 3 }}>
                    <Grid container spacing={2} alignItems="flex-end">
                        <Grid item xs={12} md={3}>
                            <InputLabel>关键词</InputLabel>
                            <OutlinedInput
                                fullWidth
                                size="small"
                                placeholder="搜索标题、描述..."
                                value={filters.keyword}
                                onChange={(e) => handleFilterChange('keyword', e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                            />
                        </Grid>
                        <Grid item xs={12} md={2}>
                            <InputLabel>状态</InputLabel>
                            <Select
                                fullWidth
                                size="small"
                                value={filters.status}
                                onChange={(e) => handleFilterChange('status', e.target.value)}
                            >
                                <MenuItem value="">全部状态</MenuItem>
                                <MenuItem value="pending">待审核</MenuItem>
                                <MenuItem value="approved">已通过</MenuItem>
                                <MenuItem value="rejected">已拒绝</MenuItem>
                            </Select>
                        </Grid>
                        <Grid item xs={12} md={2}>
                            <InputLabel>分类</InputLabel>
                            <Select
                                fullWidth
                                size="small"
                                value={filters.category_id}
                                onChange={(e) => handleFilterChange('category_id', e.target.value)}
                            >
                                <MenuItem value="">全部分类</MenuItem>
                                {categoryTree.map((cat) => (
                                    <MenuItem 
                                        key={cat.id} 
                                        value={cat.id}
                                        sx={{
                                            pl: cat.level === 2 ? 4 : 2,
                                            fontWeight: cat.level === 1 ? 600 : 400,
                                            color: cat.level === 1 ? 'primary.main' : 'text.primary'
                                        }}
                                    >
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            {cat.level === 1 ? (
                                                <FolderOutlined style={{ fontSize: 14, color: '#667eea' }} />
                                            ) : (
                                                <FileOutlined style={{ fontSize: 12, color: '#999' }} />
                                            )}
                                            {cat.name}
                                        </Box>
                                    </MenuItem>
                                ))}
                            </Select>
                        </Grid>
                        <Grid item xs={12} md={2}>
                            <InputLabel>年份</InputLabel>
                            <Select
                                fullWidth
                                size="small"
                                value={filters.year}
                                onChange={(e) => handleFilterChange('year', e.target.value)}
                            >
                                <MenuItem value="">全部年份</MenuItem>
                                {Array.from({ length: new Date().getFullYear() - 2000 + 1 }, (_, i) => new Date().getFullYear() - i).map((year) => (
                                    <MenuItem key={year} value={year}>{year}年</MenuItem>
                                ))}
                            </Select>
                        </Grid>
                        <Grid item xs={12} md={3}>
                            <Stack direction="row" spacing={1}>
                                <Button variant="contained" startIcon={<SearchOutlined />} onClick={handleSearch}
                                    sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                                    搜索
                                </Button>
                                <Button variant="outlined" onClick={handleReset}>重置</Button>
                            </Stack>
                        </Grid>
                    </Grid>
                </Box>

                {/* 试卷列表 */}
                <TableContainer>
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell>ID</TableCell>
                                <TableCell>标题/文件名</TableCell>
                                <TableCell>分类</TableCell>
                                <TableCell>年份/学期</TableCell>
                                <TableCell>类型</TableCell>
                                <TableCell>状态</TableCell>
                                <TableCell>上传者</TableCell>
                                <TableCell>统计</TableCell>
                                <TableCell>上传时间</TableCell>
                                <TableCell align="center">操作</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {papers.map((paper) => (
                                <TableRow key={paper.id} hover>
                                    <TableCell>{paper.id}</TableCell>
                                    <TableCell sx={{ maxWidth: 200 }}>
                                        <Typography variant="body2" sx={{ fontWeight: 500 }} noWrap>
                                            {paper.title || '未命名'}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
                                            {paper.file_name}
                                        </Typography>
                                    </TableCell>
                                    <TableCell>{paper.category?.name || '-'}</TableCell>
                                    <TableCell>
                                        <Typography variant="body2">{paper.year ? `${paper.year}年` : '未知'}</Typography>
                                        <Typography variant="caption" color="text.secondary">{getSemesterName(paper.semester)}</Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Chip label={getPaperTypeName(paper.paper_type)} size="small" />
                                    </TableCell>
                                    <TableCell>
                                        <Chip label={getStatusName(paper.status)} size="small" color={getStatusColor(paper.status)} />
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2">{paper.uploader?.nickname || paper.uploader?.email || '-'}</Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="caption" color="text.secondary">
                                            浏览:{paper.view_count || 0} 下载:{paper.download_count || 0}
                                        </Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2" color="text.secondary">{formatDate(paper.created_at)}</Typography>
                                    </TableCell>
                                    <TableCell align="center">
                                        <Stack direction="row" spacing={0.5} justifyContent="center">
                                            {isPreviewable(paper.file_type) && (
                                                <IconButton color="info" size="small" onClick={() => handlePreview(paper)} title="预览">
                                                    <EyeOutlined />
                                                </IconButton>
                                            )}
                                            <IconButton color="secondary" size="small" onClick={() => handleDownload(paper)} title="下载">
                                                <DownloadOutlined />
                                            </IconButton>
                                            <IconButton color="primary" size="small" onClick={() => handleEdit(paper)} title="编辑">
                                                <EditOutlined />
                                            </IconButton>
                                            <IconButton color="error" size="small" onClick={() => handleDelete(paper.id)} title="删除">
                                                <DeleteOutlined />
                                            </IconButton>
                                        </Stack>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>

                {papers.length === 0 && !loading && (
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                        <Typography color="text.secondary">暂无试卷数据</Typography>
                    </Box>
                )}

                {papers.length > 0 && (
                    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
                        <Pagination count={Math.ceil(total / pageSize) || 1} page={page} onChange={(_, value) => setPage(value)} color="primary" />
                    </Box>
                )}
            </MainCard>

            {/* 编辑对话框 */}
            <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
                <DialogTitle>编辑试卷</DialogTitle>
                {editingPaper && (
                    <Formik
                        initialValues={{
                            title: editingPaper.title || '',
                            description: editingPaper.description || '',
                            category_id: editingPaper.category_id || '',
                            college_id: editingPaper.college_id || '',
                            major_id: editingPaper.major_id || '',
                            year: editingPaper.year !== null ? editingPaper.year : '',
                            semester: editingPaper.semester || 'fall',
                            exam_type: editingPaper.exam_type || '',
                            paper_type: editingPaper.paper_type || 'exam',
                            tags: editingPaper.tags || '',
                            status: editingPaper.status || 'pending',
                            submit: null
                        }}
                        validationSchema={Yup.object().shape({
                            category_id: Yup.number().required('请选择课程分类'),
                            year: Yup.number().nullable().min(2000, '年份不能早于2000年').max(2100, '年份不能晚于2100年'),
                            semester: Yup.string().required('请选择学期'),
                            paper_type: Yup.string().required('请选择试卷类型')
                        })}
                        onSubmit={handleSubmit}
                    >
                        {({ errors, handleBlur, handleChange, handleSubmit, isSubmitting, touched, values, setFieldValue }) => (
                            <form noValidate onSubmit={handleSubmit}>
                                <DialogContent>
                                    <Grid container spacing={2}>
                                        <Grid item xs={12}>
                                            <InputLabel>试卷标题</InputLabel>
                                            <OutlinedInput fullWidth name="title" value={values.title} onChange={handleChange} onBlur={handleBlur} placeholder="选填" />
                                        </Grid>
                                        <Grid item xs={12} md={6}>
                                            <InputLabel>课程分类 *</InputLabel>
                                            <Select fullWidth name="category_id" value={values.category_id} onChange={handleChange} onBlur={handleBlur} error={Boolean(touched.category_id && errors.category_id)}>
                                                <MenuItem value="">请选择</MenuItem>
                                                {categoryTree.map((cat) => (
                                                    <MenuItem 
                                                        key={cat.id} 
                                                        value={cat.id}
                                                        sx={{
                                                            pl: cat.level === 2 ? 4 : 2,
                                                            fontWeight: cat.level === 1 ? 600 : 400,
                                                            color: cat.level === 1 ? 'primary.main' : 'text.primary'
                                                        }}
                                                    >
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                            {cat.level === 1 ? (
                                                                <FolderOutlined style={{ fontSize: 16, color: '#667eea' }} />
                                                            ) : (
                                                                <FileOutlined style={{ fontSize: 14, color: '#999' }} />
                                                            )}
                                                            {cat.name}
                                                        </Box>
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                            {touched.category_id && errors.category_id && <FormHelperText error>{errors.category_id}</FormHelperText>}
                                        </Grid>
                                        <Grid item xs={12} md={6}>
                                            <InputLabel>学院</InputLabel>
                                            <Select fullWidth name="college_id" value={values.college_id} onChange={(e) => { handleChange(e); fetchMajors(e.target.value); setFieldValue('major_id', ''); }}>
                                                <MenuItem value="">请选择</MenuItem>
                                                {colleges.map((col) => (<MenuItem key={col.id} value={col.id}>{col.name}</MenuItem>))}
                                            </Select>
                                        </Grid>
                                        <Grid item xs={12} md={6}>
                                            <InputLabel>专业</InputLabel>
                                            <Select fullWidth name="major_id" value={values.major_id} onChange={handleChange} disabled={!values.college_id}>
                                                <MenuItem value="">请选择</MenuItem>
                                                {majors.map((maj) => (<MenuItem key={maj.id} value={maj.id}>{maj.name}</MenuItem>))}
                                            </Select>
                                        </Grid>
                                        <Grid item xs={12} md={6}>
                                            <InputLabel>年份</InputLabel>
                                            <Select 
                                                fullWidth 
                                                name="year" 
                                                value={values.year ?? ''} 
                                                onChange={(e) => {
                                                    const value = e.target.value === '' ? null : e.target.value;
                                                    setFieldValue('year', value);
                                                }} 
                                                error={Boolean(touched.year && errors.year)}
                                                displayEmpty
                                            >
                                                <MenuItem value="">未知</MenuItem>
                                                {Array.from({ length: new Date().getFullYear() - 2000 + 1 }, (_, i) => new Date().getFullYear() - i).map((year) => (
                                                    <MenuItem key={year} value={year}>{year}年</MenuItem>
                                                ))}
                                            </Select>
                                            {touched.year && errors.year && <FormHelperText error>{errors.year}</FormHelperText>}
                                        </Grid>
                                        <Grid item xs={12} md={6}>
                                            <InputLabel>学期 *</InputLabel>
                                            <Select fullWidth name="semester" value={values.semester} onChange={handleChange}>
                                                <MenuItem value="fall">上学期</MenuItem>
                                                <MenuItem value="spring">下学期</MenuItem>
                                            </Select>
                                        </Grid>
                                        <Grid item xs={12} md={6}>
                                            <InputLabel>考试类型</InputLabel>
                                            <Select fullWidth name="exam_type" value={values.exam_type} onChange={handleChange}>
                                                <MenuItem value="">请选择</MenuItem>
                                                <MenuItem value="midterm">期中考试</MenuItem>
                                                <MenuItem value="final">期末考试</MenuItem>
                                                <MenuItem value="quiz">随堂测验</MenuItem>
                                                <MenuItem value="mock">模拟考试</MenuItem>
                                            </Select>
                                        </Grid>
                                        <Grid item xs={12} md={6}>
                                            <InputLabel>试卷类型 *</InputLabel>
                                            <Select fullWidth name="paper_type" value={values.paper_type} onChange={handleChange}>
                                                <MenuItem value="exam">试卷</MenuItem>
                                                <MenuItem value="answer">答案</MenuItem>
                                                <MenuItem value="both">试卷+答案</MenuItem>
                                            </Select>
                                        </Grid>
                                        <Grid item xs={12} md={6}>
                                            <InputLabel>状态</InputLabel>
                                            <Select fullWidth name="status" value={values.status} onChange={handleChange}>
                                                <MenuItem value="pending">待审核</MenuItem>
                                                <MenuItem value="approved">已通过</MenuItem>
                                                <MenuItem value="rejected">已拒绝</MenuItem>
                                            </Select>
                                        </Grid>
                                        <Grid item xs={12}>
                                            <InputLabel>标签</InputLabel>
                                            <OutlinedInput fullWidth name="tags" value={values.tags} onChange={handleChange} placeholder="多个标签用逗号分隔" />
                                        </Grid>
                                        <Grid item xs={12}>
                                            <InputLabel>描述</InputLabel>
                                            <OutlinedInput fullWidth multiline rows={3} name="description" value={values.description} onChange={handleChange} placeholder="选填" />
                                        </Grid>
                                        {errors.submit && <Grid item xs={12}><Alert severity="error">{errors.submit}</Alert></Grid>}
                                    </Grid>
                                </DialogContent>
                                <DialogActions sx={{ p: 3 }}>
                                    <Button onClick={() => setDialogOpen(false)}>取消</Button>
                                    <AnimateButton>
                                        <Button type="submit" variant="contained" disabled={isSubmitting}
                                            sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                                            更新
                                        </Button>
                                    </AnimateButton>
                                </DialogActions>
                            </form>
                        )}
                    </Formik>
                )}
            </Dialog>

            {/* PDF预览对话框 */}
            <Dialog open={previewDialog} onClose={handleClosePreview} maxWidth="lg" fullWidth slotProps={{ paper: { sx: { height: '90vh' } } }}>
                <DialogTitle>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Box>
                            <Typography variant="h5">文件预览</Typography>
                            <Typography variant="caption" color="text.secondary">{previewFileName}</Typography>
                        </Box>
                        {numPages && (
                            <Stack direction="row" spacing={1} alignItems="center">
                                <IconButton onClick={zoomOut} size="small" title="缩小"><ZoomOutOutlined /></IconButton>
                                <Typography variant="body2">{Math.round(scale * 100)}%</Typography>
                                <IconButton onClick={zoomIn} size="small" title="放大"><ZoomInOutlined /></IconButton>
                                <Box sx={{ mx: 2, borderLeft: '1px solid #ddd', height: 24 }} />
                                <IconButton onClick={goToPrevPage} disabled={pageNumber <= 1} size="small"><LeftOutlined /></IconButton>
                                <Typography variant="body2">{pageNumber} / {numPages}</Typography>
                                <IconButton onClick={goToNextPage} disabled={pageNumber >= numPages} size="small"><RightOutlined /></IconButton>
                            </Stack>
                        )}
                    </Box>
                </DialogTitle>
                <DialogContent sx={{ p: 0, height: '100%', overflow: 'auto', bgcolor: '#525659', display: 'flex', justifyContent: 'center' }}>
                    {previewUrl && (
                        <Box sx={{ py: 2 }}>
                            {pdfLoading && (
                                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
                                    <CircularProgress sx={{ color: 'white' }} />
                                </Box>
                            )}
                            <Document file={previewUrl} onLoadSuccess={onDocumentLoadSuccess} onLoadError={onDocumentLoadError} loading="">
                                <Page pageNumber={pageNumber} scale={scale} renderTextLayer={false} renderAnnotationLayer={false} />
                            </Document>
                        </Box>
                    )}
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={handleClosePreview}>关闭</Button>
                </DialogActions>
            </Dialog>

            {/* 提示消息 */}
            <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
                <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} sx={{ width: '100%' }}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </>
    );
}
