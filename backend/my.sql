create table if not exists categories
(
    id          int auto_increment
        primary key,
    name        varchar(100)                          not null comment '分类名称',
    code        varchar(50)                           null comment '分类编码（便于检索）',
    parent_id   int                                   null comment '父分类ID',
    level       int         default 1                 null comment '层级：1-一级分类，2-二级分类',
    description text                                  null comment '分类描述',
    sort_order  int         default 0                 null comment '排序权重',
    status      varchar(20) default 'active'          null comment '状态：active-启用，disabled-禁用',
    icon        varchar(100)                          null comment '图标（前端展示用）',
    created_at  timestamp   default CURRENT_TIMESTAMP null comment '创建时间',
    updated_at  timestamp   default CURRENT_TIMESTAMP null on update CURRENT_TIMESTAMP comment '更新时间',
    constraint categories_ibfk_1
        foreign key (parent_id) references categories (id)
            on delete cascade
)
    comment '课程分类表';

create index idx_status_sort
    on categories (status, sort_order);

create index parent_id
    on categories (parent_id);

create table if not exists colleges
(
    id          int auto_increment
        primary key,
    name        varchar(100)                          not null comment '学院名称',
    code        varchar(50)                           null comment '学院代码',
    description text                                  null comment '学院简介',
    sort_order  int         default 0                 null comment '排序',
    status      varchar(20) default 'active'          null comment '状态: active, inactive',
    created_at  datetime    default CURRENT_TIMESTAMP null,
    updated_at  datetime    default CURRENT_TIMESTAMP null on update CURRENT_TIMESTAMP,
    constraint uk_college_name
        unique (name)
)
    comment '学院表';

create index idx_status
    on colleges (status);

create table if not exists majors
(
    id          int auto_increment
        primary key,
    college_id  int                                   not null comment '所属学院ID',
    name        varchar(100)                          not null comment '专业名称',
    code        varchar(50)                           null comment '专业代码',
    description text                                  null comment '专业简介',
    sort_order  int         default 0                 null comment '排序',
    status      varchar(20) default 'active'          null comment '状态: active, inactive',
    created_at  datetime    default CURRENT_TIMESTAMP null,
    updated_at  datetime    default CURRENT_TIMESTAMP null on update CURRENT_TIMESTAMP,
    constraint majors_ibfk_1
        foreign key (college_id) references colleges (id)
            on delete cascade
)
    comment '专业表';

create index idx_college_id
    on majors (college_id);

create index idx_status
    on majors (status);

create table if not exists users
(
    id                     int auto_increment
        primary key,
    username               varchar(50)                           null,
    email                  varchar(100)                          not null,
    phone                  varchar(20)                           null,
    password_hash          varchar(255)                          not null,
    nickname               varchar(50)                           null,
    avatar_url             varchar(255)                          null,
    role                   varchar(20) default 'user'            null,
    status                 varchar(20) default 'active'          null,
    upload_count           int         default 0                 null comment '试卷上传数量',
    download_count         int         default 0                 null comment '试卷下载次数（用户下载别人的）',
    paper_downloaded_count int         default 0                 null comment '试卷被下载次数（自己上传的试卷被下载）',
    last_login_at          datetime                              null,
    created_at             datetime    default CURRENT_TIMESTAMP null,
    constraint ix_users_email
        unique (email),
    constraint ix_users_phone
        unique (phone),
    constraint ix_users_username
        unique (username)
);

create table if not exists papers
(
    id             int auto_increment comment '试卷ID'
        primary key,
    title          varchar(200)                            not null comment '试卷标题',
    category_id    int                                     not null comment '课程分类ID',
    college_id     int                                     null comment '学院ID（可选）',
    major_id       int                                     null comment '专业ID（可选）',
    year           int                                     not null comment '年份（如2024）',
    semester       varchar(20)                             not null comment '学期：spring-春季, fall-秋季, summer-夏季',
    exam_type      varchar(50)   default 'final'           null comment '考试类型：midterm-期中, final-期末, quiz-测验, mock-模拟',
    paper_type     varchar(20)   default 'exam'            null comment '试卷类型：exam-试卷, answer-答案, both-试卷+答案',
    file_url       varchar(500)                            not null comment '文件URL（OSS地址）',
    file_name      varchar(255)                            not null comment '原始文件名',
    file_size      bigint        default 0                 null comment '文件大小（字节）',
    file_type      varchar(20)                             not null comment '文件类型：pdf, doc, docx, jpg, png等',
    preview_url    varchar(500)                            null comment '预览图URL（可选）',
    description    text                                    null comment '试卷描述',
    tags           varchar(500)                            null comment '标签（JSON数组或逗号分隔）',
    status         varchar(20)   default 'pending'         null comment '状态：pending-待审核, approved-已通过, rejected-已拒绝, deleted-已删除',
    reject_reason  text                                    null comment '拒绝原因',
    reviewer_id    int                                     null comment '审核人ID',
    reviewed_at    datetime                                null comment '审核时间',
    uploader_id    int                                     not null comment '上传者ID',
    uploader_ip    varchar(50)                             null comment '上传者IP',
    view_count     int           default 0                 null comment '浏览次数',
    download_count int           default 0                 null comment '下载次数',
    favorite_count int           default 0                 null comment '收藏次数',
    score          decimal(3, 2) default 0.00              null comment '评分（0-5分）',
    score_count    int           default 0                 null comment '评分人数',
    created_at     datetime      default CURRENT_TIMESTAMP null comment '创建时间',
    updated_at     datetime      default CURRENT_TIMESTAMP null on update CURRENT_TIMESTAMP comment '更新时间',
    constraint fk_paper_category
        foreign key (category_id) references categories (id),
    constraint fk_paper_college
        foreign key (college_id) references colleges (id)
            on delete set null,
    constraint fk_paper_major
        foreign key (major_id) references majors (id)
            on delete set null,
    constraint fk_paper_reviewer
        foreign key (reviewer_id) references users (id)
            on delete set null,
    constraint fk_paper_uploader
        foreign key (uploader_id) references users (id)
            on delete cascade
)
    comment '试卷表';

