import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Document, Page, pdfjs } from 'react-pdf';

// 设置 PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();

// material-ui
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Paper from '@mui/material/Paper';
import Rating from '@mui/material/Rating';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import Avatar from '@mui/material/Avatar';

// project imports
import AnimateButton from 'components/@extended/AnimateButton';
import paperApi from 'api/paper';
import uploadApi from 'api/upload';
import { formatDate } from 'utils/format';

// assets
import DownloadOutlined from '@ant-design/icons/DownloadOutlined';
import EyeOutlined from '@ant-design/icons/EyeOutlined';
import StarOutlined from '@ant-design/icons/StarOutlined';
import StarFilled from '@ant-design/icons/StarFilled';
import HomeOutlined from '@ant-design/icons/HomeOutlined';
import FilePdfOutlined from '@ant-design/icons/FilePdfOutlined';
import FileWordOutlined from '@ant-design/icons/FileWordOutlined';
import FileImageOutlined from '@ant-design/icons/FileImageOutlined';
import FullscreenOutlined from '@ant-design/icons/FullscreenOutlined';
import LeftOutlined from '@ant-design/icons/LeftOutlined';
import RightOutlined from '@ant-design/icons/RightOutlined';
import ZoomInOutlined from '@ant-design/icons/ZoomInOutlined';
import ZoomOutOutlined from '@ant-design/icons/ZoomOutOutlined';

// 文件类型图标
const getFileIcon = (fileType) => {
    const type = fileType?.toLowerCase();
    if (type === 'pdf') return <FilePdfOutlined style={{ fontSize: 48, color: '#ff4d4f' }} />;
    if (['doc', 'docx'].includes(type)) return <FileWordOutlined style={{ fontSize: 48, color: '#1890ff' }} />;
    if (['jpg', 'jpeg', 'png'].includes(type)) return <FileImageOutlined style={{ fontSize: 48, color: '#52c41a' }} />;
    return <FilePdfOutlined style={{ fontSize: 48, color: '#8c8c8c' }} />;
};

