from sqlalchemy import Boolean, Column, ForeignKey, Integer, String, DateTime, Enum, Text
from sqlalchemy.orm import relationship, backref
from datetime import datetime
import enum
from ..core.database import Base

class College(Base):
    __tablename__ = "colleges"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False, comment="学院名称")
    code = Column(String(50), comment="学院代码")
    description = Column(Text, comment="学院简介")
    sort_order = Column(Integer, default=0, comment="排序")
    status = Column(String(20), default="active", comment="状态")
    created_at = Column(DateTime, default=datetime.now)
    updated_at = Column(DateTime, default=datetime.now, onupdate=datetime.now)

    majors = relationship("Major", back_populates="college", cascade="all, delete-orphan")

class Major(Base):
    __tablename__ = "majors"

    id = Column(Integer, primary_key=True, index=True)
    college_id = Column(Integer, ForeignKey("colleges.id"), nullable=False, comment="所属学院ID")
    name = Column(String(100), nullable=False, comment="专业名称")
    code = Column(String(50), comment="专业代码")
    description = Column(Text, comment="专业简介")
    sort_order = Column(Integer, default=0, comment="排序")
    status = Column(String(20), default="active", comment="状态")
    created_at = Column(DateTime, default=datetime.now)
    updated_at = Column(DateTime, default=datetime.now, onupdate=datetime.now)

    college = relationship("College", back_populates="majors")

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True, nullable=True) # Optional if using email primarily
    email = Column(String(100), unique=True, index=True, nullable=False)
    phone = Column(String(20), unique=True, index=True, nullable=True)
    
    # Auth fields matching example
    password_hash = Column(String(255), nullable=False)
    nickname = Column(String(50))
    avatar_url = Column(String(255))
    role = Column(String(20), default="user") # user, admin
    status = Column(String(20), default="active") # active, disabled
    
    # 统计字段
    upload_count = Column(Integer, default=0, comment="试卷上传数量")
    download_count = Column(Integer, default=0, comment="试卷下载次数（用户下载别人的）")
    paper_downloaded_count = Column(Integer, default=0, comment="试卷被下载次数（自己上传的试卷被下载）")
    
    last_login_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.now)

    papers = relationship("Paper", back_populates="uploader", foreign_keys="Paper.uploader_id")

class Category(Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False, comment="分类名称")
    code = Column(String(50), comment="分类编码")
    parent_id = Column(Integer, ForeignKey("categories.id"), nullable=True, comment="父分类ID")
    level = Column(Integer, default=1, comment="层级") 
    description = Column(Text, comment="分类描述")
    sort_order = Column(Integer, default=0, comment="排序权重")
    status = Column(String(20), default="active", comment="状态")
    icon = Column(String(100), comment="图标")
    created_at = Column(DateTime, default=datetime.now)
    updated_at = Column(DateTime, default=datetime.now, onupdate=datetime.now)

    children = relationship("Category", backref=backref('parent', remote_side=[id]))
    papers = relationship("Paper", back_populates="category")

