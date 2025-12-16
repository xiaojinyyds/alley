import * as Yup from 'yup';

// 用户信息验证
export const userProfileSchema = Yup.object().shape({
  nickname: Yup.string()
    .max(50, '昵称不能超过50个字符')
    .required('请输入昵称'),
  phone: Yup.string()
    .matches(/^1[3-9]\d{9}$/, '请输入有效的手机号')
    .nullable()
});

// 修改密码验证
export const changePasswordSchema = Yup.object().shape({
  oldPassword: Yup.string()
    .required('请输入当前密码'),
  newPassword: Yup.string()
    .min(6, '密码至少6个字符')
    .max(32, '密码不能超过32个字符')
    .required('请输入新密码')
    .test('different', '新密码不能与当前密码相同', function(value) {
      return value !== this.parent.oldPassword;
    }),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('newPassword'), null], '两次密码输入不一致')
    .required('请确认新密码')
});

// 登录验证
export const loginSchema = Yup.object().shape({
  email: Yup.string()
    .email('请输入有效的邮箱')
    .max(255)
    .required('请输入邮箱'),
  password: Yup.string()
    .required('请输入密码')
    .test('no-leading-trailing-whitespace', '密码不能以空格开头或结尾', (value) => value === value?.trim())
    .max(32, '密码长度不能超过32位')
});

// 注册验证
export const registerSchema = Yup.object().shape({
  nickname: Yup.string()
    .max(255)
    .required('请输入昵称'),
  code: Yup.string()
    .length(6, '验证码为6位')
    .required('请输入验证码'),
  email: Yup.string()
    .email('请输入有效的邮箱')
    .max(255)
    .required('请输入邮箱'),
  password: Yup.string()
    .min(6, '密码至少6个字符')
    .max(32, '密码长度不能超过32位')
    .required('请输入密码')
});