create table if not exists paper_downloads
(
    id          int auto_increment
        primary key,
    user_id     int                                not null comment '下载用户ID',
    paper_id    int                                not null comment '试卷ID',
    download_ip varchar(50)                        null comment '下载IP',
    user_agent  varchar(500)                       null comment '用户代理',
    created_at  datetime default CURRENT_TIMESTAMP null comment '下载时间',
    constraint fk_download_paper
        foreign key (paper_id) references papers (id)
            on delete cascade,
    constraint fk_download_user
        foreign key (user_id) references users (id)
            on delete cascade
)
    comment '试卷下载记录表';

create index idx_created_at
    on paper_downloads (created_at);

create index idx_paper
    on paper_downloads (paper_id);

create index idx_user
    on paper_downloads (user_id);

create table if not exists paper_favorites
(
    id         int auto_increment
        primary key,
    user_id    int                                not null comment '用户ID',
    paper_id   int                                not null comment '试卷ID',
    created_at datetime default CURRENT_TIMESTAMP null comment '收藏时间',
    constraint uk_user_paper
        unique (user_id, paper_id),
    constraint fk_favorite_paper
        foreign key (paper_id) references papers (id)
            on delete cascade,
    constraint fk_favorite_user
        foreign key (user_id) references users (id)
            on delete cascade
)
    comment '试卷收藏表';

create index idx_paper
    on paper_favorites (paper_id);

create index idx_user
    on paper_favorites (user_id);

create table if not exists paper_ratings
(
    id         int auto_increment
        primary key,
    user_id    int                                not null comment '用户ID',
    paper_id   int                                not null comment '试卷ID',
    score      decimal(3, 2)                      not null comment '评分（1-5分）',
    comment    text                               null comment '评价内容',
    created_at datetime default CURRENT_TIMESTAMP null comment '评分时间',
    updated_at datetime default CURRENT_TIMESTAMP null on update CURRENT_TIMESTAMP comment '更新时间',
    constraint uk_user_paper
        unique (user_id, paper_id),
    constraint fk_rating_paper
        foreign key (paper_id) references papers (id)
            on delete cascade,
    constraint fk_rating_user
        foreign key (user_id) references users (id)
            on delete cascade
)
    comment '试卷评分表';

create index idx_paper
    on paper_ratings (paper_id);

create index idx_score
    on paper_ratings (score);

create table if not exists paper_reports
(
    id            int auto_increment
        primary key,
    paper_id      int                                   not null comment '试卷ID',
    reporter_id   int                                   not null comment '举报人ID',
    reason        varchar(100)                          not null comment '举报原因：copyright-侵权, error-错误, spam-垃圾, other-其他',
    description   text                                  null comment '详细描述',
    status        varchar(20) default 'pending'         null comment '状态：pending-待处理, resolved-已处理, rejected-已驳回',
    handler_id    int                                   null comment '处理人ID',
    handle_result text                                  null comment '处理结果',
    created_at    datetime    default CURRENT_TIMESTAMP null comment '举报时间',
    handled_at    datetime                              null comment '处理时间',
    constraint fk_report_handler
        foreign key (handler_id) references users (id)
            on delete set null,
    constraint fk_report_paper
        foreign key (paper_id) references papers (id)
            on delete cascade,
    constraint fk_report_reporter
        foreign key (reporter_id) references users (id)
            on delete cascade
)
    comment '试卷举报表';

create index idx_paper
    on paper_reports (paper_id);

create index idx_reporter
    on paper_reports (reporter_id);

create index idx_status
    on paper_reports (status);

create table if not exists paper_views
(
    id            int auto_increment
        primary key,
    user_id       int                                null comment '用户ID（未登录为NULL）',
    paper_id      int                                not null comment '试卷ID',
    view_ip       varchar(50)                        null comment '浏览IP',
    view_duration int      default 0                 null comment '浏览时长（秒）',
    created_at    datetime default CURRENT_TIMESTAMP null comment '浏览时间',
    constraint fk_view_paper
        foreign key (paper_id) references papers (id)
            on delete cascade,
    constraint fk_view_user
        foreign key (user_id) references users (id)
            on delete set null
)
    comment '试卷浏览记录表';

create index idx_created_at
    on paper_views (created_at);

create index idx_paper
    on paper_views (paper_id);

create index idx_user
    on paper_views (user_id);

create fulltext index ft_title_desc
    on papers (title, description);

create index idx_category
    on papers (category_id);

create index idx_college_major
    on papers (college_id, major_id);

create index idx_created_at
    on papers (created_at);

create index idx_download_count
    on papers (download_count);

create index idx_status
    on papers (status);

create index idx_uploader
    on papers (uploader_id);

create index idx_year_semester
    on papers (year, semester);

