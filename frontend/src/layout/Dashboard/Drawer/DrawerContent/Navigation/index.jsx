// material-ui
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';

// project import
import NavGroup from './NavGroup';
import menuItem from 'menu-items';
import { getStoredUser } from 'utils/auth';

// ==============================|| DRAWER CONTENT - NAVIGATION ||============================== //

export default function Navigation() {
  const user = getStoredUser();
  const userRole = user?.role || 'user';

  // 根据用户角色过滤菜单项
  const filteredItems = menuItem.items.filter((item) => {
    // 如果菜单项没有roles限制，则显示
    if (!item.roles || item.roles.length === 0) {
      return true;
    }
    // 如果菜单项有roles限制，检查用户角色是否在其中
    return item.roles.includes(userRole);
  });

  const navGroups = filteredItems.map((item) => {
    switch (item.type) {
      case 'group':
        return <NavGroup key={item.id} item={item} />;
      default:
        return (
          <Typography key={item.id} variant="h6" color="error" align="center">
            Fix - Navigation Group
          </Typography>
        );
    }
  });

  return <Box sx={{ pt: 2 }}>{navGroups}</Box>;
}
