-- SWUST Exam Repo Database Initialization Script

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for users
-- ----------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `username` varchar(50) DEFAULT NULL,
  `email` varchar(100) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `password_hash` varchar(255) NOT NULL,
  `nickname` varchar(50) DEFAULT NULL,
  `avatar_url` varchar(255) DEFAULT NULL,
  `role` varchar(20) DEFAULT 'user',
  `status` varchar(20) DEFAULT 'active',
  `upload_count` int(11) DEFAULT '0' COMMENT '试卷上传数量',
  `download_count` int(11) DEFAULT '0' COMMENT '试卷下载次数',
  `paper_downloaded_count` int(11) DEFAULT '0' COMMENT '试卷被下载次数',
  `last_login_at` datetime DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ix_users_email` (`email`),
  UNIQUE KEY `ix_users_username` (`username`),
  UNIQUE KEY `ix_users_phone` (`phone`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ----------------------------
-- Table structure for colleges (学院表)
-- ----------------------------
DROP TABLE IF EXISTS `colleges`;
CREATE TABLE `colleges` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL COMMENT '学院名称',
  `code` varchar(50) DEFAULT NULL COMMENT '学院代码',
  `description` text COMMENT '学院简介',
  `sort_order` int(11) DEFAULT '0' COMMENT '排序',
  `status` varchar(20) DEFAULT 'active' COMMENT '状态: active, inactive',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_college_name` (`name`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='学院表';

-- ----------------------------
-- Table structure for majors (专业表)
-- ----------------------------
DROP TABLE IF EXISTS `majors`;
CREATE TABLE `majors` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `college_id` int(11) NOT NULL COMMENT '所属学院ID',
  `name` varchar(100) NOT NULL COMMENT '专业名称',
  `code` varchar(50) DEFAULT NULL COMMENT '专业代码',
  `description` text COMMENT '专业简介',
  `sort_order` int(11) DEFAULT '0' COMMENT '排序',
  `status` varchar(20) DEFAULT 'active' COMMENT '状态: active, inactive',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_college_id` (`college_id`),
  KEY `idx_status` (`status`),
  CONSTRAINT `majors_ibfk_1` FOREIGN KEY (`college_id`) REFERENCES `colleges` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='专业表';

-- ----------------------------
-- Table structure for categories (课程分类表)
-- ----------------------------
DROP TABLE IF EXISTS `categories`;
CREATE TABLE `categories` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL COMMENT '分类名称',
  `code` varchar(50) DEFAULT NULL COMMENT '分类编码（便于检索）',
  `parent_id` int(11) DEFAULT NULL COMMENT '父分类ID',
  `level` int(11) DEFAULT 1 COMMENT '层级：1-一级分类，2-二级分类',
  `description` text DEFAULT NULL COMMENT '分类描述',
  `sort_order` int(11) DEFAULT 0 COMMENT '排序权重',
  `status` varchar(20) DEFAULT 'active' COMMENT '状态：active-启用，disabled-禁用',
  `icon` varchar(100) DEFAULT NULL COMMENT '图标（前端展示用）',
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `parent_id` (`parent_id`),
  KEY `idx_status_sort` (`status`, `sort_order`),
  CONSTRAINT `categories_ibfk_1` FOREIGN KEY (`parent_id`) REFERENCES `categories` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='课程分类表';


-- ----------------------------
-- Table structure for papers
-- ----------------------------
DROP TABLE IF EXISTS `papers`;
CREATE TABLE `papers` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `title` varchar(200) DEFAULT NULL,
  `course_id` int(11) DEFAULT NULL,
  `semester` varchar(50) DEFAULT NULL,
  `year` int(11) DEFAULT NULL,
  `file_url` varchar(500) DEFAULT NULL,
  `file_type` varchar(20) DEFAULT NULL,
  `uploader_id` int(11) DEFAULT NULL,
  `status` varchar(20) DEFAULT 'approved',
  `description` text,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `downloads` int(11) DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `course_id` (`course_id`),
  KEY `uploader_id` (`uploader_id`),
  CONSTRAINT `papers_ibfk_1` FOREIGN KEY (`course_id`) REFERENCES `categories` (`id`),
  CONSTRAINT `papers_ibfk_2` FOREIGN KEY (`uploader_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ----------------------------
-- Table structure for answers
-- ----------------------------
DROP TABLE IF EXISTS `answers`;
CREATE TABLE `answers` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `paper_id` int(11) DEFAULT NULL,
  `file_url` varchar(500) DEFAULT NULL,
  `uploader_id` int(11) DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `paper_id` (`paper_id`),
  KEY `uploader_id` (`uploader_id`),
  CONSTRAINT `answers_ibfk_1` FOREIGN KEY (`paper_id`) REFERENCES `papers` (`id`),
  CONSTRAINT `answers_ibfk_2` FOREIGN KEY (`uploader_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ----------------------------
-- 插入示例数据 - 学院
-- ----------------------------
INSERT INTO `colleges` (`name`, `code`, `description`, `sort_order`) VALUES
('计算机科学与技术学院', 'CS', '培养计算机科学与技术专业人才', 1),
('信息工程学院', 'IE', '培养信息工程相关专业人才', 2),
('经济管理学院', 'EM', '培养经济管理类专业人才', 3),
('外国语学院', 'FL', '培养外语类专业人才', 4),
('理学院', 'SC', '培养理学类专业人才', 5);

-- ----------------------------
-- 插入示例数据 - 专业
-- ----------------------------
INSERT INTO `majors` (`college_id`, `name`, `code`, `description`, `sort_order`) VALUES
-- 计算机科学与技术学院
(1, '计算机科学与技术', 'CS01', '计算机科学与技术专业', 1),
(1, '软件工程', 'CS02', '软件工程专业', 2),
(1, '网络工程', 'CS03', '网络工程专业', 3),
(1, '物联网工程', 'CS04', '物联网工程专业', 4),
(1, '数据科学与大数据技术', 'CS05', '数据科学与大数据技术专业', 5),
-- 信息工程学院
(2, '电子信息工程', 'IE01', '电子信息工程专业', 1),
(2, '通信工程', 'IE02', '通信工程专业', 2),
(2, '自动化', 'IE03', '自动化专业', 3),
(2, '电气工程及其自动化', 'IE04', '电气工程及其自动化专业', 4),
-- 经济管理学院
(3, '工商管理', 'EM01', '工商管理专业', 1),
(3, '会计学', 'EM02', '会计学专业', 2),
(3, '金融学', 'EM03', '金融学专业', 3),
(3, '市场营销', 'EM04', '市场营销专业', 4),
-- 外国语学院
(4, '英语', 'FL01', '英语专业', 1),
(4, '日语', 'FL02', '日语专业', 2),
(4, '翻译', 'FL03', '翻译专业', 3),
-- 理学院
(5, '数学与应用数学', 'SC01', '数学与应用数学专业', 1),
(5, '应用物理学', 'SC02', '应用物理学专业', 2),
(5, '应用化学', 'SC03', '应用化学专业', 3);

-- ----------------------------
-- 插入示例数据 - 课程分类
-- ----------------------------
-- 一级分类
INSERT INTO `categories` (`name`, `code`, `level`, `description`, `sort_order`, `status`, `icon`) VALUES
('公共基础课', 'PUBLIC', 1, '全校公共基础课程', 1, 'active', 'BookOutlined'),
('专业基础课', 'MAJOR_BASE', 1, '各专业基础课程', 2, 'active', 'ReadOutlined'),
('专业核心课', 'MAJOR_CORE', 1, '各专业核心课程', 3, 'active', 'StarOutlined'),
('专业选修课', 'ELECTIVE', 1, '各专业选修课程', 4, 'active', 'AppstoreOutlined'),
('通识教育课', 'GENERAL', 1, '通识教育类课程', 5, 'active', 'GlobalOutlined');

-- 二级分类 - 公共基础课
INSERT INTO `categories` (`name`, `code`, `parent_id`, `level`, `description`, `sort_order`, `status`) VALUES
('高等数学', 'MATH101', 1, 2, '高等数学系列课程', 1, 'active'),
('线性代数', 'MATH102', 1, 2, '线性代数课程', 2, 'active'),
('概率论与数理统计', 'MATH103', 1, 2, '概率论与数理统计课程', 3, 'active'),
('大学英语', 'ENG101', 1, 2, '大学英语系列课程', 4, 'active'),
('大学物理', 'PHY101', 1, 2, '大学物理系列课程', 5, 'active'),
('思想政治理论课', 'POL101', 1, 2, '思政类课程', 6, 'active'),
('大学计算机基础', 'CS100', 1, 2, '计算机基础课程', 7, 'active');

-- 二级分类 - 专业基础课
INSERT INTO `categories` (`name`, `code`, `parent_id`, `level`, `description`, `sort_order`, `status`) VALUES
('数据结构', 'CS201', 2, 2, '数据结构与算法', 1, 'active'),
('计算机组成原理', 'CS202', 2, 2, '计算机组成原理', 2, 'active'),
('操作系统', 'CS203', 2, 2, '操作系统原理', 3, 'active'),
('计算机网络', 'CS204', 2, 2, '计算机网络原理', 4, 'active'),
('数据库原理', 'CS205', 2, 2, '数据库系统原理', 5, 'active'),
('编译原理', 'CS206', 2, 2, '编译原理与技术', 6, 'active');

-- 二级分类 - 专业核心课
INSERT INTO `categories` (`name`, `code`, `parent_id`, `level`, `description`, `sort_order`, `status`) VALUES
('软件工程', 'CS301', 3, 2, '软件工程理论与实践', 1, 'active'),
('Web开发技术', 'CS302', 3, 2, 'Web前后端开发', 2, 'active'),
('移动应用开发', 'CS303', 3, 2, '移动端应用开发', 3, 'active'),
('人工智能', 'CS304', 3, 2, '人工智能基础', 4, 'active'),
('机器学习', 'CS305', 3, 2, '机器学习算法', 5, 'active'),
('云计算技术', 'CS306', 3, 2, '云计算与大数据', 6, 'active');

-- 二级分类 - 专业选修课
INSERT INTO `categories` (`name`, `code`, `parent_id`, `level`, `description`, `sort_order`, `status`) VALUES
('信息安全', 'CS401', 4, 2, '信息安全技术', 1, 'active'),
('区块链技术', 'CS402', 4, 2, '区块链原理与应用', 2, 'active'),
('游戏开发', 'CS403', 4, 2, '游戏设计与开发', 3, 'active'),
('数据可视化', 'CS404', 4, 2, '数据可视化技术', 4, 'active'),
('自然语言处理', 'CS405', 4, 2, 'NLP技术', 5, 'active');

-- 二级分类 - 通识教育课
INSERT INTO `categories` (`name`, `code`, `parent_id`, `level`, `description`, `sort_order`, `status`) VALUES
('创新创业', 'GEN101', 5, 2, '创新创业教育', 1, 'active'),
('职业规划', 'GEN102', 5, 2, '职业生涯规划', 2, 'active'),
('心理健康', 'GEN103', 5, 2, '大学生心理健康', 3, 'active'),
('艺术鉴赏', 'GEN104', 5, 2, '艺术类通识课', 4, 'active');

SET FOREIGN_KEY_CHECKS = 1;
