# 西南科技大学试卷收录系统

一个现代化的试卷资源管理与分享平台，为西南科技大学师生提供便捷的试卷上传、浏览、下载和管理服务。

## 📋 项目简介

本系统旨在建立一个集中化的试卷资源库，方便学生查找历年试卷进行复习，同时为教师提供试卷管理工具。系统采用前后端分离架构，提供了完善的用户权限管理、试卷审核流程和数据统计功能。

## ✨ 核心功能

### 用户端功能
- **试卷浏览**：支持按分类、学院、专业、年份、学期等多维度筛选
- **在线预览**：PDF 文件在线预览，支持翻页、缩放等操作
- **试卷下载**：一键下载试卷资源
- **试卷上传**：用户可上传试卷贡献资源
- **收藏评分**：收藏喜欢的试卷，为试卷评分
- **个人中心**：管理个人信息、查看上传记录

### 管理员功能
- **试卷审核**：审核用户上传的试卷，支持通过/拒绝操作
- **试卷管理**：编辑、删除试卷信息
- **用户管理**：管理用户账号、权限
- **分类管理**：管理课程分类（支持二级分类）
- **学院/专业管理**：维护学院和专业信息
- **数据统计**：查看访问量、下载量、用户增长等数据
- **数据可视化**：流量趋势图表、分类统计等

## 🛠 技术栈

### 前端
- **框架**：React 19 + Vite
- **路由**：React Router v7
- **UI 框架**：Material-UI v7 (Mantis Dashboard)
- **状态管理**：React Context API
- **表单处理**：Formik + Yup
- **图表库**：Recharts
- **PDF 预览**：react-pdf
- **HTTP 客户端**：Axios

### 后端
- **框架**：FastAPI (Python)
- **数据库**：MySQL
- **缓存**：Redis
- **ORM**：SQLAlchemy
- **认证**：JWT (JSON Web Token)
- **文件存储**：阿里云 OSS
- **密码加密**：Passlib + Bcrypt

## 📦 项目结构

```
.
├── backend/                 # 后端项目
│   ├── app/
│   │   ├── api/            # API 路由
│   │   ├── models/         # 数据模型
│   │   ├── schemas/        # Pydantic 模型
│   │   ├── utils/          # 工具函数
│   │   └── main.py         # 应用入口
│   ├── migrations/         # 数据库迁移脚本
│   ├── requirements.txt    # Python 依赖
│   └── run.py             # 启动脚本
│
├── frontend/               # 前端项目
│   ├── src/
│   │   ├── api/           # API 接口封装
│   │   ├── components/    # 公共组件
│   │   ├── contexts/      # Context 状态管理
│   │   ├── layout/        # 布局组件
│   │   ├── menu-items/    # 菜单配置
│   │   ├── pages/         # 页面组件
│   │   ├── routes/        # 路由配置
│   │   ├── utils/         # 工具函数
│   │   └── App.jsx        # 应用入口
│   ├── package.json       # 依赖配置
│   └── vite.config.mjs    # Vite 配置
│
└── README.md              # 项目文档
```

## 🚀 快速开始

### 环境要求

- Node.js >= 18.0
- Python >= 3.8
- MySQL >= 8.0
- Redis >= 6.0
- 阿里云 OSS 账号（用于文件存储）

### ⚠️ 部署前必读

1. **环境变量配置**：本项目使用 `.env` 文件管理敏感配置，请务必复制 `.env.example` 文件为 `.env` 并填入真实配置
2. **数据库初始化**：首次部署需要执行数据库初始化脚本
3. **OSS 配置**：需要配置阿里云 OSS 用于存储试卷文件
4. **安全提示**：生产环境部署时请修改默认密码和密钥

### 后端部署

1. **安装依赖**
```bash
cd backend
pip install -r requirements.txt
```

2. **配置环境变量**

⚠️ **重要**：复制环境变量示例文件并配置
```bash
# 复制示例文件
cp .env.example .env

# 使用编辑器打开并修改配置
# Windows: notepad .env
# Linux/Mac: nano .env 或 vim .env
```

必须配置的关键项：
- `DATABASE_URL` - MySQL 数据库连接字符串
- `SECRET_KEY` - JWT 密钥（使用 `openssl rand -hex 32` 生成）
- `REDIS_HOST` / `REDIS_PORT` - Redis 连接信息
- `OSS_ACCESS_KEY_ID` / `OSS_ACCESS_KEY_SECRET` - 阿里云 OSS 凭证
- `OSS_ENDPOINT` / `OSS_BUCKET_NAME` - OSS 配置

详细配置说明请查看 `backend/.env.example` 文件中的注释。

3. **初始化数据库**
```bash
# 执行初始化脚本
mysql -u用户名 -p数据库名 < init_db.sql

# 执行迁移脚本（如有需要）
mysql -u用户名 -p数据库名 < migrations/allow_null_year.sql
```

4. **启动后端服务**
```bash
python run.py
```

后端服务将运行在 `http://localhost:8000`

### 前端部署

1. **安装依赖**
```bash
cd frontend
npm install
# 或使用 yarn
yarn install
```

2. **配置环境变量**

⚠️ **重要**：复制环境变量示例文件并配置
```bash
# 复制示例文件
cp .env.example .env

# 使用编辑器打开并修改配置
# Windows: notepad .env
# Linux/Mac: nano .env 或 vim .env
```

必须配置的关键项：
- `VITE_API_BASE_URL` - 后端 API 地址（默认：http://localhost:8000）

详细配置说明请查看 `frontend/.env.example` 文件中的注释。

3. **启动开发服务器**
```bash
npm run dev
# 或使用 yarn
yarn dev
```

前端服务将运行在 `http://localhost:3000`

4. **构建生产版本**
```bash
npm run build
# 或使用 yarn
yarn build
```

## 📝 数据库设计

### 核心表结构

- **users** - 用户表
- **papers** - 试卷表
- **categories** - 分类表（支持二级分类）
- **colleges** - 学院表
- **majors** - 专业表
- **paper_favorites** - 试卷收藏表
- **paper_ratings** - 试卷评分表
- **paper_views** - 试卷浏览记录
- **paper_downloads** - 试卷下载记录

## 🎨 主题配色

系统采用紫色渐变主题：
- 主色调：`#667eea` → `#764ba2`
- 强调色：紫色系
- 背景色：浅灰色 `#f5f7fa`

## 📱 功能截图

（此处可添加系统截图）

## 🔐 默认账号

系统初始化后会创建默认管理员账号：
- 邮箱：`admin@swust.edu.cn`
- 密码：`admin123`

**⚠️ 请在首次登录后立即修改密码！**

## 📄 API 文档

后端启动后，访问以下地址查看 API 文档：
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 📜 开源协议

本项目采用 MIT 协议开源。


## 📮 联系方式

如有问题或建议，请通过以下方式联系：
- 提交 Issue
- 发送邮件至：support@swust.edu.cn

## 🙏 致谢

- [Material-UI](https://mui.com/) - UI 组件库
- [FastAPI](https://fastapi.tiangolo.com/) - 后端框架
- [React](https://react.dev/) - 前端框架
- [Mantis Dashboard](https://mantisdashboard.io/) - 管理后台模板

---

