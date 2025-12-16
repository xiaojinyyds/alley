from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from ..core.database import get_db
from ..models import models
from ..schemas import schemas
from ..api.deps import get_current_user, get_current_active_admin

router = APIRouter(prefix="/majors", tags=["majors"])

@router.get("", response_model=List[schemas.MajorResponse])
def get_majors(
    skip: int = 0,
    limit: int = 100,
    college_id: int = None,
    status: str = None,
    db: Session = Depends(get_db)
):
    """获取专业列表"""
    query = db.query(models.Major)
    
    if college_id:
        query = query.filter(models.Major.college_id == college_id)
    
    if status:
        query = query.filter(models.Major.status == status)
    
    majors = query.order_by(models.Major.sort_order).offset(skip).limit(limit).all()
    return majors

@router.get("/{major_id}", response_model=schemas.MajorResponse)
def get_major(major_id: int, db: Session = Depends(get_db)):
    """获取单个专业详情"""
    major = db.query(models.Major).filter(models.Major.id == major_id).first()
    if not major:
        raise HTTPException(status_code=404, detail="专业不存在")
    return major

@router.post("", response_model=schemas.MajorResponse)
def create_major(
    major_in: schemas.MajorCreate,
    db: Session = Depends(get_db),
    current_admin: models.User = Depends(get_current_active_admin)
):
    """创建专业（管理员）"""
    # 检查学院是否存在
    college = db.query(models.College).filter(models.College.id == major_in.college_id).first()
    if not college:
        raise HTTPException(status_code=404, detail="学院不存在")
    
    major = models.Major(**major_in.dict())
    db.add(major)
    db.commit()
    db.refresh(major)
    return major

@router.put("/{major_id}", response_model=schemas.MajorResponse)
def update_major(
    major_id: int,
    major_in: schemas.MajorUpdate,
    db: Session = Depends(get_db),
    current_admin: models.User = Depends(get_current_active_admin)
):
    """更新专业（管理员）"""
    major = db.query(models.Major).filter(models.Major.id == major_id).first()
    if not major:
        raise HTTPException(status_code=404, detail="专业不存在")
    
    update_data = major_in.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(major, field, value)
    
    db.commit()
    db.refresh(major)
    return major

@router.delete("/{major_id}")
def delete_major(
    major_id: int,
    db: Session = Depends(get_db),
    current_admin: models.User = Depends(get_current_active_admin)
):
    """删除专业（管理员）"""
    major = db.query(models.Major).filter(models.Major.id == major_id).first()
    if not major:
        raise HTTPException(status_code=404, detail="专业不存在")
    
    db.delete(major)
    db.commit()
    return {"code": 200, "message": "删除成功"}
