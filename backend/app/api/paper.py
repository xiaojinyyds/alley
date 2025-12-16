from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import or_, and_, desc, func
from typing import List, Optional
from datetime import datetime
from ..core.database import get_db
from ..models import models
from ..schemas import schemas
from ..api import deps

router = APIRouter(prefix="/papers", tags=["papers"])

@router.get("", response_model=List[schemas.PaperResponse])
def get_papers(
    skip: int = 0,
    limit: int = 20,
    status: Optional[str] = None,
    category_id: Optional[int] = None,
    college_id: Optional[int] = None,
    major_id: Optional[int] = None,
    year: Optional[int] = None,
    year_is_null: bool = False,  # 筛选年份为null的试卷
    semester: Optional[str] = None,
    exam_type: Optional[str] = None,
    paper_type: Optional[str] = None,
    keyword: Optional[str] = None,
    sort_by: str = "created_at",  # created_at, download_count, view_count, score
    order: str = "desc",
    all_status: bool = False,  # 管理员查看所有状态
    db: Session = Depends(get_db)
):
    """获取试卷列表（支持多条件筛选和排序）"""
    query = db.query(models.Paper)
    
    # 状态筛选
    if status:
        query = query.filter(models.Paper.status == status)
    elif not all_status:
        # 默认只显示已审核通过的（除非指定all_status=true）
        query = query.filter(models.Paper.status == "approved")
    
    # 分类筛选
    if category_id:
        query = query.filter(models.Paper.category_id == category_id)
    
    if college_id:
        query = query.filter(models.Paper.college_id == college_id)
    
    if major_id:
        query = query.filter(models.Paper.major_id == major_id)
    
    # 时间筛选
    if year_is_null:
        # 筛选年份为null的试卷
        query = query.filter(models.Paper.year.is_(None))
    elif year:
        query = query.filter(models.Paper.year == year)
    
    if semester:
        query = query.filter(models.Paper.semester == semester)
    
    # 类型筛选
    if exam_type:
        query = query.filter(models.Paper.exam_type == exam_type)
    
    if paper_type:
        query = query.filter(models.Paper.paper_type == paper_type)
    
    # 关键词搜索
    if keyword:
        query = query.filter(
            or_(
                models.Paper.title.contains(keyword),
                models.Paper.description.contains(keyword),
                models.Paper.tags.contains(keyword)
            )
        )
    
    # 排序
    if sort_by == "download_count":
        order_column = models.Paper.download_count
    elif sort_by == "view_count":
        order_column = models.Paper.view_count
    elif sort_by == "score":
        order_column = models.Paper.score
    else:
        order_column = models.Paper.created_at
    
    if order == "asc":
        query = query.order_by(order_column.asc())
    else:
        query = query.order_by(order_column.desc())
    
    papers = query.offset(skip).limit(limit).all()
    return papers

@router.get("/{paper_id}", response_model=schemas.PaperDetailResponse)
def get_paper(
    paper_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(deps.get_current_user)
):
    """获取试卷详情"""
    paper = db.query(models.Paper).options(
        joinedload(models.Paper.uploader),
        joinedload(models.Paper.category),
        joinedload(models.Paper.college),
        joinedload(models.Paper.major)
    ).filter(models.Paper.id == paper_id).first()
    
    if not paper:
        raise HTTPException(status_code=404, detail="试卷不存在")
    
    # 检查是否收藏
    is_favorited = db.query(models.PaperFavorite).filter(
        models.PaperFavorite.user_id == current_user.id,
        models.PaperFavorite.paper_id == paper_id
    ).first() is not None
    
    # 获取用户评分
    user_rating = db.query(models.PaperRating).filter(
        models.PaperRating.user_id == current_user.id,
        models.PaperRating.paper_id == paper_id
    ).first()
    
    # 转换为字典并添加额外字段
    paper_dict = schemas.PaperResponse.model_validate(paper).model_dump()
    paper_dict['uploader'] = schemas.UserResponse.model_validate(paper.uploader).model_dump() if paper.uploader else None
    paper_dict['category'] = schemas.CategoryResponse.model_validate(paper.category).model_dump() if paper.category else None
    paper_dict['college'] = schemas.CollegeResponse.model_validate(paper.college).model_dump() if paper.college else None
    paper_dict['major'] = schemas.MajorResponse.model_validate(paper.major).model_dump() if paper.major else None
    paper_dict['is_favorited'] = is_favorited
    paper_dict['user_rating'] = user_rating.score if user_rating else None
    
    return paper_dict

