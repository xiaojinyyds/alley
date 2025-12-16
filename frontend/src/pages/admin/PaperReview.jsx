import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Document, Page, pdfjs } from 'react-pdf';

// 设置 PDF.js worker - 使用 unpkg CDN
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url
).toString();

// material-ui
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import TextField from '@mui/material/TextField';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import CircularProgress from '@mui/material/CircularProgress';

// project imports
import MainCard from 'components/MainCard';
import AnimateButton from 'components/@extended/AnimateButton';
import paperApi from 'api/paper';
import uploadApi from 'api/upload';
import { formatDate } from 'utils/format';

// assets
import CheckOutlined from '@ant-design/icons/CheckOutlined';
import CloseOutlined from '@ant-design/icons/CloseOutlined';
import EyeOutlined from '@ant-design/icons/EyeOutlined';
import FileSearchOutlined from '@ant-design/icons/FileSearchOutlined';
import LeftOutlined from '@ant-design/icons/LeftOutlined';
import RightOutlined from '@ant-design/icons/RightOutlined';
import ZoomInOutlined from '@ant-design/icons/ZoomInOutlined';
import ZoomOutOutlined from '@ant-design/icons/ZoomOutOutlined';

export default function PaperReview() {
    const navigate = useNavigate();
    const [papers, setPapers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tabValue, setTabValue] = useState(0);
    const [reviewDialog, setReviewDialog] = useState(false);
    const [selectedPaper, setSelectedPaper] = useState(null);
    const [reviewAction, setReviewAction] = useState('');
    const [rejectReason, setRejectReason] = useState('');
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
    const [previewDialog, setPreviewDialog] = useState(false);
    const [previewUrl, setPreviewUrl] = useState('');
    const [previewFileType, setPreviewFileType] = useState('');
    
    // PDF 预览状态
    const [numPages, setNumPages] = useState(null);
    const [pageNumber, setPageNumber] = useState(1);
    const [scale, setScale] = useState(1.2);
    const [pdfLoading, setPdfLoading] = useState(true);

    useEffect(() => {
        fetchPapers();
    }, [tabValue]);

    const fetchPapers = async () => {
        try {
            setLoading(true);
            const statusMap = ['pending', 'approved', 'rejected'];
            const response = await paperApi.getPapers({ status: statusMap[tabValue], limit: 100 });
            setPapers(response.data);
        } catch (err) {
            console.error('Failed to fetch papers:', err);
            setSnackbar({ open: true, message: '获取试卷列表失败', severity: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleOpenReview = (paper, action) => {
        setSelectedPaper(paper);
        setReviewAction(action);
        setRejectReason('');
        setReviewDialog(true);
    };

    const handleSubmitReview = async () => {
        if (reviewAction === 'rejected' && !rejectReason.trim()) {
            setSnackbar({ open: true, message: '请填写拒绝原因', severity: 'warning' });
            return;
        }

        try {
            await paperApi.reviewPaper(selectedPaper.id, {
                status: reviewAction,
                reject_reason: reviewAction === 'rejected' ? rejectReason : null
            });
            setSnackbar({
                open: true,
                message: reviewAction === 'approved' ? '审核通过' : '已拒绝',
                severity: 'success'
            });
            setReviewDialog(false);
            fetchPapers();
        } catch (err) {
            setSnackbar({ open: true, message: err.detail || '审核失败', severity: 'error' });
        }
    };

    const handleViewDetail = (paperId) => {
        navigate(`/repository/paper/${paperId}`);
    };

    const handlePreview = async (paper) => {
        try {
            let objectKey = paper.file_url;
            
            if (objectKey.includes('aliyuncs.com')) {
                const urlParts = objectKey.split('.com/');
                if (urlParts.length > 1) {
                    objectKey = decodeURIComponent(urlParts[1].split('?')[0]);
                }
            }
            
            // 使用后端代理URL，解决CORS问题
            const proxyUrl = uploadApi.getProxyUrl(objectKey);
            
            setPreviewUrl(proxyUrl);
            setPreviewFileType(paper.file_type?.toLowerCase() || '');
            setPageNumber(1);
            setNumPages(null);
            setPdfLoading(true);
            setPreviewDialog(true);
        } catch (err) {
            console.error('Preview error:', err);
            setSnackbar({ open: true, message: '预览失败，请尝试下载查看', severity: 'error' });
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

    const goToPrevPage = () => setPageNumber(prev => Math.max(prev - 1, 1));
    const goToNextPage = () => setPageNumber(prev => Math.min(prev + 1, numPages || 1));
    const zoomIn = () => setScale(prev => Math.min(prev + 0.2, 3));
    const zoomOut = () => setScale(prev => Math.max(prev - 0.2, 0.5));

    const isPreviewable = (fileType) => {
        const previewableTypes = ['pdf', 'jpg', 'jpeg', 'png'];
        return previewableTypes.includes(fileType?.toLowerCase());
    };

    const getStatusName = (status) => {
        const statusMap = { 'pending': '待审核', 'approved': '已通过', 'rejected': '已拒绝' };
        return statusMap[status] || status;
    };

    const getStatusColor = (status) => {
        const colorMap = { 'pending': 'warning', 'approved': 'success', 'rejected': 'error' };
        return colorMap[status] || 'default';
    };

    const handleClosePreview = () => {
        setPreviewDialog(false);
        setPreviewUrl('');
        setNumPages(null);
        setPageNumber(1);
    };

    return (
        <>
            <MainCard
                title={
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="h4">试卷审核</Typography>
                    </Box>
                }
            >
                <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)} sx={{ mb: 3 }}>
                    <Tab label="待审核" />
                    <Tab label="已通过" />
                    <Tab label="已拒绝" />
                </Tabs>

                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>ID</TableCell>
                                <TableCell>标题</TableCell>
                                <TableCell>年份/学期</TableCell>
                                <TableCell>上传者</TableCell>
                                <TableCell>上传时间</TableCell>
                                <TableCell>状态</TableCell>
                                <TableCell align="center">操作</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {papers.map((paper) => (
                                <TableRow key={paper.id} hover>
                                    <TableCell>{paper.id}</TableCell>
                                    <TableCell>
                                        <Stack spacing={0.5}>
                                            {paper.title ? (
                                                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                                    {paper.title}
                                                </Typography>
                                            ) : (
                                                <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                                                    未填写标题
                                                </Typography>
                                            )}
                                            <Typography variant="caption" color="text.secondary">
                                                文件：{paper.file_name}
                                            </Typography>
                                        </Stack>
                                    </TableCell>
                                    <TableCell>{paper.year}年 / {paper.semester}</TableCell>
                                    <TableCell>{paper.uploader_id}</TableCell>
                                    <TableCell>
                                        <Typography variant="body2" color="text.secondary">
                                            {formatDate(paper.created_at)}
                                        </Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Chip label={getStatusName(paper.status)} size="small" color={getStatusColor(paper.status)} />
                                    </TableCell>
                                    <TableCell align="center">
                                        <Stack direction="row" spacing={1} justifyContent="center">
                                            {isPreviewable(paper.file_type) && (
                                                <IconButton color="info" size="small" onClick={() => handlePreview(paper)} title="预览文件">
                                                    <FileSearchOutlined />
                                                </IconButton>
                                            )}
                                            <IconButton color="primary" size="small" onClick={() => handleViewDetail(paper.id)} title="查看详情">
                                                <EyeOutlined />
                                            </IconButton>
                                            {paper.status === 'pending' && (
                                                <>
                                                    <IconButton color="success" size="small" onClick={() => handleOpenReview(paper, 'approved')} title="通过">
                                                        <CheckOutlined />
                                                    </IconButton>
                                                    <IconButton color="error" size="small" onClick={() => handleOpenReview(paper, 'rejected')} title="拒绝">
                                                        <CloseOutlined />
                                                    </IconButton>
                                                </>
                                            )}
                                        </Stack>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>

                {papers.length === 0 && !loading && (
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                        <Typography color="text.secondary">暂无数据</Typography>
                    </Box>
                )}
            </MainCard>

            {/* 审核对话框 */}
            <Dialog open={reviewDialog} onClose={() => setReviewDialog(false)} maxWidth="sm" fullWidth>
                <DialogTitle>{reviewAction === 'approved' ? '通过审核' : '拒绝审核'}</DialogTitle>
                <DialogContent>
                    <Stack spacing={2} sx={{ mt: 1 }}>
                        <Typography variant="body2">
                            试卷：<strong>{selectedPaper?.title || selectedPaper?.file_name}</strong>
                        </Typography>
                        {reviewAction === 'rejected' && (
                            <TextField
                                label="拒绝原因 *"
                                multiline
                                rows={4}
                                value={rejectReason}
                                onChange={(e) => setRejectReason(e.target.value)}
                                placeholder="请说明拒绝的原因..."
                                fullWidth
                                required
                            />
                        )}
                        {reviewAction === 'approved' && (
                            <Alert severity="info">确认通过此试卷的审核吗？通过后将对所有用户可见。</Alert>
                        )}
                    </Stack>
                </DialogContent>
                <DialogActions sx={{ p: 3 }}>
                    <Button onClick={() => setReviewDialog(false)}>取消</Button>
                    <AnimateButton>
                        <Button variant="contained" onClick={handleSubmitReview} color={reviewAction === 'approved' ? 'success' : 'error'}>
                            确认{reviewAction === 'approved' ? '通过' : '拒绝'}
                        </Button>
                    </AnimateButton>
                </DialogActions>
            </Dialog>

            {/* PDF/图片预览对话框 */}
            <Dialog open={previewDialog} onClose={handleClosePreview} maxWidth="lg" fullWidth
                slotProps={{ paper: { sx: { height: '90vh' } } }}
            >
                <DialogTitle>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="h5">文件预览</Typography>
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
                            <Document
                                file={previewUrl}
                                onLoadSuccess={onDocumentLoadSuccess}
                                onLoadError={onDocumentLoadError}
                                loading=""
                            >
                                <Page 
                                    pageNumber={pageNumber} 
                                    scale={scale}
                                    renderTextLayer={false}
                                    renderAnnotationLayer={false}
                                />
                            </Document>
                        </Box>
                    ) : previewUrl ? (
                        <Box sx={{ width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', bgcolor: '#f5f5f5' }}>
                            <img
                                src={previewUrl}
                                alt="预览"
                                style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                                onError={() => setSnackbar({ open: true, message: '图片加载失败', severity: 'error' })}
                            />
                        </Box>
                    ) : null}
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={handleClosePreview}>关闭</Button>
                </DialogActions>
            </Dialog>

            <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
                <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} sx={{ width: '100%' }}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </>
    );
}
