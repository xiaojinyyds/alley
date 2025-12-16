-- 更新 papers 表字段约束
-- 根据新的业务需求调整字段

-- 注意：执行此脚本前，请确保所有现有的 papers 记录都有 college_id 值
-- 检查是否有 NULL 值：
-- SELECT COUNT(*) FROM papers WHERE college_id IS NULL;
-- 如果有 NULL 值，先更新：
-- UPDATE papers SET college_id = 1 WHERE college_id IS NULL;

-- 1. 修改 title 字段为可空（试卷标题改为选填）
ALTER TABLE `papers` 
MODIFY COLUMN `title` varchar(200) DEFAULT NULL COMMENT '试卷标题（可选）';

-- 2. 修改 college_id 字段为必填（需要先删除外键约束）

-- 2.1 删除外键约束
ALTER TABLE `papers` 
DROP FOREIGN KEY `fk_paper_college`;

-- 2.2 修改字段为 NOT NULL
ALTER TABLE `papers` 
MODIFY COLUMN `college_id` int(11) NOT NULL COMMENT '学院ID（必填）';

-- 2.3 重新添加外键约束
ALTER TABLE `papers` 
ADD CONSTRAINT `fk_paper_college` 
FOREIGN KEY (`college_id`) REFERENCES `colleges` (`id`) ON DELETE RESTRICT;