@router.post("", response_model=schemas.PaperResponse)
def create_paper(
    paper_in: schemas.PaperCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(deps.get_current_user)
):
    """上传试卷"""
    # 创建试卷
    new_paper = models.Paper(
        **paper_in.model_dump(),
        uploader_id=current_user.id,
        uploader_ip=request.client.host,
        status="pending"  # 默认待审核
    )
    
    db.add(new_paper)
    
    # 更新用户上传数量
    current_user.upload_count += 1
    
    db.commit()
    db.refresh(new_paper)
    return new_paper

@router.put("/{paper_id}", response_model=schemas.PaperResponse)
def update_paper(
    paper_id: int,
    paper_in: schemas.PaperUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(deps.get_current_user)
):
    """更新试卷信息（仅上传者或管理员）"""
    paper = db.query(models.Paper).filter(models.Paper.id == paper_id).first()
    if not paper:
        raise HTTPException(status_code=404, detail="试卷不存在")
    
    # 权限检查
    if paper.uploader_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="无权限修改此试卷")
    
    # 更新字段
    update_data = paper_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(paper, field, value)
    
    db.commit()
    db.refresh(paper)
    return paper

@router.delete("/{paper_id}")
def delete_paper(
    paper_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(deps.get_current_user)
):
    """删除试卷（仅上传者或管理员）"""
    paper = db.query(models.Paper).filter(models.Paper.id == paper_id).first()
    if not paper:
        raise HTTPException(status_code=404, detail="试卷不存在")
    
    # 权限检查
    if paper.uploader_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="无权限删除此试卷")
    
    db.delete(paper)
    
    # 更新用户上传数量
    if paper.uploader_id == current_user.id:
        current_user.upload_count = max(0, current_user.upload_count - 1)
    
    db.commit()
    return {"message": "删除成功"}

@router.post("/{paper_id}/review", response_model=schemas.PaperResponse)
def review_paper(
    paper_id: int,
    review_in: schemas.PaperReview,
    db: Session = Depends(get_db),
    current_admin: models.User = Depends(deps.get_current_active_admin)
):
    """审核试卷（管理员）"""
    paper = db.query(models.Paper).filter(models.Paper.id == paper_id).first()
    if not paper:
        raise HTTPException(status_code=404, detail="试卷不存在")
    
    if review_in.status not in ["approved", "rejected"]:
        raise HTTPException(status_code=400, detail="状态必须是 approved 或 rejected")
    
    paper.status = review_in.status
    paper.reviewer_id = current_admin.id
    paper.reviewed_at = datetime.now()
    
    if review_in.status == "rejected":
        if not review_in.reject_reason:
            raise HTTPException(status_code=400, detail="拒绝时必须提供原因")
        paper.reject_reason = review_in.reject_reason
    
    db.commit()
    db.refresh(paper)
    return paper

@router.post("/{paper_id}/view")
def record_view(
    paper_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(deps.get_current_user)
):
    """记录浏览"""
    paper = db.query(models.Paper).filter(models.Paper.id == paper_id).first()
    if not paper:
        raise HTTPException(status_code=404, detail="试卷不存在")
    
    # 记录浏览
    view = models.PaperView(
        user_id=current_user.id,
        paper_id=paper_id,
        view_ip=request.client.host
    )
    db.add(view)
    
    # 更新浏览次数
    paper.view_count += 1
    
    db.commit()
    return {"message": "记录成功"}

@router.post("/{paper_id}/download")
def record_download(
    paper_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(deps.get_current_user)
):
    """记录下载"""
    paper = db.query(models.Paper).filter(models.Paper.id == paper_id).first()
    if not paper:
        raise HTTPException(status_code=404, detail="试卷不存在")
    
    # 记录下载
    download = models.PaperDownload(
        user_id=current_user.id,
        paper_id=paper_id,
        download_ip=request.client.host,
        user_agent=request.headers.get("user-agent")
    )
    db.add(download)
    
    # 更新下载次数
    paper.download_count += 1
    
    # 更新用户下载次数
    current_user.download_count += 1
    
    # 更新上传者的被下载次数
    if paper.uploader_id != current_user.id:
        uploader = db.query(models.User).filter(models.User.id == paper.uploader_id).first()
        if uploader:
            uploader.paper_downloaded_count += 1
    
    db.commit()
    return {"message": "记录成功", "download_url": paper.file_url}

