-- 允许试卷年份字段为空（表示未知年份）
-- 执行时间: 2024-12-16

ALTER TABLE papers 
MODIFY COLUMN year INT NULL COMMENT '年份（可为空表示未知）';
