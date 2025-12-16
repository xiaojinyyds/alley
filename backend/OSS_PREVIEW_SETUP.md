# OSS 文件预览配置指南

## 问题说明
当前预览功能触发下载而不是在浏览器中显示，这通常是由以下原因造成的：

1. **OSS Bucket 配置问题**
2. **CORS 跨域配置**
3. **浏览器安全策略**

## 解决方案

### 方案一：配置 OSS Bucket（推荐）

#### 1. 设置 CORS 规则
登录阿里云 OSS 控制台，为您的 Bucket 配置 CORS：

```xml
来源（AllowedOrigin）: *
允许 Methods: GET, POST, PUT, DELETE, HEAD
允许 Headers: *
暴露 Headers: ETag, x-oss-request-id
缓存时间（秒）: 3600
```

或使用命令行：
```bash
# 创建 cors.xml 文件
cat > cors.xml << EOF
<?xml version="1.0" encoding="UTF-8"?>
<CORSConfiguration>
    <CORSRule>
        <AllowedOrigin>*</AllowedOrigin>
        <AllowedMethod>GET</AllowedMethod>
        <AllowedMethod>POST</AllowedMethod>
        <AllowedMethod>PUT</AllowedMethod>
        <AllowedMethod>DELETE</AllowedMethod>
        <AllowedMethod>HEAD</AllowedMethod>
        <AllowedHeader>*</AllowedHeader>
        <ExposeHeader>ETag</ExposeHeader>
        <ExposeHeader>x-oss-request-id</ExposeHeader>
        <MaxAgeSeconds>3600</MaxAgeSeconds>
    </CORSRule>
</CORSConfiguration>
EOF

# 应用 CORS 配置
ossutil cors --method put oss://your-bucket-name cors.xml
```

#### 2. 设置 Bucket 访问权限
确保 Bucket 的读权限设置正确：
- **公共读**：所有人可读（推荐用于公开资源）
- **私有**：需要签名 URL 访问（当前使用）

#### 3. 验证上传时的 Headers
确保上传文件时设置了正确的 Content-Disposition：

```python
headers = {
    'Content-Type': 'application/pdf',  # 或其他类型
    'Content-Disposition': 'inline',     # 关键：inline 而不是 attachment
    'Cache-Control': 'public, max-age=3600'
}
```

### 方案二：使用第三方 PDF 查看器

#### 选项 1: PDF.js（推荐）
安装 PDF.js：
```bash
cd frontend
npm install pdfjs-dist
```

使用示例：
```javascript
import { useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';

// 配置 worker
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

function PDFViewer({ url }) {
    const [numPages, setNumPages] = useState(null);
    
    return (
        <Document
            file={url}
            onLoadSuccess={({ numPages }) => setNumPages(numPages)}
        >
            {Array.from(new Array(numPages), (el, index) => (
                <Page key={`page_${index + 1}`} pageNumber={index + 1} />
            ))}
        </Document>
    );
}
```

#### 选项 2: Google Docs Viewer
```javascript
const previewUrl = `https://docs.google.com/viewer?url=${encodeURIComponent(fileUrl)}&embedded=true`;
```

#### 选项 3: Mozilla PDF.js Viewer
```javascript
const previewUrl = `https://mozilla.github.io/pdf.js/web/viewer.html?file=${encodeURIComponent(fileUrl)}`;
```

### 方案三：使用 Object 标签（当前实现）

前端使用 `<object>` 标签嵌入 PDF：
```jsx
<object
    data={previewUrl}
    type="application/pdf"
    style={{ width: '100%', height: '100%' }}
>
    <iframe src={previewUrl} style={{ width: '100%', height: '100%' }}>
        <p>浏览器不支持预览，请下载查看</p>
    </iframe>
</object>
```

## 测试步骤

### 1. 测试 CORS 配置
```bash
curl -I -H "Origin: http://localhost:5173" \
  -H "Access-Control-Request-Method: GET" \
  -X OPTIONS \
  "https://your-bucket.oss-cn-shanghai.aliyuncs.com/test.pdf"
```

应该看到响应头包含：
```
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, POST, PUT, DELETE, HEAD
```

### 2. 测试文件响应头
```bash
curl -I "https://your-bucket.oss-cn-shanghai.aliyuncs.com/papers/test.pdf"
```

检查响应头：
```
Content-Type: application/pdf
Content-Disposition: inline
```

### 3. 浏览器测试
1. 打开浏览器开发者工具（F12）
2. 切换到 Network 标签
3. 点击预览按钮
4. 查看请求的响应头

## 常见问题

### Q1: 为什么设置了 inline 还是下载？
**A**: 可能原因：
1. OSS 上传时没有设置 Content-Disposition
2. 浏览器不支持该文件类型的内联显示
3. CORS 配置不正确

**解决方法**：
- 重新上传文件，确保设置正确的 headers
- 使用第三方 PDF 查看器
- 检查浏览器控制台的错误信息

### Q2: 跨域错误怎么办？
**A**: 
1. 检查 OSS Bucket 的 CORS 配置
2. 确保允许来源包含您的前端域名
3. 检查是否允许了必要的 HTTP 方法

### Q3: 图片可以预览但 PDF 不行？
**A**: 
- 某些浏览器对 PDF 的支持有限
- 使用 PDF.js 等专门的 PDF 查看库
- 或者提供"在新窗口打开"选项

## 推荐配置

### 生产环境
1. **OSS Bucket**: 设置为公共读
2. **CORS**: 配置允许您的域名
3. **CDN**: 使用阿里云 CDN 加速访问
4. **前端**: 使用 PDF.js 提供更好的预览体验

### 开发环境
1. **OSS Bucket**: 私有，使用签名 URL
2. **CORS**: 允许 localhost
3. **前端**: 使用 object/iframe 标签快速测试

## 当前实现状态

✅ 后端已实现：
- OSS 上传时设置 `Content-Disposition: inline`
- 预览 URL API 生成带正确参数的签名 URL
- 支持 PDF、图片等多种格式

✅ 前端已实现：
- 使用 `<object>` 标签嵌入 PDF
- 降级到 `<iframe>` 标签
- 图片使用 `<img>` 标签显示
- 提供"在新窗口打开"选项

⚠️ 需要配置：
- OSS Bucket 的 CORS 规则
- 验证上传文件的响应头

## 下一步建议

1. **立即执行**：配置 OSS Bucket 的 CORS 规则
2. **短期优化**：验证文件上传时的 headers 设置
3. **长期改进**：集成 PDF.js 提供更好的预览体验