class Paper(Base):
    __tablename__ = "papers"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=True, comment="试卷标题")
    category_id = Column(Integer, ForeignKey("categories.id"), nullable=False, comment="课程分类ID")
    college_id = Column(Integer, ForeignKey("colleges.id"), nullable=False, comment="学院ID")
    major_id = Column(Integer, ForeignKey("majors.id"), nullable=True, comment="专业ID")
    
    # 试卷基本信息
    year = Column(Integer, nullable=True, comment="年份（可为空表示未知）")
    semester = Column(String(20), nullable=False, comment="学期")
    exam_type = Column(String(50), default="final", comment="考试类型")
    paper_type = Column(String(20), default="exam", comment="试卷类型")
    
    # 文件信息
    file_url = Column(String(500), nullable=False, comment="文件URL")
    file_name = Column(String(255), nullable=False, comment="原始文件名")
    file_size = Column(Integer, default=0, comment="文件大小")
    file_type = Column(String(20), nullable=False, comment="文件类型")
    preview_url = Column(String(500), nullable=True, comment="预览图URL")
    
    # 描述信息
    description = Column(Text, nullable=True, comment="试卷描述")
    tags = Column(String(500), nullable=True, comment="标签")
    
    # 审核相关
    status = Column(String(20), default="pending", comment="状态")
    reject_reason = Column(Text, nullable=True, comment="拒绝原因")
    reviewer_id = Column(Integer, ForeignKey("users.id"), nullable=True, comment="审核人ID")
    reviewed_at = Column(DateTime, nullable=True, comment="审核时间")
    
    # 上传者信息
    uploader_id = Column(Integer, ForeignKey("users.id"), nullable=False, comment="上传者ID")
    uploader_ip = Column(String(50), nullable=True, comment="上传者IP")
    
    # 统计信息
    view_count = Column(Integer, default=0, comment="浏览次数")
    download_count = Column(Integer, default=0, comment="下载次数")
    favorite_count = Column(Integer, default=0, comment="收藏次数")
    score = Column(Integer, default=0, comment="评分")
    score_count = Column(Integer, default=0, comment="评分人数")
    
    # 时间戳
    created_at = Column(DateTime, default=datetime.now)
    updated_at = Column(DateTime, default=datetime.now, onupdate=datetime.now)

    # 关系
    uploader = relationship("User", foreign_keys=[uploader_id], back_populates="papers")
    reviewer = relationship("User", foreign_keys=[reviewer_id])
    category = relationship("Category", back_populates="papers")
    college = relationship("College")
    major = relationship("Major")
    favorites = relationship("PaperFavorite", back_populates="paper", cascade="all, delete-orphan")
    ratings = relationship("PaperRating", back_populates="paper", cascade="all, delete-orphan")
    downloads = relationship("PaperDownload", back_populates="paper", cascade="all, delete-orphan")
    views = relationship("PaperView", back_populates="paper", cascade="all, delete-orphan")
    reports = relationship("PaperReport", back_populates="paper", cascade="all, delete-orphan")

class PaperFavorite(Base):
    __tablename__ = "paper_favorites"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    paper_id = Column(Integer, ForeignKey("papers.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.now)

    user = relationship("User")
    paper = relationship("Paper", back_populates="favorites")

class PaperRating(Base):
    __tablename__ = "paper_ratings"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    paper_id = Column(Integer, ForeignKey("papers.id"), nullable=False)
    score = Column(Integer, nullable=False, comment="评分1-5")
    comment = Column(Text, nullable=True, comment="评价内容")
    created_at = Column(DateTime, default=datetime.now)
    updated_at = Column(DateTime, default=datetime.now, onupdate=datetime.now)

    user = relationship("User")
    paper = relationship("Paper", back_populates="ratings")

class PaperDownload(Base):
    __tablename__ = "paper_downloads"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    paper_id = Column(Integer, ForeignKey("papers.id"), nullable=False)
    download_ip = Column(String(50), nullable=True)
    user_agent = Column(String(500), nullable=True)
    created_at = Column(DateTime, default=datetime.now)

    user = relationship("User")
    paper = relationship("Paper", back_populates="downloads")

class PaperView(Base):
    __tablename__ = "paper_views"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    paper_id = Column(Integer, ForeignKey("papers.id"), nullable=False)
    view_ip = Column(String(50), nullable=True)
    view_duration = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.now)

    user = relationship("User")
    paper = relationship("Paper", back_populates="views")

class PaperReport(Base):
    __tablename__ = "paper_reports"

    id = Column(Integer, primary_key=True, index=True)
    paper_id = Column(Integer, ForeignKey("papers.id"), nullable=False)
    reporter_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    reason = Column(String(100), nullable=False)
    description = Column(Text, nullable=True)
    status = Column(String(20), default="pending")
    handler_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    handle_result = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.now)
    handled_at = Column(DateTime, nullable=True)

    paper = relationship("Paper", back_populates="reports")
    reporter = relationship("User", foreign_keys=[reporter_id])
    handler = relationship("User", foreign_keys=[handler_id])


