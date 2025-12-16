import Typography from '@mui/material/Typography';
import MainCard from 'components/MainCard';
import { useParams } from 'react-router-dom';

export default function RepositoryDetail() {
    const { id } = useParams();
    return (
        <MainCard title={`试卷详情: ${id}`}>
            <Typography variant="body2">
                这里是试卷详情页面。ID: {id}。预览、下载和评论功能将在这里实现。
            </Typography>
        </MainCard>
    );
}
