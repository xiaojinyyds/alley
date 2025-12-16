import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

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
import LinearProgress from '@mui/material/LinearProgress';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import IconButton from '@mui/material/IconButton';
import Avatar from '@mui/material/Avatar';
import Divider from '@mui/material/Divider';

// project imports
import MainCard from 'components/MainCard';
import statisticsApi from 'api/statistics';
import { formatDate } from 'utils/format';

// assets
import FileTextOutlined from '@ant-design/icons/FileTextOutlined';
import UserOutlined from '@ant-design/icons/UserOutlined';
import DownloadOutlined from '@ant-design/icons/DownloadOutlined';
import EyeOutlined from '@ant-design/icons/EyeOutlined';
import CheckCircleOutlined from '@ant-design/icons/CheckCircleOutlined';
import CloseCircleOutlined from '@ant-design/icons/CloseCircleOutlined';
import ExclamationCircleOutlined from '@ant-design/icons/ExclamationCircleOutlined';
import RightOutlined from '@ant-design/icons/RightOutlined';
import BankOutlined from '@ant-design/icons/BankOutlined';
import BookOutlined from '@ant-design/icons/BookOutlined';
import FolderOutlined from '@ant-design/icons/FolderOutlined';
import ArrowUpOutlined from '@ant-design/icons/ArrowUpOutlined';
import ArrowDownOutlined from '@ant-design/icons/ArrowDownOutlined';
import CheckOutlined from '@ant-design/icons/CheckOutlined';

// 核心指标卡片
function MetricCard({ title, value, trend, trendValue, icon, loading }) {
    const isPositive = trend === 'up';
    const trendColor = isPositive ? '#52c41a' : '#ff4d4f';
    
    return (
        <Card sx={{ height: '100%' }}>
            <CardContent>
                {loading ? (
                    <Stack spacing={1}>
                        <Skeleton width={100} height={20} />
                        <Skeleton width={120} height={50} />
                        <Skeleton width={80} height={20} />
                    </Stack>
                ) : (
                    <>
                        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
                            <Typography variant="body2" color="text.secondary">
                                {title}
                            </Typography>
                            {icon}
                        </Stack>
                        <Typography variant="h3" sx={{ mb: 0.5, fontWeight: 600 }}>
                            {value?.toLocaleString() || 0}
                        </Typography>
                        {trendValue !== undefined && (
                            <Stack direction="row" alignItems="center" spacing={0.5}>
                                {isPositive ? (
                                    <ArrowUpOutlined style={{ fontSize: 14, color: trendColor }} />
                                ) : (
                                    <ArrowDownOutlined style={{ fontSize: 14, color: trendColor }} />
                                )}
                                <Typography variant="caption" sx={{ color: trendColor, fontWeight: 500 }}>
                                    {Math.abs(trendValue)}%
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                    较昨日
                                </Typography>
                            </Stack>
                        )}
                    </>
                )}
            </CardContent>
        </Card>
    );
}

