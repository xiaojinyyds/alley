import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Document, Page, pdfjs } from 'react-pdf';

// 设置 PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();

// material-ui
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import OutlinedInput from '@mui/material/OutlinedInput';
import Pagination from '@mui/material/Pagination';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';

// project imports
import MainCard from 'components/MainCard';
import paperApi from 'api/paper';
import categoryApi from 'api/category';
import collegeApi from 'api/college';
import majorApi from 'api/major';
import uploadApi from 'api/upload';
import { formatDate } from 'utils/format';

// assets
import SearchOutlined from '@ant-design/icons/SearchOutlined';
import FilePdfOutlined from '@ant-design/icons/FilePdfOutlined';
import DownloadOutlined from '@ant-design/icons/DownloadOutlined';
import EyeOutlined from '@ant-design/icons/EyeOutlined';
import StarOutlined from '@ant-design/icons/StarOutlined';
import LeftOutlined from '@ant-design/icons/LeftOutlined';
import RightOutlined from '@ant-design/icons/RightOutlined';
import ZoomInOutlined from '@ant-design/icons/ZoomInOutlined';
import ZoomOutOutlined from '@ant-design/icons/ZoomOutOutlined';
import FileSearchOutlined from '@ant-design/icons/FileSearchOutlined';

export default function PaperList() {
    const navigate = useNavigate();
    const [papers, setPapers] = useState([]);
    const [categories, setCategories] = useState([]);
    const [colleges, setColleges] = useState([]);
    const [majors, setMajors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

    // 预览相关状态
    const [previewDialog, setPreviewDialog] = useState(false);
    const [previewUrl, setPreviewUrl] = useState('');
    const [previewFileType, setPreviewFileType] = useState('');
    const [previewFileName, setPreviewFileName] = useState('');
    const [numPages, setNumPages] = useState(null);
    const [pageNumber, setPageNumber] = useState(1);
    const [scale, setScale] = useState(1.2);
    const [pdfLoading, setPdfLoading] = useState(true);

    // 搜索条件
    const [filters, setFilters] = useState({
        keyword: '',
        category_id: '',
        college_id: '',
        major_id: '',
        year: '',
        semester: '',
        exam_type: '',
        paper_type: '',
        sort_by: 'created_at',
        order: 'desc'
    });

    // 分页
    const [page, setPage] = useState(1);
    const [pageSize] = useState(12);
    const [total, setTotal] = useState(0);

    useEffect(() => {
        fetchCategories();
        fetchColleges();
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
                status: 'approved',
                ...filters
            };

            // 处理特殊值
            Object.keys(params).forEach((key) => {
                if (params[key] === '' || params[key] === null) {
                    delete params[key];
                }
                // 如果year是字符串"null"，表示要筛选年份为null的试卷
                if (key === 'year' && params[key] === 'null') {
                    params['year_is_null'] = true;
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

        if (field === 'college_id') {
            fetchMajors(value);
            setFilters((prev) => ({ ...prev, major_id: '' }));
        }
    };

    const handleSearch = () => {
        setPage(1);
        fetchPapers();
    };

    const handleReset = () => {
        setFilters({
            keyword: '',
            category_id: '',
            college_id: '',
            major_id: '',
            year: '',
            semester: '',
            exam_type: '',
            paper_type: '',
            sort_by: 'created_at',
            order: 'desc'
        });
        setPage(1);
    };

    const handleViewDetail = (paperId) => {
        navigate(`/repository/paper/${paperId}`);
    };

    // 预览功能
    const handlePreview = (e, paper) => {
        e.stopPropagation();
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
            setPreviewFileType(paper.file_type?.toLowerCase() || '');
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

    // 下载功能
    const handleDownload = async (e, paper) => {
        e.stopPropagation();
        try {
            const response = await paperApi.recordDownload(paper.id);
            window.open(response.data.download_url, '_blank');
            setSnackbar({ open: true, message: '开始下载', severity: 'success' });
            fetchPapers();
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

    const isPreviewable = (fileType) => {
        const previewableTypes = ['pdf', 'jpg', 'jpeg', 'png'];
        return previewableTypes.includes(fileType?.toLowerCase());
    };

    const getSemesterName = (semester) => {
        const semesters = { fall: '上学期', spring: '下学期' };
        return semesters[semester] || semester;
    };

    const getExamTypeName = (type) => {
        const types = { midterm: '期中考试', final: '期末考试', quiz: '随堂测验', mock: '模拟考试' };
        return types[type] || type;
    };

    const getPaperTypeName = (type) => {
        const types = { exam: '试卷', answer: '答案', both: '试卷+答案' };
        return types[type] || type;
    };

    return (
        <>
            <MainCard title="浏览试卷">
                {/* 搜索筛选区 */}
                <Box sx={{ mb: 3 }}>
                    <Grid container spacing={2}>
                        <Grid item xs={12} md={6}>
                            <InputLabel>关键词搜索</InputLabel>
                            <OutlinedInput
                                fullWidth
                                placeholder="搜索试卷标题、描述、标签..."
                                value={filters.keyword}
                                onChange={(e) => handleFilterChange('keyword', e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                                endAdornment={
                                    <Button
                                        variant="contained"
                                        onClick={handleSearch}
                                        sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', minWidth: 'auto', px: 2 }}
                                    >
                                        <SearchOutlined />
                                    </Button>
                                }
                            />
                        </Grid>

                        <Grid item xs={12} md={3}>
                            <InputLabel>课程分类</InputLabel>
                            <Select fullWidth value={filters.category_id} onChange={(e) => handleFilterChange('category_id', e.target.value)}>
                                <MenuItem value="">全部分类</MenuItem>
                                {categories.map((cat) => (
                                    <MenuItem key={cat.id} value={cat.id}>{cat.name}</MenuItem>
                                ))}
                            </Select>
                        </Grid>

                        <Grid item xs={12} md={3}>
                            <InputLabel>学院</InputLabel>
                            <Select fullWidth value={filters.college_id} onChange={(e) => handleFilterChange('college_id', e.target.value)}>
                                <MenuItem value="">全部学院</MenuItem>
                                {colleges.map((college) => (
                                    <MenuItem key={college.id} value={college.id}>{college.name}</MenuItem>
                                ))}
                            </Select>
                        </Grid>

                        <Grid item xs={12} md={3}>
                            <InputLabel>专业</InputLabel>
                            <Select fullWidth value={filters.major_id} onChange={(e) => handleFilterChange('major_id', e.target.value)} disabled={!filters.college_id}>
                                <MenuItem value="">全部专业</MenuItem>
                                {majors.map((major) => (
                                    <MenuItem key={major.id} value={major.id}>{major.name}</MenuItem>
                                ))}
                            </Select>
                        </Grid>

                        <Grid item xs={12} md={3}>
                            <InputLabel>年份</InputLabel>
                            <Select fullWidth value={filters.year} onChange={(e) => handleFilterChange('year', e.target.value)}>
                                <MenuItem value="">全部年份</MenuItem>
                                <MenuItem value="null">未知</MenuItem>
                                {Array.from({ length: new Date().getFullYear() - 2000 + 1 }, (_, i) => new Date().getFullYear() - i).map((year) => (
                                    <MenuItem key={year} value={year}>{year}年</MenuItem>
                                ))}
                            </Select>
                        </Grid>

                        <Grid item xs={12} md={3}>
                            <InputLabel>学期</InputLabel>
                            <Select fullWidth value={filters.semester} onChange={(e) => handleFilterChange('semester', e.target.value)}>
                                <MenuItem value="">全部学期</MenuItem>
                                <MenuItem value="fall">上学期</MenuItem>
                                <MenuItem value="spring">下学期</MenuItem>
                            </Select>
                        </Grid>

                        <Grid item xs={12} md={3}>
                            <InputLabel>考试类型</InputLabel>
                            <Select fullWidth value={filters.exam_type} onChange={(e) => handleFilterChange('exam_type', e.target.value)}>
                                <MenuItem value="">全部类型</MenuItem>
                                <MenuItem value="midterm">期中考试</MenuItem>
                                <MenuItem value="final">期末考试</MenuItem>
                                <MenuItem value="quiz">随堂测验</MenuItem>
                                <MenuItem value="mock">模拟考试</MenuItem>
                            </Select>
                        </Grid>

                        <Grid item xs={12} md={3}>
                            <InputLabel>试卷类型</InputLabel>
                            <Select fullWidth value={filters.paper_type} onChange={(e) => handleFilterChange('paper_type', e.target.value)}>
                                <MenuItem value="">全部</MenuItem>
                                <MenuItem value="exam">试卷</MenuItem>
                                <MenuItem value="answer">答案</MenuItem>
                                <MenuItem value="both">试卷+答案</MenuItem>
                            </Select>
                        </Grid>

                        <Grid item xs={12} md={3}>
                            <InputLabel>排序方式</InputLabel>
                            <Select fullWidth value={filters.sort_by} onChange={(e) => handleFilterChange('sort_by', e.target.value)}>
                                <MenuItem value="created_at">最新上传</MenuItem>
                                <MenuItem value="download_count">下载最多</MenuItem>
                                <MenuItem value="view_count">浏览最多</MenuItem>
                                <MenuItem value="score">评分最高</MenuItem>
                            </Select>
                        </Grid>

                        <Grid item xs={12}>
                            <Stack direction="row" spacing={2}>
                                <Button variant="outlined" onClick={handleReset}>重置筛选</Button>
                            </Stack>
                        </Grid>
                    </Grid>
                </Box>

                {/* 试卷列表 */}
                <Grid container spacing={3}>
                    {papers.map((paper) => (
                        <Grid item xs={12} sm={6} md={4} key={paper.id}>
                            <Card
                                sx={{
                                    height: '100%',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    cursor: 'pointer',
                                    transition: 'all 0.3s',
                                    '&:hover': { transform: 'translateY(-4px)', boxShadow: 4 }
                                }}
                                onClick={() => handleViewDetail(paper.id)}
                            >
                                <CardContent sx={{ flexGrow: 1 }}>
                                    <Stack spacing={2}>
                                        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                                            <FilePdfOutlined style={{ fontSize: 24, color: '#667eea' }} />
                                            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                                                <Typography variant="h6" sx={{ lineHeight: 1.3, mb: 0.5 }}>
                                                    {paper.title || '未命名试卷'}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                    {paper.file_name}
                                                </Typography>
                                            </Box>
                                        </Box>

                                        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                                            <Chip label={paper.year ? `${paper.year}年` : '未知年份'} size="small" color="primary" />
                                            <Chip label={getSemesterName(paper.semester)} size="small" />
                                            {paper.exam_type && <Chip label={getExamTypeName(paper.exam_type)} size="small" />}
                                            <Chip label={getPaperTypeName(paper.paper_type)} size="small" color="secondary" />
                                        </Stack>

                                        <Stack direction="row" spacing={2} sx={{ color: 'text.secondary', fontSize: '0.875rem' }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                <EyeOutlined />{paper.view_count || 0}
                                            </Box>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                <DownloadOutlined />{paper.download_count || 0}
                                            </Box>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                <StarOutlined />{paper.favorite_count || 0}
                                            </Box>
                                        </Stack>

                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <Typography variant="caption" color="text.secondary">
                                                上传于 {formatDate(paper.created_at)}
                                            </Typography>
                                            <Stack direction="row" spacing={0.5}>
                                                {isPreviewable(paper.file_type) && (
                                                    <Button
                                                        size="small"
                                                        startIcon={<FileSearchOutlined />}
                                                        onClick={(e) => handlePreview(e, paper)}
                                                        sx={{ minWidth: 'auto' }}
                                                    >
                                                        预览
                                                    </Button>
                                                )}
                                                <Button
                                                    size="small"
                                                    startIcon={<DownloadOutlined />}
                                                    onClick={(e) => handleDownload(e, paper)}
                                                    sx={{ minWidth: 'auto' }}
                                                    color="secondary"
                                                >
                                                    下载
                                                </Button>
                                            </Stack>
                                        </Box>
                                    </Stack>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>

                {papers.length === 0 && !loading && (
                    <Box sx={{ textAlign: 'center', py: 8 }}>
                        <Typography color="text.secondary">暂无试卷数据</Typography>
                    </Box>
                )}

                {papers.length > 0 && (
                    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                        <Pagination count={Math.ceil(total / pageSize)} page={page} onChange={(_, value) => setPage(value)} color="primary" />
                    </Box>
                )}
            </MainCard>

            {/* PDF/图片预览对话框 */}
            <Dialog open={previewDialog} onClose={handleClosePreview} maxWidth="lg" fullWidth slotProps={{ paper: { sx: { height: '90vh' } } }}>
                <DialogTitle>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Box>
                            <Typography variant="h5">文件预览</Typography>
                            <Typography variant="caption" color="text.secondary">{previewFileName}</Typography>
                        </Box>
                        {previewFileType === 'pdf' && numPages && (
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
                    {previewUrl && previewFileType === 'pdf' ? (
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
                    ) : previewUrl ? (
                        <Box sx={{ width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', bgcolor: '#f5f5f5' }}>
                            <img src={previewUrl} alt="预览" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} onError={() => setSnackbar({ open: true, message: '图片加载失败', severity: 'error' })} />
                        </Box>
                    ) : null}
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={handleClosePreview}>关闭</Button>
                </DialogActions>
            </Dialog>

            <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
                <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} sx={{ width: '100%' }}>{snackbar.message}</Alert>
            </Snackbar>
        </>
    );
}