export default function PaperDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [paper, setPaper] = useState(null);
    const [loading, setLoading] = useState(true);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
    const [ratingDialog, setRatingDialog] = useState(false);
    const [userRating, setUserRating] = useState(0);
    const [userComment, setUserComment] = useState('');
    const [relatedPapers, setRelatedPapers] = useState([]);

    // PDF预览状态
    const [previewUrl, setPreviewUrl] = useState('');
    const [numPages, setNumPages] = useState(null);
    const [pageNumber, setPageNumber] = useState(1);
    const [scale, setScale] = useState(1.0);
    const [pdfLoading, setPdfLoading] = useState(true);
    const [fullscreenDialog, setFullscreenDialog] = useState(false);

    useEffect(() => {
        fetchPaper();
        recordView();
    }, [id]);

    const fetchPaper = async () => {
        try {
            const response = await paperApi.getPaper(id);
            setPaper(response.data);
            setUserRating(response.data.user_rating || 0);
            
            if (response.data.file_url && isPreviewable(response.data.file_type)) {
                loadPreview(response.data.file_url);
            }
            
            fetchRelatedPapers(response.data.category_id);
        } catch (err) {
            console.error('Failed to fetch paper:', err);
            setSnackbar({ open: true, message: '获取试卷详情失败', severity: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const fetchRelatedPapers = async (categoryId) => {
        if (!categoryId) return;
        try {
            const response = await paperApi.getPapers({
                category_id: categoryId,
                status: 'approved',
                limit: 5
            });
            setRelatedPapers(response.data.filter(p => p.id !== parseInt(id)));
        } catch (err) {
            console.error('Failed to fetch related papers:', err);
        }
    };

    const loadPreview = (fileUrl) => {
        try {
            let objectKey = fileUrl;
            if (objectKey.includes('aliyuncs.com')) {
                const urlParts = objectKey.split('.com/');
                if (urlParts.length > 1) {
                    objectKey = decodeURIComponent(urlParts[1].split('?')[0]);
                }
            }
            const proxyUrl = uploadApi.getProxyUrl(objectKey);
            setPreviewUrl(proxyUrl);
        } catch (err) {
            console.error('Preview error:', err);
        }
    };

    const recordView = async () => {
        try {
            await paperApi.recordView(id);
        } catch (err) {
            console.error('Failed to record view:', err);
        }
    };

    const handleDownload = async () => {
        try {
            const response = await paperApi.recordDownload(id);
            window.open(response.data.download_url, '_blank');
            setSnackbar({ open: true, message: '开始下载', severity: 'success' });
            fetchPaper();
        } catch (err) {
            setSnackbar({ open: true, message: err.detail || '下载失败', severity: 'error' });
        }
    };

    const handleToggleFavorite = async () => {
        try {
            if (paper.is_favorited) {
                await paperApi.removeFavorite(id);
                setSnackbar({ open: true, message: '取消收藏成功', severity: 'success' });
            } else {
                await paperApi.addFavorite(id);
                setSnackbar({ open: true, message: '收藏成功', severity: 'success' });
            }
            fetchPaper();
        } catch (err) {
            setSnackbar({ open: true, message: err.detail || '操作失败', severity: 'error' });
        }
    };

    const handleSubmitRating = async () => {
        if (userRating === 0) {
            setSnackbar({ open: true, message: '请选择评分', severity: 'warning' });
            return;
        }
        try {
            await paperApi.ratePaper({
                paper_id: parseInt(id),
                score: userRating,
                comment: userComment
            });
            setSnackbar({ open: true, message: '评分成功', severity: 'success' });
            setRatingDialog(false);
            fetchPaper();
        } catch (err) {
            setSnackbar({ open: true, message: err.detail || '评分失败', severity: 'error' });
        }
    };

    const onDocumentLoadSuccess = ({ numPages }) => {
        console.log('PDF loaded successfully, pages:', numPages);
        setNumPages(numPages);
        setPdfLoading(false);
    };

    const onDocumentLoadError = (error) => {
        console.error('PDF load error:', error);
        setPdfLoading(false);
        setSnackbar({ open: true, message: 'PDF加载失败，请尝试下载查看', severity: 'error' });
    };

    const goToPrevPage = () => setPageNumber((prev) => Math.max(prev - 1, 1));
    const goToNextPage = () => setPageNumber((prev) => Math.min(prev + 1, numPages || 1));
    const zoomIn = () => setScale((prev) => Math.min(prev + 0.2, 2.5));
    const zoomOut = () => setScale((prev) => Math.max(prev - 0.2, 0.5));

    const isPreviewable = (fileType) => {
        const previewableTypes = ['pdf', 'jpg', 'jpeg', 'png'];
        return previewableTypes.includes(fileType?.toLowerCase());
    };

    const getExamTypeName = (type) => {
        const types = { midterm: '期中考试', final: '期末考试', quiz: '随堂测验', mock: '模拟考试' };
        return types[type] || type;
    };

    const getPaperTypeName = (type) => {
        const types = { exam: '试卷', answer: '答案', both: '试卷+答案' };
        return types[type] || type;
    };

    const getSemesterName = (semester) => {
        const semesters = { fall: '上学期', spring: '下学期' };
        return semesters[semester] || semester;
    };

    if (loading || !paper) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box sx={{ bgcolor: '#f5f7fa', minHeight: '100vh', py: 3 }}>
            <Container maxWidth="xl">
                <Grid container spacing={3}>
                    {/* 左侧主要区域 - 合并为一个大卡片 */}
                    <Grid item xs={12} md={9}>
                        <Paper elevation={1} sx={{ borderRadius: 2, overflow: 'hidden' }}>
                            {/* 面包屑导航 - 移到卡片内部 */}
                            <Box sx={{ px: 3, pt: 2, pb: 1 }}>
                                <Breadcrumbs sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
                                    <Link underline="hover" color="inherit" href="/" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                        <HomeOutlined style={{ fontSize: 14 }} />
                                        首页
                                    </Link>
                                    <Link underline="hover" color="inherit" onClick={() => navigate('/repository/list')} sx={{ cursor: 'pointer' }}>
                                        试卷库
                                    </Link>
                                    <Typography color="text.primary" fontSize="0.75rem">试卷详情</Typography>
                                </Breadcrumbs>
                            </Box>

                            {/* 试卷头部信息 */}
                            <Box sx={{ px: 3, py: 2 }}>
                                <Stack direction="row" spacing={2} alignItems="flex-start" justifyContent="space-between">
                                    <Stack direction="row" spacing={2} alignItems="center" sx={{ flexGrow: 1 }}>
                                        {getFileIcon(paper.file_type)}
                                        <Box sx={{ flexGrow: 1 }}>
                                            <Typography variant="h4" sx={{ fontWeight: 600, mb: 1.5, lineHeight: 1.3 }}>
                                                {paper.title || paper.file_name || '未命名试卷'}
                                            </Typography>
                                            
                                            {/* 元数据标签 */}
                                            <Stack direction="row" spacing={1} sx={{ mb: 1.5 }} flexWrap="wrap" useFlexGap>
                                                <Chip label={paper.year ? `${paper.year}年` : '未知年份'} size="small" variant="outlined" />
                                                <Chip label={getSemesterName(paper.semester)} size="small" variant="outlined" />
                                                {paper.exam_type && <Chip label={getExamTypeName(paper.exam_type)} size="small" variant="outlined" />}
                                                <Chip label={`${(paper.file_size / 1024 / 1024).toFixed(2)} MB`} size="small" variant="outlined" />
                                            </Stack>

                                            {/* 分类标签 */}
                                            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                                                <Chip label={getPaperTypeName(paper.paper_type)} size="small" color="primary" sx={{ opacity: 0.8 }} />
                                                {paper.category && <Chip label={paper.category.name} size="small" color="primary" variant="outlined" sx={{ opacity: 0.7 }} />}
                                                {paper.college && <Chip label={paper.college.name} size="small" variant="outlined" sx={{ opacity: 0.7 }} />}
                                            </Stack>
                                        </Box>
                                    </Stack>

                                    {/* 统计信息 - 右对齐 */}
                                    <Stack spacing={1} sx={{ color: 'text.secondary', fontSize: '0.875rem', textAlign: 'right', minWidth: 120 }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, justifyContent: 'flex-end' }}>
                                            <EyeOutlined style={{ fontSize: 16 }} />
                                            <Typography variant="body2">{paper.view_count || 0}</Typography>
                                        </Box>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, justifyContent: 'flex-end' }}>
                                            <DownloadOutlined style={{ fontSize: 16 }} />
                                            <Typography variant="body2">{paper.download_count || 0}</Typography>
                                        </Box>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, justifyContent: 'flex-end' }}>
                                            <StarOutlined style={{ fontSize: 16 }} />
                                            <Typography variant="body2">{paper.favorite_count || 0}</Typography>
                                        </Box>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, justifyContent: 'flex-end' }}>
                                            <Rating value={paper.score || 0} readOnly precision={0.1} size="small" sx={{ color: '#faad14' }} />
                                            <Typography variant="caption">
                                                {paper.score ? paper.score.toFixed(1) : '0.0'}
                                            </Typography>
                                        </Box>
                                    </Stack>
                                </Stack>
                            </Box>

                            {/* 极细分隔线 */}
                            <Divider sx={{ borderColor: '#f0f0f0' }} />

                            {/* PDF预览区 - 无缝融合 */}
                            {isPreviewable(paper.file_type) && previewUrl ? (
                                <Box sx={{ position: 'relative', bgcolor: '#f5f5f5', minHeight: 800 }}>
                                    {/* 预览内容 */}
                                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', p: 3 }}>
                                        {paper.file_type?.toLowerCase() === 'pdf' ? (
                                            <>
                                                {pdfLoading && (
                                                    <Box sx={{ position: 'absolute', zIndex: 1 }}>
                                                        <CircularProgress />
                                                    </Box>
                                                )}
                                                <Document 
                                                    file={previewUrl} 
                                                    onLoadSuccess={onDocumentLoadSuccess} 
                                                    onLoadError={onDocumentLoadError}
                                                    loading={<CircularProgress />}
                                                >
                                                    <Page 
                                                        pageNumber={pageNumber} 
                                                        scale={scale} 
                                                        renderTextLayer={false} 
                                                        renderAnnotationLayer={false}
                                                        loading={<CircularProgress />}
                                                    />
                                                </Document>
                                            </>
                                        ) : (
                                            <img src={previewUrl} alt="预览" style={{ maxWidth: '100%', maxHeight: 800, objectFit: 'contain' }} />
                                        )}
                                    </Box>

                                    {/* 悬浮工具栏 - 底部中央 */}
                                    {paper.file_type?.toLowerCase() === 'pdf' && numPages && (
                                        <Box
                                            sx={{
                                                position: 'absolute',
                                                bottom: 24,
                                                left: '50%',
                                                transform: 'translateX(-50%)',
                                                bgcolor: 'rgba(255, 255, 255, 0.95)',
                                                backdropFilter: 'blur(10px)',
                                                borderRadius: '20px',
                                                px: 2,
                                                py: 1,
                                                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                                                zIndex: 10
                                            }}
                                        >
                                            <Stack direction="row" spacing={1} alignItems="center">
                                                <IconButton size="small" onClick={zoomOut}><ZoomOutOutlined /></IconButton>
                                                <Typography variant="body2" sx={{ minWidth: 50, textAlign: 'center' }}>
                                                    {Math.round(scale * 100)}%
                                                </Typography>
                                                <IconButton size="small" onClick={zoomIn}><ZoomInOutlined /></IconButton>
                                                <Divider orientation="vertical" flexItem sx={{ mx: 1 }} />
                                                <IconButton size="small" onClick={goToPrevPage} disabled={pageNumber <= 1}><LeftOutlined /></IconButton>
                                                <Typography variant="body2" sx={{ minWidth: 60, textAlign: 'center' }}>
                                                    {pageNumber} / {numPages}
                                                </Typography>
                                                <IconButton size="small" onClick={goToNextPage} disabled={pageNumber >= numPages}><RightOutlined /></IconButton>
                                                <Divider orientation="vertical" flexItem sx={{ mx: 1 }} />
                                                <IconButton size="small" onClick={() => setFullscreenDialog(true)}><FullscreenOutlined /></IconButton>
                                            </Stack>
                                        </Box>
                                    )}
                                </Box>
                            ) : (
                                <Box sx={{ p: 8, textAlign: 'center', bgcolor: '#fafafa' }}>
                                    {getFileIcon(paper.file_type)}
                                    <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>暂不支持在线预览</Typography>
                                    <Typography variant="body2" color="text.secondary">请下载文件后查看</Typography>
                                </Box>
                            )}

                            {/* 试卷描述 */}
                            {paper.description && (
                                <>
                                    <Divider sx={{ borderColor: '#f0f0f0' }} />
                                    <Box sx={{ px: 3, py: 3 }}>
                                        <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>试卷描述</Typography>
                                        <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.8 }}>
                                            {paper.description}
                                        </Typography>
                                    </Box>
                                </>
                            )}
                        </Paper>
                    </Grid>

                    {/* 右侧侧边栏 - 悬浮与强调 */}
                    <Grid item xs={12} md={3}>
                        <Stack spacing={3} sx={{ position: 'sticky', top: 24 }}>
                            {/* 核心操作卡片 - 增强阴影 */}
                            <Paper elevation={3} sx={{ p: 2.5, borderRadius: 2 }}>
                                <Stack spacing={2}>
                                    <AnimateButton>
                                        <Button
                                            fullWidth
                                            variant="contained"
                                            size="large"
                                            startIcon={<DownloadOutlined />}
                                            onClick={handleDownload}
                                            sx={{
                                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                                py: 1.8,
                                                fontSize: '1.1rem',
                                                fontWeight: 600,
                                                boxShadow: '0 4px 12px rgba(102, 126, 234, 0.4)',
                                                '&:hover': { 
                                                    background: 'linear-gradient(135deg, #5568d3 0%, #6a3f8f 100%)',
                                                    boxShadow: '0 6px 16px rgba(102, 126, 234, 0.5)'
                                                }
                                            }}
                                        >
                                            下载试卷
                                        </Button>
                                    </AnimateButton>

                                    {isPreviewable(paper.file_type) && (
                                        <Button
                                            fullWidth
                                            variant="outlined"
                                            size="large"
                                            startIcon={<FullscreenOutlined />}
                                            onClick={() => setFullscreenDialog(true)}
                                            sx={{ py: 1.5, borderWidth: 2 }}
                                        >
                                            全屏预览
                                        </Button>
                                    )}

                                    <Divider sx={{ my: 1 }} />

                                    {/* 收藏与评分 - 并排大按钮 */}
                                    <Grid container spacing={1.5}>
                                        <Grid item xs={6}>
                                            <Button
                                                fullWidth
                                                variant="outlined"
                                                onClick={handleToggleFavorite}
                                                sx={{
                                                    py: 2,
                                                    flexDirection: 'column',
                                                    gap: 0.5,
                                                    borderWidth: 2,
                                                    borderColor: paper.is_favorited ? '#faad14' : 'divider',
                                                    color: paper.is_favorited ? '#faad14' : 'text.secondary',
                                                    '&:hover': {
                                                        borderWidth: 2,
                                                        borderColor: '#faad14',
                                                        bgcolor: 'rgba(250, 173, 20, 0.04)'
                                                    }
                                                }}
                                            >
                                                {paper.is_favorited ? (
                                                    <StarFilled style={{ fontSize: 28 }} />
                                                ) : (
                                                    <StarOutlined style={{ fontSize: 28 }} />
                                                )}
                                                <Typography variant="caption" fontWeight={600}>
                                                    {paper.is_favorited ? '已收藏' : '收藏'}
                                                </Typography>
                                            </Button>
                                        </Grid>
                                        <Grid item xs={6}>
                                            <Button
                                                fullWidth
                                                variant="outlined"
                                                onClick={() => setRatingDialog(true)}
                                                sx={{
                                                    py: 2,
                                                    flexDirection: 'column',
                                                    gap: 0.5,
                                                    borderWidth: 2,
                                                    '&:hover': {
                                                        borderWidth: 2,
                                                        bgcolor: 'rgba(102, 126, 234, 0.04)'
                                                    }
                                                }}
                                            >
                                                <StarOutlined style={{ fontSize: 28 }} />
                                                <Typography variant="caption" fontWeight={600}>
                                                    {userRating > 0 ? '修改评分' : '评分'}
                                                </Typography>
                                            </Button>
                                        </Grid>
                                    </Grid>

                                    {userRating > 0 && (
                                        <>
                                            <Divider />
                                            <Box sx={{ textAlign: 'center' }}>
                                                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                                                    我的评分
                                                </Typography>
                                                <Rating value={userRating} readOnly size="medium" sx={{ color: '#faad14' }} />
                                            </Box>
                                        </>
                                    )}
                                </Stack>
                            </Paper>

                            {/* 贡献者信息 */}
                            <Paper elevation={2} sx={{ p: 2.5, borderRadius: 2 }}>
                                <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>贡献者</Typography>
                                <Stack direction="row" spacing={1.5} alignItems="center">
                                    <Avatar sx={{ bgcolor: '#667eea', width: 44, height: 44 }}>
                                        {(paper.uploader?.nickname || paper.uploader?.email || 'U').charAt(0).toUpperCase()}
                                    </Avatar>
                                    <Box>
                                        <Typography variant="body2" fontWeight={600}>
                                            {paper.uploader?.nickname || paper.uploader?.email || '匿名用户'}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            {formatDate(paper.created_at)}
                                        </Typography>
                                    </Box>
                                </Stack>
                            </Paper>

                            {/* 相关推荐 */}
                            {relatedPapers.length > 0 && (
                                <Paper elevation={2} sx={{ p: 2.5, borderRadius: 2 }}>
                                    <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>相关试卷</Typography>
                                    <List disablePadding>
                                        {relatedPapers.slice(0, 5).map((relatedPaper, index) => (
                                            <ListItem key={relatedPaper.id} disablePadding divider={index < relatedPapers.length - 1}>
                                                <ListItemButton onClick={() => navigate(`/repository/paper/${relatedPaper.id}`)} sx={{ py: 1.5 }}>
                                                    <ListItemText
                                                        primary={
                                                            <Typography variant="body2" noWrap fontWeight={500}>
                                                                {relatedPaper.title || relatedPaper.file_name}
                                                            </Typography>
                                                        }
                                                        secondary={
                                                            <Typography variant="caption" color="text.secondary">
                                                                {relatedPaper.year ? `${relatedPaper.year}年` : '未知年份'} · {getSemesterName(relatedPaper.semester)}
                                                            </Typography>
                                                        }
                                                    />
                                                </ListItemButton>
                                            </ListItem>
                                        ))}
                                    </List>
                                </Paper>
                            )}
                        </Stack>
                    </Grid>
                </Grid>
            </Container>

            {/* 全屏预览对话框 */}
            <Dialog open={fullscreenDialog} onClose={() => setFullscreenDialog(false)} maxWidth={false} fullScreen>
                <Box sx={{ bgcolor: '#2d2d2d', height: '100vh', display: 'flex', flexDirection: 'column' }}>
                    {/* 工具栏 */}
                    <Box sx={{ bgcolor: '#1a1a1a', px: 3, py: 2, borderBottom: '1px solid #404040' }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Typography variant="h6" sx={{ color: 'white', fontWeight: 500 }}>
                                {paper.file_name}
                            </Typography>
                            {paper.file_type?.toLowerCase() === 'pdf' && numPages && (
                                <Stack direction="row" spacing={2} alignItems="center">
                                    <IconButton size="small" onClick={zoomOut} sx={{ color: 'white' }}><ZoomOutOutlined /></IconButton>
                                    <Typography sx={{ color: 'white', minWidth: 60, textAlign: 'center' }}>
                                        {Math.round(scale * 100)}%
                                    </Typography>
                                    <IconButton size="small" onClick={zoomIn} sx={{ color: 'white' }}><ZoomInOutlined /></IconButton>
                                    <Divider orientation="vertical" flexItem sx={{ bgcolor: '#404040', mx: 1 }} />
                                    <IconButton size="small" onClick={goToPrevPage} disabled={pageNumber <= 1} sx={{ color: 'white' }}>
                                        <LeftOutlined />
                                    </IconButton>
                                    <Typography sx={{ color: 'white', minWidth: 80, textAlign: 'center' }}>
                                        {pageNumber} / {numPages}
                                    </Typography>
                                    <IconButton size="small" onClick={goToNextPage} disabled={pageNumber >= numPages} sx={{ color: 'white' }}>
                                        <RightOutlined />
                                    </IconButton>
                                </Stack>
                            )}
                            <Button 
                                variant="outlined" 
                                onClick={() => setFullscreenDialog(false)} 
                                sx={{ color: 'white', borderColor: 'white', '&:hover': { borderColor: 'white', bgcolor: 'rgba(255,255,255,0.1)' } }}
                            >
                                关闭
                            </Button>
                        </Stack>
                    </Box>

                    {/* 预览内容 */}
                    <Box sx={{ flexGrow: 1, overflow: 'auto', display: 'flex', justifyContent: 'center', alignItems: 'center', p: 3, bgcolor: '#525659' }}>
                        {paper.file_type?.toLowerCase() === 'pdf' ? (
                            <Document file={previewUrl} onLoadSuccess={onDocumentLoadSuccess} onLoadError={onDocumentLoadError} loading="">
                                <Page pageNumber={pageNumber} scale={scale} renderTextLayer={false} renderAnnotationLayer={false} />
                            </Document>
                        ) : (
                            <img src={previewUrl} alt="预览" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                        )}
                    </Box>
                </Box>
            </Dialog>

            {/* 评分对话框 */}
            <Dialog open={ratingDialog} onClose={() => setRatingDialog(false)} maxWidth="sm" fullWidth>
                <DialogTitle>评分试卷</DialogTitle>
                <DialogContent>
                    <Stack spacing={3} sx={{ mt: 1 }}>
                        <Box>
                            <Typography variant="subtitle2" gutterBottom>评分（1-5星）</Typography>
                            <Rating
                                value={userRating}
                                onChange={(_, newValue) => setUserRating(newValue)}
                                size="large"
                                sx={{ color: '#faad14' }}
                            />
                        </Box>
                        <TextField
                            label="评价内容（可选）"
                            multiline
                            rows={4}
                            value={userComment}
                            onChange={(e) => setUserComment(e.target.value)}
                            placeholder="分享你对这份试卷的看法..."
                            fullWidth
                        />
                    </Stack>
                </DialogContent>
                <DialogActions sx={{ p: 3 }}>
                    <Button onClick={() => setRatingDialog(false)}>取消</Button>
                    <AnimateButton>
                        <Button
                            variant="contained"
                            onClick={handleSubmitRating}
                            sx={{
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                '&:hover': { background: 'linear-gradient(135deg, #5568d3 0%, #6a3f8f 100%)' }
                            }}
                        >
                            提交评分
                        </Button>
                    </AnimateButton>
                </DialogActions>
            </Dialog>

            {/* 提示消息 */}
            <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
                <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} sx={{ width: '100%' }}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
}
