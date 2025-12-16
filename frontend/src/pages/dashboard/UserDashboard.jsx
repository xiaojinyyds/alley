import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// material-ui
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Skeleton from '@mui/material/Skeleton';

// project imports
import MainCard from 'components/MainCard';
import statisticsApi from 'api/statistics';
import { formatDate } from 'utils/format';

// assets
import FileTextOutlined from '@ant-design/icons/FileTextOutlined';
import UserOutlined from '@ant-design/icons/UserOutlined';
import DownloadOutlined from '@ant-design/icons/DownloadOutlined';
import EyeOutlined from '@ant-design/icons/EyeOutlined';
import FireOutlined from '@ant-design/icons/FireOutlined';
import ClockCircleOutlined from '@ant-design/icons/ClockCircleOutlined';
import RightOutlined from '@ant-design/icons/RightOutlined';
import SearchOutlined from '@ant-design/icons/SearchOutlined';
import UploadOutlined from '@ant-design/icons/UploadOutlined';

// 统计卡片组件
function StatCard({ title, value, icon, color, loading }) {
    return (
        <Card sx={{ height: '100%' }}>
            <CardContent>
                <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <Box>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                            {title}
                        </Typography>
                        {loading ? (
                            <Skeleton width={80} height={40} />
                        ) : (
                            <Typography variant="h3" sx={{ color }}>
                                {value?.toLocaleString() || 0}
                            </Typography>
                        )}
                    </Box>
                    <Box
                        sx={{
                            width: 56,
                            height: 56,
                            borderRadius: 2,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: `linear-gradient(135deg, ${color}20 0%, ${color}40 100%)`
                        }}
                    >
                        {icon}
                    </Box>
                </Stack>
            </CardContent>
        </Card>
    );
}

