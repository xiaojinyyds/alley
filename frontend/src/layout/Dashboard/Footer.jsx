// material-ui
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

export default function Footer() {
  return (
    <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', p: '24px 16px 0px', mt: 'auto' }}>
      <Typography variant="caption">
        &copy; 西南科技大学试卷收录系统
      </Typography>
      <Stack direction="row" sx={{ gap: 1.5, alignItems: 'center', justifyContent: 'space-between' }}>
        <Link href="#" variant="caption" color="text.primary">
          关于我们
        </Link>
        <Link href="#" variant="caption" color="text.primary">
          隐私政策
        </Link>
        <Link href="#" variant="caption" color="text.primary">
          服务条款
        </Link>
      </Stack>
    </Stack>
  );
}

