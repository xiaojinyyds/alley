import Typography from '@mui/material/Typography';
import MainCard from 'components/MainCard';

export default function Favorites() {
    return (
        <MainCard title="我的收藏">
            <Typography variant="body2">
                这里显示我收藏的试卷。
            </Typography>
        </MainCard>
    );
}
