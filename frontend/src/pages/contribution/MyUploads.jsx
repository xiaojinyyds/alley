import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// material-ui
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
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
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';

// project imports
import MainCard from 'components/MainCard';
import AnimateButton from 'components/@extended/AnimateButton';
import paperApi from 'api/paper';
import { formatDate } from 'utils/format';

// assets
import PlusOutlined from '@ant-design/icons/PlusOutlined';
import EyeOutlined from '@ant-design/icons/EyeOutlined';
import EditOutlined from '@ant-design/icons/EditOutlined';
import DeleteOutlined from '@ant-design/icons/DeleteOutlined';
import DownloadOutlined from '@ant-design/icons/DownloadOutlined';

export default function MyUploads() {
    const navigate = useNavigate();
    const [papers, setPapers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tabValue, setTabValue] = useState(0); // 0: all, 1: pending, 2: approved, 3: rejected
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
    const [deleteDialog, setDeleteDialog] = useState(false);
    const [selectedPaper, setSelectedPaper] = useState(null);

    useEffect(() => {
        fetchPapers();
    }, [tabValue]);

    const fetchPapers = async () => {
        try {
            setLoading(true);
            const statusMap = ['', 'pending', 'approved', 'rejected'];
            const params = {};
            if (tabValue > 0) {
                params.status = statusMap[tabValue];
            }
            const response = await paperApi.getMyUploads(params);
            setPapers(response.data);
        } catch (err) {
            console.error('Failed to fetch papers:', err);
            setSnackbar({ open: true, message: '获取试卷列表失败', severity: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleViewDetail = (paperId) => {
        navigate(`/repository/paper/${paperId}`);
    };

    const handleEdit = (paperId) => {
        // 跳转到编辑页面（可以复用上传页面）
        navigate(`/contribution/upload?edit=${paperId}`);
    };

    const handleDeleteClick = (paper) => {
        setSelectedPaper(paper);
        setDeleteDialog(true);
    };

    const handleDeleteConfirm = async () => {
        try {
            await paperApi.deletePaper(selectedPaper.id);
            setSnackbar({ open: true, message: '删除成功', severity: 'success' });
            setDeleteDialog(false);
            fetchPapers();
        } catch (err) {
            setSnackbar({ open: true, message: err.detail || '删除失败', severity: 'error' });
        }
    };

    const getStatusName = (status) => {
        const statusMap = {
            'pending': '待审核',
            'approved': '已通过',
            'rejected': '已拒绝'
        };
        return statusMap[status] || status;
    };

    const getStatusColor = (status) => {
        const colorMap = {
            'pending': 'warning',
            'approved': 'success',
            'rejected': 'error'
        };
        return colorMap[status] || 'default';
    };

    const getExamTypeName = (type) => {
        const types = {
            'midterm': '期中考试',
            'final': '期末考试',
            'quiz': '随堂测验',
            'mock': '模拟考试'
        };
        return types[type] || type;
    };

    const getSemesterName = (semester) => {
        const semesters = {
            'fall': '上学期',
            'spring': '下学期'
        };
        return semesters[semester] || semester;
    };

    return (
        <>
            <MainCard
                title={
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="h4">我的上传</Typography>
                        <Button
                            variant="contained"
                            startIcon={<PlusOutlined />}
                            onClick={() => navigate('/contribution/upload')}
                            sx={{
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                '&:hover': {
                                    background: 'linear-gradient(135deg, #5568d3 0%, #6a3f8f 100%)'
                                }
                            }}
                        >
                            上传试卷
                        </Button>
                    </Box>
                }
            >
                <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)} sx={{ mb: 3 }}>
                    <Tab label="全部" />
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
                                <TableCell>考试类型</TableCell>
                                <TableCell>状态</TableCell>
                                <TableCell>统计</TableCell>
                                <TableCell>上传时间</TableCell>
                                <TableCell align="center">操作</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {papers.map((paper) => (
                                <TableRow key={paper.id} hover>
                                    <TableCell>{paper.id}</TableCell>
                                    <TableCell>
                                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                            {paper.title}
                                        </Typography>
                                    </TableCell>
                                    <TableCell>
                                        {paper.year}年 / {getSemesterName(paper.semester)}
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            label={getExamTypeName(paper.exam_type)}
                                            size="small"
                                            variant="outlined"
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            label={getStatusName(paper.status)}
                                            size="small"
                                            color={getStatusColor(paper.status)}
                                        />
                                        {paper.status === 'rejected' && paper.reject_reason && (
                                            <Typography variant="caption" color="error" display="block" sx={{ mt: 0.5 }}>
                                                原因：{paper.reject_reason}
                                            </Typography>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <Stack direction="row" spacing={2} sx={{ fontSize: '0.875rem' }}>
                                            <Box>
                                                <EyeOutlined /> {paper.view_count}
                                            </Box>
                                            <Box>
                                                <DownloadOutlined /> {paper.download_count}
                                            </Box>
                                        </Stack>
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2" color="text.secondary">
                                            {formatDate(paper.created_at)}
                                        </Typography>
                                    </TableCell>
                                    <TableCell align="center">
                                        <Stack direction="row" spacing={1} justifyContent="center">
                                            <IconButton
                                                color="primary"
                                                size="small"
                                                onClick={() => handleViewDetail(paper.id)}
                                                title="查看详情"
                                            >
                                                <EyeOutlined />
                                            </IconButton>
                                            {paper.status === 'pending' && (
                                                <IconButton
                                                    color="primary"
                                                    size="small"
                                                    onClick={() => handleEdit(paper.id)}
                                                    title="编辑"
                                                >
                                                    <EditOutlined />
                                                </IconButton>
                                            )}
                                            <IconButton
                                                color="error"
                                                size="small"
                                                onClick={() => handleDeleteClick(paper)}
                                                title="删除"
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

                {papers.length === 0 && !loading && (
                    <Box sx={{ textAlign: 'center', py: 8 }}>
                        <Typography color="text.secondary" gutterBottom>
                            {tabValue === 0 ? '还没有上传任何试卷' : '暂无数据'}
                        </Typography>
                        {tabValue === 0 && (
                            <Button
                                variant="contained"
                                startIcon={<PlusOutlined />}
                                onClick={() => navigate('/contribution/upload')}
                                sx={{
                                    mt: 2,
                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                    '&:hover': {
                                        background: 'linear-gradient(135deg, #5568d3 0%, #6a3f8f 100%)'
                                    }
                                }}
                            >
                                立即上传
                            </Button>
                        )}
                    </Box>
                )}
            </MainCard>

            {/* 删除确认对话框 */}
            <Dialog open={deleteDialog} onClose={() => setDeleteDialog(false)} maxWidth="sm" fullWidth>
                <DialogTitle>确认删除</DialogTitle>
                <DialogContent>
                    <Typography>
                        确定要删除试卷 <strong>{selectedPaper?.title}</strong> 吗？
                    </Typography>
                    <Alert severity="warning" sx={{ mt: 2 }}>
                        此操作不可恢复！
                    </Alert>
                </DialogContent>
                <DialogActions sx={{ p: 3 }}>
                    <Button onClick={() => setDeleteDialog(false)}>取消</Button>
                    <AnimateButton>
                        <Button
                            variant="contained"
                            color="error"
                            onClick={handleDeleteConfirm}
                        >
                            确认删除
                        </Button>
                    </AnimateButton>
                </DialogActions>
            </Dialog>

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