@router.post("/favorites", response_model=schemas.PaperFavoriteResponse)
def add_favorite(
    favorite_in: schemas.PaperFavoriteCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(deps.get_current_user)
):
    """收藏试卷"""
    # 检查试卷是否存在
    paper = db.query(models.Paper).filter(models.Paper.id == favorite_in.paper_id).first()
    if not paper:
        raise HTTPException(status_code=404, detail="试卷不存在")
    
    # 检查是否已收藏
    existing = db.query(models.PaperFavorite).filter(
        models.PaperFavorite.user_id == current_user.id,
        models.PaperFavorite.paper_id == favorite_in.paper_id
    ).first()
    
    if existing:
        raise HTTPException(status_code=400, detail="已收藏过此试卷")
    
    # 创建收藏
    favorite = models.PaperFavorite(
        user_id=current_user.id,
        paper_id=favorite_in.paper_id
    )
    db.add(favorite)
    
    # 更新收藏数
    paper.favorite_count += 1
    
    db.commit()
    db.refresh(favorite)
    return favorite

@router.delete("/favorites/{paper_id}")
def remove_favorite(
    paper_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(deps.get_current_user)
):
    """取消收藏"""
    favorite = db.query(models.PaperFavorite).filter(
        models.PaperFavorite.user_id == current_user.id,
        models.PaperFavorite.paper_id == paper_id
    ).first()
    
    if not favorite:
        raise HTTPException(status_code=404, detail="未收藏此试卷")
    
    # 更新收藏数
    paper = db.query(models.Paper).filter(models.Paper.id == paper_id).first()
    if paper:
        paper.favorite_count = max(0, paper.favorite_count - 1)
    
    db.delete(favorite)
    db.commit()
    return {"message": "取消收藏成功"}

@router.get("/favorites/my", response_model=List[schemas.PaperResponse])
def get_my_favorites(
    skip: int = 0,
    limit: int = 20,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(deps.get_current_user)
):
    """获取我的收藏"""
    favorites = db.query(models.PaperFavorite).filter(
        models.PaperFavorite.user_id == current_user.id
    ).offset(skip).limit(limit).all()
    
    paper_ids = [f.paper_id for f in favorites]
    papers = db.query(models.Paper).filter(models.Paper.id.in_(paper_ids)).all()
    
    return papers

@router.post("/ratings", response_model=schemas.PaperRatingResponse)
def add_rating(
    rating_in: schemas.PaperRatingCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(deps.get_current_user)
):
    """评分试卷"""
    # 检查试卷是否存在
    paper = db.query(models.Paper).filter(models.Paper.id == rating_in.paper_id).first()
    if not paper:
        raise HTTPException(status_code=404, detail="试卷不存在")
    
    # 验证评分范围
    if rating_in.score < 1 or rating_in.score > 5:
        raise HTTPException(status_code=400, detail="评分必须在1-5之间")
    
    # 检查是否已评分
    existing = db.query(models.PaperRating).filter(
        models.PaperRating.user_id == current_user.id,
        models.PaperRating.paper_id == rating_in.paper_id
    ).first()
    
    if existing:
        # 更新评分
        old_score = existing.score
        existing.score = rating_in.score
        existing.comment = rating_in.comment
        
        # 重新计算平均分
        paper.score = ((paper.score * paper.score_count) - old_score + rating_in.score) / paper.score_count
        
        db.commit()
        db.refresh(existing)
        return existing
    else:
        # 创建新评分
        rating = models.PaperRating(
            user_id=current_user.id,
            paper_id=rating_in.paper_id,
            score=rating_in.score,
            comment=rating_in.comment
        )
        db.add(rating)
        
        # 更新平均分
        paper.score_count += 1
        paper.score = ((paper.score * (paper.score_count - 1)) + rating_in.score) / paper.score_count
        
        db.commit()
        db.refresh(rating)
        return rating

@router.get("/my/uploads", response_model=List[schemas.PaperResponse])
def get_my_uploads(
    skip: int = 0,
    limit: int = 20,
    status: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(deps.get_current_user)
):
    """获取我上传的试卷"""
    query = db.query(models.Paper).filter(models.Paper.uploader_id == current_user.id)
    
    if status:
        query = query.filter(models.Paper.status == status)
    
    papers = query.order_by(desc(models.Paper.created_at)).offset(skip).limit(limit).all()
    return papers
