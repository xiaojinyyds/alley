from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from ..core.database import get_db
from ..models import models
from ..schemas import schemas
from ..api.deps import get_current_user, get_current_active_admin

router = APIRouter(prefix="/colleges", tags=["colleges"])

@router.get("", response_model=List[schemas.CollegeWithMajors])
def get_colleges(
    skip: int = 0,
    limit: int = 100,
    status: str = None,
    db: Session = Depends(get_db)
):
    """获取学院列表（包含专业）"""
    query = db.query(models.College)
    
    if status:
        query = query.filter(models.College.status == status)
    
    colleges = query.order_by(models.College.sort_order).offset(skip).limit(limit).all()
    return colleges

@router.get("/{college_id}", response_model=schemas.CollegeWithMajors)
def get_college(college_id: int, db: Session = Depends(get_db)):
    """获取单个学院详情"""
    college = db.query(models.College).filter(models.College.id == college_id).first()
    if not college:
        raise HTTPException(status_code=404, detail="学院不存在")
    return college

@router.post("", response_model=schemas.CollegeResponse)
def create_college(
    college_in: schemas.CollegeCreate,
    db: Session = Depends(get_db),
    current_admin: models.User = Depends(get_current_active_admin)
):
    """创建学院（管理员）"""
    # 检查名称是否已存在
    existing = db.query(models.College).filter(models.College.name == college_in.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="学院名称已存在")
    
    college = models.College(**college_in.dict())
    db.add(college)
    db.commit()
    db.refresh(college)
    return college

@router.put("/{college_id}", response_model=schemas.CollegeResponse)
def update_college(
    college_id: int,
    college_in: schemas.CollegeUpdate,
    db: Session = Depends(get_db),
    current_admin: models.User = Depends(get_current_active_admin)
):
    """更新学院（管理员）"""
    college = db.query(models.College).filter(models.College.id == college_id).first()
    if not college:
        raise HTTPException(status_code=404, detail="学院不存在")
    
    update_data = college_in.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(college, field, value)
    
    db.commit()
    db.refresh(college)
    return college

@router.delete("/{college_id}")
def delete_college(
    college_id: int,
    db: Session = Depends(get_db),
    current_admin: models.User = Depends(get_current_active_admin)
):
    """删除学院（管理员）"""
    college = db.query(models.College).filter(models.College.id == college_id).first()
    if not college:
        raise HTTPException(status_code=404, detail="学院不存在")
    
    db.delete(college)
    db.commit()
    return {"code": 200, "message": "删除成功"}

@router.get("/{college_id}/majors", response_model=List[schemas.MajorResponse])
def get_college_majors(
    college_id: int,
    status: str = None,
    db: Session = Depends(get_db)
):
    """获取学院下的所有专业"""
    query = db.query(models.Major).filter(models.Major.college_id == college_id)
    
    if status:
        query = query.filter(models.Major.status == status)
    
    majors = query.order_by(models.Major.sort_order).all()
    return majors