export default function AdminDashboard() {
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const response = await statisticsApi.getAdminStats();
            setStats(response.data);
        } catch (err) {
            console.error('Failed to fetch admin stats:', err);
        } finally {
            setLoading(false);
        }
    };

    // 计算趋势百分比
    const calculateTrend = (today, yesterday) => {
        if (!yesterday || yesterday === 0) return { trend: 'up', value: 100 };
        const change = ((today - yesterday) / yesterday) * 100;
        return {
            trend: change >= 0 ? 'up' : 'down',
            value: Math.abs(Math.round(change))
        };
    };

    const paperTrend = calculateTrend(stats?.today?.uploads || 0, stats?.yesterday?.uploads || 0);
    const pendingTrend = { trend: 'neutral', value: 0 };
    const userTrend = calculateTrend(stats?.today?.registrations || 0, stats?.yesterday?.registrations || 0);
    const downloadTrend = calculateTrend(stats?.today?.downloads || 0, stats?.yesterday?.downloads || 0);

    const paperTotal = stats?.papers?.total || 1;
    const approvedPercent = ((stats?.papers?.approved || 0) / paperTotal) * 100;
    const pendingPercent = ((stats?.papers?.pending || 0) / paperTotal) * 100;
    const rejectedPercent = ((stats?.papers?.rejected || 0) / paperTotal) * 100;

    return (
        <Box>
            {/* 页面标题 */}
            <Box sx={{ mb: 3 }}>
                <Typography variant="h4" sx={{ fontWeight: 600 }}>管理员控制台</Typography>
                <Typography variant="body2" color="text.secondary">系统运行状态概览</Typography>
            </Box>

            <Grid container spacing={3}>
                {/* 核心指标卡片 */}
                <Grid item xs={12} sm={6} md={3}>
                    <MetricCard
                        title="试卷总数"
                        value={stats?.papers?.total}
                        trend={paperTrend.trend}
                        trendValue={paperTrend.value}
                        icon={<FileTextOutlined style={{ fontSize: 20, color: '#667eea' }} />}
                        loading={loading}
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <MetricCard
                        title="待审核"
                        value={stats?.papers?.pending}
                        trend={pendingTrend.trend}
                        trendValue={stats?.papers?.pending > 0 ? undefined : 0}
                        icon={<ExclamationCircleOutlined style={{ fontSize: 20, color: '#faad14' }} />}
                        loading={loading}
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <MetricCard
                        title="用户总数"
                        value={stats?.users?.total}
                        trend={userTrend.trend}
                        trendValue={userTrend.value}
                        icon={<UserOutlined style={{ fontSize: 20, color: '#52c41a' }} />}
                        loading={loading}
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <MetricCard
                        title="今日下载"
                        value={stats?.today?.downloads}
                        trend={downloadTrend.trend}
                        trendValue={downloadTrend.value}
                        icon={<DownloadOutlined style={{ fontSize: 20, color: '#13c2c2' }} />}
                        loading={loading}
                    />
                </Grid>

                {/* 左侧主控区 */}
                <Grid item xs={12} md={9}>
                    <Stack spacing={3}>
                        {/* 流量趋势分析 */}
                        <MainCard title="流量趋势分析 (Traffic Analysis)">
                            {loading ? (
                                <Skeleton variant="rectangular" height={300} />
                            ) : (
                                <ResponsiveContainer width="100%" height={300}>
                                    <LineChart data={stats?.trends || []}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                        <XAxis dataKey="date" stroke="#8c8c8c" style={{ fontSize: 12 }} />
                                        <YAxis stroke="#8c8c8c" style={{ fontSize: 12 }} />
                                        <Tooltip
                                            contentStyle={{ backgroundColor: '#fff', border: '1px solid #d9d9d9', borderRadius: 4 }}
                                        />
                                        <Legend wrapperStyle={{ fontSize: 14 }} />
                                        <Line
                                            type="monotone"
                                            dataKey="views"
                                            stroke="#1890ff"
                                            strokeWidth={2}
                                            name="访问量"
                                            dot={{ fill: '#1890ff', r: 4 }}
                                            activeDot={{ r: 6 }}
                                        />
                                        <Line
                                            type="monotone"
                                            dataKey="downloads"
                                            stroke="#52c41a"
                                            strokeWidth={2}
                                            name="下载量"
                                            dot={{ fill: '#52c41a', r: 4 }}
                                            activeDot={{ r: 6 }}
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            )}
                        </MainCard>

                        {/* 待办事项 */}
                        <Grid container spacing={3}>
                            {/* 待审核试卷列表 */}
                            <Grid item xs={12} md={6}>
                                <MainCard
                                    title={
                                        <Stack direction="row" alignItems="center" spacing={1}>
                                            <Typography variant="h5">待审核试卷</Typography>
                                            {stats?.papers?.pending > 0 && (
                                                <Chip label={stats.papers.pending} size="small" color="warning" />
                                            )}
                                        </Stack>
                                    }
                                    secondary={
                                        <Button size="small" endIcon={<RightOutlined />} onClick={() => navigate('/admin/papers/review')}>
                                            查看全部
                                        </Button>
                                    }
                                >
                                    {loading ? (
                                        <Stack spacing={1}>
                                            {[1, 2, 3, 4, 5].map((i) => (<Skeleton key={i} height={40} />))}
                                        </Stack>
                                    ) : (
                                        <TableContainer>
                                            <Table size="small">
                                                <TableHead>
                                                    <TableRow>
                                                        <TableCell>试卷名称</TableCell>
                                                        <TableCell>上传时间</TableCell>
                                                        <TableCell align="center">操作</TableCell>
                                                    </TableRow>
                                                </TableHead>
                                                <TableBody>
                                                    {stats?.pending_papers?.slice(0, 5).map((paper) => (
                                                        <TableRow key={paper.id} hover>
                                                            <TableCell>
                                                                <Typography variant="body2" noWrap sx={{ maxWidth: 200 }}>
                                                                    {paper.title}
                                                                </Typography>
                                                            </TableCell>
                                                            <TableCell>
                                                                <Typography variant="caption" color="text.secondary">
                                                                    {formatDate(paper.created_at)}
                                                                </Typography>
                                                            </TableCell>
                                                            <TableCell align="center">
                                                                <Stack direction="row" spacing={0.5} justifyContent="center">
                                                                    <IconButton size="small" color="success" title="通过">
                                                                        <CheckOutlined />
                                                                    </IconButton>
                                                                    <IconButton size="small" color="error" title="驳回">
                                                                        <CloseCircleOutlined />
                                                                    </IconButton>
                                                                </Stack>
                                                            </TableCell>
                                                        </TableRow>
                                                    ))}
                                                    {(!stats?.pending_papers || stats.pending_papers.length === 0) && (
                                                        <TableRow>
                                                            <TableCell colSpan={3} align="center">
                                                                <Typography color="text.secondary" sx={{ py: 2 }}>
                                                                    暂无待审核试卷
                                                                </Typography>
                                                            </TableCell>
                                                        </TableRow>
                                                    )}
                                                </TableBody>
                                            </Table>
                                        </TableContainer>
                                    )}
                                </MainCard>
                            </Grid>

                            {/* 最新注册用户 */}
                            <Grid item xs={12} md={6}>
                                <MainCard
                                    title="最新注册用户"
                                    secondary={
                                        <Button size="small" endIcon={<RightOutlined />} onClick={() => navigate('/admin/users')}>
                                            用户管理
                                        </Button>
                                    }
                                >
                                    {loading ? (
                                        <Stack spacing={1}>
                                            {[1, 2, 3, 4, 5].map((i) => (<Skeleton key={i} height={50} />))}
                                        </Stack>
                                    ) : (
                                        <List disablePadding>
                                            {stats?.recent_users?.slice(0, 5).map((user, index) => (
                                                <ListItem
                                                    key={user.id}
                                                    divider={index < Math.min(stats.recent_users.length, 5) - 1}
                                                    secondaryAction={
                                                        <Chip label="正常" size="small" color="success" />
                                                    }
                                                >
                                                    <ListItemIcon sx={{ minWidth: 40 }}>
                                                        <Avatar sx={{ width: 32, height: 32, bgcolor: '#667eea' }}>
                                                            {(user.nickname || user.email).charAt(0).toUpperCase()}
                                                        </Avatar>
                                                    </ListItemIcon>
                                                    <ListItemText
                                                        primary={user.nickname || user.email}
                                                        secondary={formatDate(user.created_at)}
                                                        primaryTypographyProps={{ variant: 'body2' }}
                                                        secondaryTypographyProps={{ variant: 'caption' }}
                                                    />
                                                </ListItem>
                                            ))}
                                            {(!stats?.recent_users || stats.recent_users.length === 0) && (
                                                <Typography color="text.secondary" sx={{ py: 2, textAlign: 'center' }}>
                                                    暂无用户数据
                                                </Typography>
                                            )}
                                        </List>
                                    )}
                                </MainCard>
                            </Grid>
                        </Grid>
                    </Stack>
                </Grid>

                {/* 右侧侧边栏 */}
                <Grid item xs={12} md={3}>
                    <Stack spacing={3}>
                        {/* 审核状态概览 */}
                        <MainCard title="审核状态">
                            {loading ? (
                                <Stack spacing={2}>
                                    <Skeleton height={60} />
                                    <Skeleton height={60} />
                                    <Skeleton height={60} />
                                </Stack>
                            ) : (
                                <Stack spacing={2}>
                                    <Box>
                                        <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                                            <Stack direction="row" alignItems="center" spacing={1}>
                                                <CheckCircleOutlined style={{ color: '#52c41a', fontSize: 16 }} />
                                                <Typography variant="body2">已通过</Typography>
                                            </Stack>
                                            <Typography variant="body2" fontWeight={600}>{stats?.papers?.approved || 0}</Typography>
                                        </Stack>
                                        <LinearProgress variant="determinate" value={approvedPercent} color="success" sx={{ height: 6, borderRadius: 3 }} />
                                    </Box>
                                    <Box>
                                        <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                                            <Stack direction="row" alignItems="center" spacing={1}>
                                                <ExclamationCircleOutlined style={{ color: '#faad14', fontSize: 16 }} />
                                                <Typography variant="body2">待审核</Typography>
                                            </Stack>
                                            <Typography variant="body2" fontWeight={600}>{stats?.papers?.pending || 0}</Typography>
                                        </Stack>
                                        <LinearProgress variant="determinate" value={pendingPercent} color="warning" sx={{ height: 6, borderRadius: 3 }} />
                                    </Box>
                                    <Box>
                                        <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                                            <Stack direction="row" alignItems="center" spacing={1}>
                                                <CloseCircleOutlined style={{ color: '#ff4d4f', fontSize: 16 }} />
                                                <Typography variant="body2">已拒绝</Typography>
                                            </Stack>
                                            <Typography variant="body2" fontWeight={600}>{stats?.papers?.rejected || 0}</Typography>
                                        </Stack>
                                        <LinearProgress variant="determinate" value={rejectedPercent} color="error" sx={{ height: 6, borderRadius: 3 }} />
                                    </Box>
                                </Stack>
                            )}
                        </MainCard>

                        {/* 快捷操作 */}
                        <MainCard title="快捷操作">
                            <Stack spacing={1}>
                                <Button
                                    fullWidth
                                    variant="outlined"
                                    startIcon={<FileTextOutlined />}
                                    onClick={() => navigate('/admin/papers/review')}
                                    sx={{ justifyContent: 'flex-start', textAlign: 'left' }}
                                >
                                    审核试卷
                                </Button>
                                <Button
                                    fullWidth
                                    variant="outlined"
                                    startIcon={<FileTextOutlined />}
                                    onClick={() => navigate('/admin/papers/manage')}
                                    sx={{ justifyContent: 'flex-start', textAlign: 'left' }}
                                >
                                    试卷管理
                                </Button>
                                <Button
                                    fullWidth
                                    variant="outlined"
                                    startIcon={<UserOutlined />}
                                    onClick={() => navigate('/admin/users')}
                                    sx={{ justifyContent: 'flex-start', textAlign: 'left' }}
                                >
                                    用户管理
                                </Button>
                                <Divider sx={{ my: 1 }} />
                                <Button
                                    fullWidth
                                    variant="text"
                                    startIcon={<FolderOutlined />}
                                    onClick={() => navigate('/admin/categories')}
                                    sx={{ justifyContent: 'flex-start', textAlign: 'left' }}
                                >
                                    分类管理
                                </Button>
                                <Button
                                    fullWidth
                                    variant="text"
                                    startIcon={<BankOutlined />}
                                    onClick={() => navigate('/admin/colleges')}
                                    sx={{ justifyContent: 'flex-start', textAlign: 'left' }}
                                >
                                    学院管理
                                </Button>
                                <Button
                                    fullWidth
                                    variant="text"
                                    startIcon={<BookOutlined />}
                                    onClick={() => navigate('/admin/majors')}
                                    sx={{ justifyContent: 'flex-start', textAlign: 'left' }}
                                >
                                    专业管理
                                </Button>
                            </Stack>
                        </MainCard>

                        {/* 系统信息 */}
                        <MainCard title="系统信息">
                            <Stack spacing={1.5}>
                                <Box>
                                    <Typography variant="caption" color="text.secondary">课程分类</Typography>
                                    <Typography variant="h6">{stats?.totals?.categories || 0}</Typography>
                                </Box>
                                <Divider />
                                <Box>
                                    <Typography variant="caption" color="text.secondary">学院数量</Typography>
                                    <Typography variant="h6">{stats?.totals?.colleges || 0}</Typography>
                                </Box>
                                <Divider />
                                <Box>
                                    <Typography variant="caption" color="text.secondary">专业数量</Typography>
                                    <Typography variant="h6">{stats?.totals?.majors || 0}</Typography>
                                </Box>
                                <Divider />
                                <Box>
                                    <Typography variant="caption" color="text.secondary">管理员</Typography>
                                    <Typography variant="h6">{stats?.users?.admin || 0}</Typography>
                                </Box>
                            </Stack>
                        </MainCard>

                        {/* 系统公告 */}
                        <MainCard title="系统公告">
                            <Stack spacing={1}>
                                <Box>
                                    <Typography variant="caption" color="text.secondary">2024-12-16</Typography>
                                    <Typography variant="body2">系统已升级至 v2.0</Typography>
                                </Box>
                                <Divider />
                                <Box>
                                    <Typography variant="caption" color="text.secondary">2024-12-15</Typography>
                                    <Typography variant="body2">新增试卷预览功能</Typography>
                                </Box>
                                <Divider />
                                <Box>
                                    <Typography variant="caption" color="text.secondary">2024-12-14</Typography>
                                    <Typography variant="body2">优化了搜索性能</Typography>
                                </Box>
                            </Stack>
                        </MainCard>
                    </Stack>
                </Grid>
            </Grid>
        </Box>
    );
}
