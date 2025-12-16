from pydantic import BaseModel, EmailStr
from typing import Optional, List, TYPE_CHECKING
from datetime import datetime
from enum import Enum

# User Schemas (定义在前面，因为其他Schema会引用)
class UserResponse(BaseModel):
    id: int
    email: EmailStr
    username: Optional[str]
    phone: Optional[str]
    nickname: Optional[str]
    role: str
    status: str
    avatar_url: Optional[str]
    upload_count: int = 0
    download_count: int = 0
    paper_downloaded_count: int = 0
    created_at: datetime
    last_login_at: Optional[datetime]
    
    class Config:
        from_attributes = True

# College and Major Schemas
class CollegeBase(BaseModel):
    name: str
    code: Optional[str] = None
    description: Optional[str] = None
    sort_order: int = 0
    status: str = "active"

class CollegeCreate(CollegeBase):
    pass

class CollegeUpdate(BaseModel):
    name: Optional[str] = None
    code: Optional[str] = None
    description: Optional[str] = None
    sort_order: Optional[int] = None
    status: Optional[str] = None

class CollegeResponse(CollegeBase):
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class MajorBase(BaseModel):
    college_id: int
    name: str
    code: Optional[str] = None
    description: Optional[str] = None
    sort_order: int = 0
    status: str = "active"

class MajorCreate(MajorBase):
    pass

class MajorUpdate(BaseModel):
    college_id: Optional[int] = None
    name: Optional[str] = None
    code: Optional[str] = None
    description: Optional[str] = None
    sort_order: Optional[int] = None
    status: Optional[str] = None

class MajorResponse(MajorBase):
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class CollegeWithMajors(CollegeResponse):
    majors: List[MajorResponse] = []

# Category Schemas
class CategoryBase(BaseModel):
    name: str
    code: Optional[str] = None
    parent_id: Optional[int] = None
    level: int = 1
    description: Optional[str] = None
    sort_order: int = 0
    status: str = "active"
    icon: Optional[str] = None

class CategoryCreate(CategoryBase):
    pass

class CategoryUpdate(BaseModel):
    name: Optional[str] = None
    code: Optional[str] = None
    parent_id: Optional[int] = None
    level: Optional[int] = None
    description: Optional[str] = None
    sort_order: Optional[int] = None
    status: Optional[str] = None
    icon: Optional[str] = None

class CategoryResponse(CategoryBase):
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class CategoryWithChildren(CategoryResponse):
    children: List['CategoryResponse'] = []

# Paper Schemas
class PaperBase(BaseModel):
    title: Optional[str] = None
    category_id: int
    college_id: int
    major_id: Optional[int] = None
    year: Optional[int] = None  # 允许为空表示未知年份
    semester: str
    exam_type: str = "final"
    paper_type: str = "exam"
    description: Optional[str] = None
    tags: Optional[str] = None

class PaperCreate(PaperBase):
    file_url: str
    file_name: str
    file_size: int = 0
    file_type: str
    preview_url: Optional[str] = None

class PaperUpdate(BaseModel):
    title: Optional[str] = None
    category_id: Optional[int] = None
    college_id: Optional[int] = None
    major_id: Optional[int] = None
    year: Optional[int] = None
    semester: Optional[str] = None
    exam_type: Optional[str] = None
    paper_type: Optional[str] = None
    description: Optional[str] = None
    tags: Optional[str] = None

class PaperReview(BaseModel):
    status: str  # approved, rejected
    reject_reason: Optional[str] = None

class PaperResponse(PaperBase):
    id: int
    file_url: str
    file_name: str
    file_size: int
    file_type: str
    preview_url: Optional[str]
    status: str
    reject_reason: Optional[str]
    reviewer_id: Optional[int]
    reviewed_at: Optional[datetime]
    uploader_id: int
    view_count: int
    download_count: int
    favorite_count: int
    score: int
    score_count: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class PaperDetailResponse(PaperResponse):
    uploader: Optional[UserResponse] = None
    category: Optional[CategoryResponse] = None
    college: Optional[CollegeResponse] = None
    major: Optional[MajorResponse] = None
    is_favorited: bool = False
    user_rating: Optional[int] = None

# Paper Favorite Schemas
class PaperFavoriteCreate(BaseModel):
    paper_id: int

class PaperFavoriteResponse(BaseModel):
    id: int
    user_id: int
    paper_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

# Paper Rating Schemas
class PaperRatingCreate(BaseModel):
    paper_id: int
    score: int  # 1-5
    comment: Optional[str] = None

class PaperRatingUpdate(BaseModel):
    score: Optional[int] = None
    comment: Optional[str] = None

class PaperRatingResponse(BaseModel):
    id: int
    user_id: int
    paper_id: int
    score: int
    comment: Optional[str]
    created_at: datetime
    updated_at: datetime
    user: Optional[UserResponse] = None
    
    class Config:
        from_attributes = True

# Paper Report Schemas
class PaperReportCreate(BaseModel):
    paper_id: int
    reason: str
    description: Optional[str] = None

class PaperReportResponse(BaseModel):
    id: int
    paper_id: int
    reporter_id: int
    reason: str
    description: Optional[str]
    status: str
    handler_id: Optional[int]
    handle_result: Optional[str]
    created_at: datetime
    handled_at: Optional[datetime]
    
    class Config:
        from_attributes = True

# Request Schemas
class SendCodeRequest(BaseModel):
    email: EmailStr
    type: str = "register" # register, reset_password

class UserRegisterRequest(BaseModel):
    email: EmailStr
    password: str
    code: str
    nickname: Optional[str] = None

class UserLoginRequest(BaseModel):
    account: str 
    password: str

class ForgotPasswordRequest(BaseModel):
    email: EmailStr

class ResetPasswordRequest(BaseModel):
    email: EmailStr
    code: str
    new_password: str

# Admin User CRUD Schemas
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    nickname: str
    role: str = "user"

class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    nickname: Optional[str] = None
    role: Optional[str] = None
    status: Optional[str] = None
    password: Optional[str] = None

class UserProfileUpdate(BaseModel):
    nickname: Optional[str] = None
    phone: Optional[str] = None
    username: Optional[str] = None

class ChangePasswordRequest(BaseModel):
    old_password: str
    new_password: str

# User Stats and Profile Schemas
class UserStatsResponse(BaseModel):
    uploads_count: int = 0
    total_downloads: int = 0
    favorites_count: int = 0
    
class UserProfileResponse(BaseModel):
    user: UserResponse
    stats: UserStatsResponse

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse
