import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// material-ui
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import OutlinedInput from '@mui/material/OutlinedInput';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import FormHelperText from '@mui/material/FormHelperText';
import Paper from '@mui/material/Paper';
import LinearProgress from '@mui/material/LinearProgress';

// third-party
import * as Yup from 'yup';
import { Formik } from 'formik';

// project imports
import MainCard from 'components/MainCard';
import AnimateButton from 'components/@extended/AnimateButton';
import paperApi from 'api/paper';
import uploadApi from 'api/upload';
import categoryApi from 'api/category';
import collegeApi from 'api/college';
import majorApi from 'api/major';

// assets
import CloudUploadOutlined from '@ant-design/icons/CloudUploadOutlined';
import FileTextOutlined from '@ant-design/icons/FileTextOutlined';
import DeleteOutlined from '@ant-design/icons/DeleteOutlined';

export default function Upload() {
    const navigate = useNavigate();
    const [categories, setCategories] = useState([]);
    const [colleges, setColleges] = useState([]);
    const [majors, setMajors] = useState([]);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
    const [uploadedFile, setUploadedFile] = useState(null);
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        fetchCategories();
        fetchColleges();
    }, []);

    const fetchCategories = async () => {
        try {
            const response = await categoryApi.getCategories({ status: 'active' });
            setCategories(response.data);
        } catch (err) {
            console.error('Failed to fetch categories:', err);
        }
    };

    const fetchColleges = async () => {
        try {
            const response = await collegeApi.getColleges({ status: 'active' });
            setColleges(response.data);
        } catch (err) {
            console.error('Failed to fetch colleges:', err);
        }
    };

    const fetchMajors = async (collegeId) => {
        if (!collegeId) {
            setMajors([]);
            return;
        }
        try {
            const response = await majorApi.getMajors({ college_id: collegeId, status: 'active' });
            setMajors(response.data);
        } catch (err) {
            console.error('Failed to fetch majors:', err);
        }
    };

    const handleFileSelect = (event) => {
        const file = event.target.files[0];
        if (file) {
            // 验证文件类型
            const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/jpeg', 'image/png'];
            if (!allowedTypes.includes(file.type)) {
                setSnackbar({ open: true, message: '只支持 PDF、Word、JPG、PNG 格式', severity: 'error' });
                return;
            }

            // 验证文件大小（最大 50MB）
            if (file.size > 50 * 1024 * 1024) {
                setSnackbar({ open: true, message: '文件大小不能超过 50MB', severity: 'error' });
                return;
            }

            setUploadedFile(file);
        }
    };

    const handleRemoveFile = () => {
        setUploadedFile(null);
    };

    const handleSubmit = async (values, { setSubmitting, setErrors }) => {
        if (!uploadedFile) {
            setSnackbar({ open: true, message: '请选择要上传的文件', severity: 'warning' });
            setSubmitting(false);
            return;
        }

        try {
            setUploading(true);

            // 第一步：上传文件到 OSS
            const uploadResponse = await uploadApi.uploadPaper(uploadedFile);
            const { file_url, file_name, file_size, file_type } = uploadResponse.data.data;

            // 第二步：创建试卷记录
            const paperData = {
                ...values,
                file_url,
                file_name,
                file_size,
                file_type,
                preview_url: null,
                // 将空字符串转换为 null
                major_id: values.major_id || null,
                title: values.title || null,
                description: values.description || null,
                tags: values.tags || null
            };

            await paperApi.createPaper(paperData);
            
            setSnackbar({ open: true, message: '上传成功！等待管理员审核', severity: 'success' });
            
            // 2秒后跳转到我的上传页面
            setTimeout(() => {
                navigate('/contribution/my-uploads');
            }, 2000);
        } catch (err) {
            setErrors({ submit: err.detail || '上传失败' });
            setSnackbar({ open: true, message: err.detail || '上传失败', severity: 'error' });
        } finally {
            setUploading(false);
            setSubmitting(false);
        }
    };

    return (
        <>
            <MainCard title="上传试卷">
                <Formik
                    initialValues={{
                        title: '',
                        category_id: '',
                        college_id: '',
                        major_id: '',
                        year: new Date().getFullYear(),
                        semester: 'fall',
                        exam_type: 'final',
                        paper_type: 'exam',
                        description: '',
                        tags: '',
                        submit: null
                    }}
                    validationSchema={Yup.object().shape({
                        title: Yup.string().max(200, '标题不能超过200个字符'),
                        category_id: Yup.number().required('请选择课程分类'),
                        college_id: Yup.number().required('请选择学院'),
                        year: Yup.number().nullable().min(2000, '年份不能早于2000年').max(2100, '年份不能晚于2100年'),
                        semester: Yup.string().required('请选择学期'),
                        paper_type: Yup.string().required('请选择试卷类型')
                    })}
                    onSubmit={handleSubmit}
                >
                    {({ errors, handleBlur, handleChange, handleSubmit, isSubmitting, touched, values, setFieldValue }) => (
                        <form noValidate onSubmit={handleSubmit}>
                            <Grid container spacing={3}>
                                {/* 文件上传区域 */}
                                <Grid item xs={12}>
                                    <Paper
                                        sx={{
                                            p: 3,
                                            border: '2px dashed',
                                            borderColor: uploadedFile ? 'success.main' : 'grey.300',
                                            bgcolor: uploadedFile ? 'success.lighter' : 'grey.50',
                                            cursor: 'pointer',
                                            transition: 'all 0.3s',
                                            '&:hover': {
                                                borderColor: 'primary.main',
                                                bgcolor: 'primary.lighter'
                                            }
                                        }}
                                        onClick={() => !uploadedFile && document.getElementById('file-input').click()}
                                    >
                                        <input
                                            id="file-input"
                                            type="file"
                                            hidden
                                            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                                            onChange={handleFileSelect}
                                        />
                                        
                                        {uploadedFile ? (
                                            <Stack spacing={2} alignItems="center">
                                                <FileTextOutlined style={{ fontSize: 48, color: '#52c41a' }} />
                                                <Typography variant="h5">{uploadedFile.name}</Typography>
                                                <Typography variant="body2" color="text.secondary">
                                                    大小: {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                                                </Typography>
                                                <Button
                                                    variant="outlined"
                                                    color="error"
                                                    startIcon={<DeleteOutlined />}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleRemoveFile();
                                                    }}
                                                >
                                                    移除文件
                                                </Button>
                                            </Stack>
                                        ) : (
                                            <Stack spacing={2} alignItems="center">
                                                <CloudUploadOutlined style={{ fontSize: 48, color: '#999' }} />
                                                <Typography variant="h5">点击或拖拽文件到此处上传</Typography>
                                                <Typography variant="body2" color="text.secondary">
                                                    支持 PDF、Word、JPG、PNG 格式，最大 50MB
                                                </Typography>
                                            </Stack>
                                        )}
                                    </Paper>
                                </Grid>

                                {/* 试卷信息 */}
                                <Grid item xs={12}>
                                    <Typography variant="h5" gutterBottom>
                                        试卷信息
                                    </Typography>
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <InputLabel htmlFor="title">试卷标题（可选）</InputLabel>
                                    <OutlinedInput
                                        id="title"
                                        type="text"
                                        value={values.title}
                                        name="title"
                                        onBlur={handleBlur}
                                        onChange={handleChange}
                                        placeholder="例如：高等数学期末考试试卷"
                                        fullWidth
                                        error={Boolean(touched.title && errors.title)}
                                    />
                                    {touched.title && errors.title && (
                                        <FormHelperText error>{errors.title}</FormHelperText>
                                    )}
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <InputLabel htmlFor="category_id">课程分类 *</InputLabel>
                                    <Select
                                        id="category_id"
                                        value={values.category_id}
                                        name="category_id"
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        fullWidth
                                        error={Boolean(touched.category_id && errors.category_id)}
                                    >
                                        <MenuItem value="">请选择课程分类</MenuItem>
                                        {categories.map((cat) => (
                                            <MenuItem key={cat.id} value={cat.id}>
                                                {cat.name}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                    {touched.category_id && errors.category_id && (
                                        <FormHelperText error>{errors.category_id}</FormHelperText>
                                    )}
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <InputLabel htmlFor="college_id">学院 *</InputLabel>
                                    <Select
                                        id="college_id"
                                        value={values.college_id}
                                        name="college_id"
                                        onChange={(e) => {
                                            handleChange(e);
                                            fetchMajors(e.target.value);
                                            setFieldValue('major_id', '');
                                        }}
                                        onBlur={handleBlur}
                                        fullWidth
                                        error={Boolean(touched.college_id && errors.college_id)}
                                    >
                                        <MenuItem value="">请选择学院</MenuItem>
                                        {colleges.map((college) => (
                                            <MenuItem key={college.id} value={college.id}>
                                                {college.name}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                    {touched.college_id && errors.college_id && (
                                        <FormHelperText error>{errors.college_id}</FormHelperText>
                                    )}
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <InputLabel htmlFor="major_id">专业（可选）</InputLabel>
                                    <Select
                                        id="major_id"
                                        value={values.major_id}
                                        name="major_id"
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        fullWidth
                                        disabled={!values.college_id}
                                    >
                                        <MenuItem value="">请选择专业</MenuItem>
                                        {majors.map((major) => (
                                            <MenuItem key={major.id} value={major.id}>
                                                {major.name}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </Grid>

                                <Grid item xs={12} md={4}>
                                    <InputLabel htmlFor="year">年份</InputLabel>
                                    <Select
                                        id="year"
                                        value={values.year ?? ''}
                                        name="year"
                                        onChange={(e) => {
                                            const value = e.target.value === '' ? null : e.target.value;
                                            setFieldValue('year', value);
                                        }}
                                        onBlur={handleBlur}
                                        fullWidth
                                        error={Boolean(touched.year && errors.year)}
                                        displayEmpty
                                    >
                                        <MenuItem value="">未知</MenuItem>
                                        {Array.from({ length: new Date().getFullYear() - 2000 + 1 }, (_, i) => new Date().getFullYear() - i).map((year) => (
                                            <MenuItem key={year} value={year}>
                                                {year}年
                                            </MenuItem>
                                        ))}
                                    </Select>
                                    {touched.year && errors.year && (
                                        <FormHelperText error>{errors.year}</FormHelperText>
                                    )}
                                </Grid>

                                <Grid item xs={12} md={4}>
                                    <InputLabel htmlFor="semester">学期 *</InputLabel>
                                    <Select
                                        id="semester"
                                        value={values.semester}
                                        name="semester"
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        fullWidth
                                        error={Boolean(touched.semester && errors.semester)}
                                    >
                                        <MenuItem value="fall">上学期</MenuItem>
                                        <MenuItem value="spring">下学期</MenuItem>
                                    </Select>
                                    {touched.semester && errors.semester && (
                                        <FormHelperText error>{errors.semester}</FormHelperText>
                                    )}
                                </Grid>

                                <Grid item xs={12} md={4}>
                                    <InputLabel htmlFor="paper_type">试卷类型 *</InputLabel>
                                    <Select
                                        id="paper_type"
                                        value={values.paper_type}
                                        name="paper_type"
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        fullWidth
                                        error={Boolean(touched.paper_type && errors.paper_type)}
                                    >
                                        <MenuItem value="exam">试卷</MenuItem>
                                        <MenuItem value="answer">答案</MenuItem>
                                        <MenuItem value="both">试卷+答案</MenuItem>
                                    </Select>
                                    {touched.paper_type && errors.paper_type && (
                                        <FormHelperText error>{errors.paper_type}</FormHelperText>
                                    )}
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <InputLabel htmlFor="tags">标签（可选）</InputLabel>
                                    <OutlinedInput
                                        id="tags"
                                        type="text"
                                        value={values.tags}
                                        name="tags"
                                        onBlur={handleBlur}
                                        onChange={handleChange}
                                        placeholder="多个标签用逗号分隔，例如：重点,难度高"
                                        fullWidth
                                    />
                                </Grid>

                                <Grid item xs={12}>
                                    <InputLabel htmlFor="description">试卷描述（可选）</InputLabel>
                                    <TextField
                                        id="description"
                                        value={values.description}
                                        name="description"
                                        onBlur={handleBlur}
                                        onChange={handleChange}
                                        placeholder="简要描述试卷内容、难度、重点等..."
                                        fullWidth
                                        multiline
                                        rows={4}
                                    />
                                </Grid>

                                {errors.submit && (
                                    <Grid item xs={12}>
                                        <Alert severity="error">{errors.submit}</Alert>
                                    </Grid>
                                )}

                                {uploading && (
                                    <Grid item xs={12}>
                                        <LinearProgress />
                                        <Typography variant="body2" align="center" sx={{ mt: 1 }}>
                                            正在上传...
                                        </Typography>
                                    </Grid>
                                )}

                                <Grid item xs={12}>
                                    <Stack direction="row" spacing={2} justifyContent="flex-end">
                                        <Button
                                            variant="outlined"
                                            onClick={() => navigate(-1)}
                                            disabled={isSubmitting || uploading}
                                        >
                                            取消
                                        </Button>
                                        <AnimateButton>
                                            <Button
                                                type="submit"
                                                variant="contained"
                                                disabled={isSubmitting || uploading || !uploadedFile}
                                                sx={{
                                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                                    '&:hover': {
                                                        background: 'linear-gradient(135deg, #5568d3 0%, #6a3f8f 100%)'
                                                    }
                                                }}
                                            >
                                                {uploading ? '上传中...' : '提交审核'}
                                            </Button>
                                        </AnimateButton>
                                    </Stack>
                                </Grid>
                            </Grid>
                        </form>
                    )}
                </Formik>
            </MainCard>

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
