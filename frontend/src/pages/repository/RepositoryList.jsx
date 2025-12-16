import Typography from '@mui/material/Typography';
import MainCard from 'components/MainCard';

export default function RepositoryList() {
    return (
        <MainCard title="试卷库">
            <Typography variant="body2">
                这里是试卷浏览页面。列表、搜索和筛选功能将在这里实现。
            </Typography>
        </MainCard>
    );
}