export default function UserDashboard() {
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const response = await statisticsApi.getPublicStats();
            setStats(response.data);
        } catch (err) {
            console.error('Failed to fetch stats:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Grid container spacing={3}>
            {/* 欢迎横幅 */}
            <Grid item xs={12}>
                <MainCard
                    sx={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: 'white',
                        position: 'relative',
                        overflow: 'hidden'
                    }}
                >
                    <Box sx={{ position: 'relative', zIndex: 1 }}>
                        <Typography variant="h3" sx={{ mb: 1, color: 'white' }}>
                            欢迎来到西南科技大学试卷收录系统
                        </Typography>
                        <Typography variant="body1" sx={{ mb: 3, opacity: 0.9 }}>
                            这里收录了历年考试试卷，助你备考无忧
                        </Typography>
                        <Stack direction="row" spacing={2}>
                            <Button
                                variant="contained"
                                startIcon={<SearchOutlined />}
                                onClick={() => navigate('/repository/list')}
                                sx={{ bgcolor: 'white', color: '#667eea', '&:hover': { bgcolor: '#f5f5f5' } }}
                            >
                                浏览试卷
                            </Button>
                            <Button
                                variant="outlined"
                                startIcon={<UploadOutlined />}
                                onClick={() => navigate('/contribution/upload')}
                                sx={{ borderColor: 'white', color: 'white', '&:hover': { borderColor: 'white', bgcolor: 'rgba(255,255,255,0.1)' } }}
                            >
                                上传试卷
                            </Button>
                        </Stack>
                    </Box>
                    {/* 装饰圆形 */}
                    <Box sx={{ position: 'absolute', right: -50, top: -50, width: 200, height: 200, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.1)' }} />
                    <Box sx={{ position: 'absolute', right: 100, bottom: -80, width: 150, height: 150, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.08)' }} />
                </MainCard>
            </Grid>

            {/* 统计卡片 */}
            <Grid item xs={12} sm={6} md={3}>
                <StatCard
                    title="试卷总数"
                    value={stats?.total_papers}
                    icon={<FileTextOutlined style={{ fontSize: 28, color: '#667eea' }} />}
                    color="#667eea"
                    loading={loading}
                />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
                <StatCard
                    title="注册用户"
                    value={stats?.total_users}
                    icon={<UserOutlined style={{ fontSize: 28, color: '#52c41a' }} />}
                    color="#52c41a"
                    loading={loading}
                />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
                <StatCard
                    title="总下载量"
                    value={stats?.total_downloads}
                    icon={<DownloadOutlined style={{ fontSize: 28, color: '#faad14' }} />}
                    color="#faad14"
                    loading={loading}
                />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
                <StatCard
                    title="总浏览量"
                    value={stats?.total_views}
                    icon={<EyeOutlined style={{ fontSize: 28, color: '#13c2c2' }} />}
                    color="#13c2c2"
                    loading={loading}
                />
            </Grid>

            {/* 热门试卷 */}
            <Grid item xs={12} md={6}>
                <MainCard
                    title={
                        <Stack direction="row" alignItems="center" spacing={1}>
                            <FireOutlined style={{ color: '#ff4d4f' }} />
                            <Typography variant="h5">热门试卷</Typography>
                        </Stack>
                    }
                    secondary={
                        <Button size="small" endIcon={<RightOutlined />} onClick={() => navigate('/repository/list')}>
                            查看更多
                        </Button>
                    }
                >
                    {loading ? (
                        <Stack spacing={2}>
                            {[1, 2, 3, 4, 5].map((i) => (
                                <Skeleton key={i} height={40} />
                            ))}
                        </Stack>
                    ) : (
                        <List disablePadding>
                            {stats?.hot_papers?.map((paper, index) => (
                                <ListItem key={paper.id} disablePadding divider={index < stats.hot_papers.length - 1}>
                                    <ListItemButton onClick={() => navigate(`/repository/paper/${paper.id}`)}>
                                        <ListItemIcon sx={{ minWidth: 36 }}>
                                            <Chip
                                                label={index + 1}
                                                size="small"
                                                color={index < 3 ? 'error' : 'default'}
                                                sx={{ width: 24, height: 24, '& .MuiChip-label': { px: 0 } }}
                                            />
                                        </ListItemIcon>
                                        <ListItemText
                                            primary={paper.title}
                                            secondary={`${paper.year}年 · ${paper.download_count}次下载`}
                                            primaryTypographyProps={{ noWrap: true }}
                                        />
                                    </ListItemButton>
                                </ListItem>
                            ))}
                            {(!stats?.hot_papers || stats.hot_papers.length === 0) && (
                                <Typography color="text.secondary" sx={{ py: 2, textAlign: 'center' }}>
                                    暂无数据
                                </Typography>
                            )}
                        </List>
                    )}
                </MainCard>
            </Grid>

            {/* 最新上传 */}
            <Grid item xs={12} md={6}>
                <MainCard
                    title={
                        <Stack direction="row" alignItems="center" spacing={1}>
                            <ClockCircleOutlined style={{ color: '#1890ff' }} />
                            <Typography variant="h5">最新上传</Typography>
                        </Stack>
                    }
                    secondary={
                        <Button size="small" endIcon={<RightOutlined />} onClick={() => navigate('/repository/list')}>
                            查看更多
                        </Button>
                    }
                >
                    {loading ? (
                        <Stack spacing={2}>
                            {[1, 2, 3, 4, 5].map((i) => (
                                <Skeleton key={i} height={40} />
                            ))}
                        </Stack>
                    ) : (
                        <List disablePadding>
                            {stats?.recent_papers?.map((paper, index) => (
                                <ListItem key={paper.id} disablePadding divider={index < stats.recent_papers.length - 1}>
                                    <ListItemButton onClick={() => navigate(`/repository/paper/${paper.id}`)}>
                                        <ListItemIcon sx={{ minWidth: 36 }}>
                                            <FileTextOutlined style={{ color: '#667eea' }} />
                                        </ListItemIcon>
                                        <ListItemText
                                            primary={paper.title}
                                            secondary={`${paper.year}年 · ${formatDate(paper.created_at)}`}
                                            primaryTypographyProps={{ noWrap: true }}
                                        />
                                    </ListItemButton>
                                </ListItem>
                            ))}
                            {(!stats?.recent_papers || stats.recent_papers.length === 0) && (
                                <Typography color="text.secondary" sx={{ py: 2, textAlign: 'center' }}>
                                    暂无数据
                                </Typography>
                            )}
                        </List>
                    )}
                </MainCard>
            </Grid>

            {/* 分类统计 */}
            <Grid item xs={12}>
                <MainCard title="热门分类">
                    {loading ? (
                        <Stack direction="row" spacing={2}>
                            {[1, 2, 3, 4, 5, 6].map((i) => (
                                <Skeleton key={i} width={120} height={60} />
                            ))}
                        </Stack>
                    ) : (
                        <Grid container spacing={2}>
                            {stats?.category_stats?.map((cat) => (
                                <Grid item xs={6} sm={4} md={2} key={cat.name}>
                                    <Card
                                        sx={{
                                            textAlign: 'center',
                                            cursor: 'pointer',
                                            transition: 'all 0.3s',
                                            '&:hover': { transform: 'translateY(-4px)', boxShadow: 3 }
                                        }}
                                        onClick={() => navigate('/repository/list')}
                                    >
                                        <CardContent sx={{ py: 2 }}>
                                            <Typography variant="h4" color="primary">
                                                {cat.count}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary" noWrap>
                                                {cat.name}
                                            </Typography>
                                        </CardContent>
                                    </Card>
                                </Grid>
                            ))}
                            {(!stats?.category_stats || stats.category_stats.length === 0) && (
                                <Grid item xs={12}>
                                    <Typography color="text.secondary" sx={{ py: 2, textAlign: 'center' }}>
                                        暂无分类数据
                                    </Typography>
                                </Grid>
                            )}
                        </Grid>
                    )}
                </MainCard>
            </Grid>
        </Grid>
    );
}
