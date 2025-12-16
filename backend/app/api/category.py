from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from ..core.database import get_db
from ..models import models
from ..schemas import schemas
from ..api import deps

router = APIRouter(prefix="/categories", tags=["categories"])

@router.get("", response_model=List[schemas.CategoryResponse])
def get_categories(
    parent_id: Optional[int] = None,
    status: Optional[str] = None,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """获取分类列表，可按父分类ID和状态筛选"""
    query = db.query(models.Category)
    
    if parent_id is not None:
        query = query.filter(models.Category.parent_id == parent_id)
    
    if status:
        query = query.filter(models.Category.status == status)
    
    categories = query.order_by(models.Category.sort_order, models.Category.id).offset(skip).limit(limit).all()
    return categories

@router.get("/tree", response_model=List[schemas.CategoryWithChildren])
def get_categories_tree(
    status: Optional[str] = "active",
    db: Session = Depends(get_db)
):
    """获取分类树形结构"""
    # 获取所有一级分类
    query = db.query(models.Category).filter(models.Category.parent_id == None)
    
    if status:
        query = query.filter(models.Category.status == status)
    
    root_categories = query.order_by(models.Category.sort_order, models.Category.id).all()
    
    # 构建树形结构
    result = []
    for root in root_categories:
        category_dict = schemas.CategoryResponse.model_validate(root).model_dump()
        
        # 获取子分类
        children = db.query(models.Category).filter(
            models.Category.parent_id == root.id
        ).order_by(models.Category.sort_order, models.Category.id).all()
        
        if status:
            children = [c for c in children if c.status == status]
        
        category_dict['children'] = [schemas.CategoryResponse.model_validate(c).model_dump() for c in children]
        result.append(category_dict)
    
    return result

@router.get("/{category_id}", response_model=schemas.CategoryResponse)
def get_category(category_id: int, db: Session = Depends(get_db)):
    """获取单个分类详情"""
    category = db.query(models.Category).filter(models.Category.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="分类不存在")
    return category

@router.post("", response_model=schemas.CategoryResponse)
def create_category(
    category_in: schemas.CategoryCreate,
    db: Session = Depends(get_db),
    current_admin: models.User = Depends(deps.get_current_active_admin)
):
    """创建分类（管理员）"""
    # 检查分类名称是否已存在
    existing = db.query(models.Category).filter(
        models.Category.name == category_in.name,
        models.Category.parent_id == category_in.parent_id
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="该分类名称已存在")
    
    # 如果有父分类，验证父分类是否存在
    if category_in.parent_id:
        parent = db.query(models.Category).filter(models.Category.id == category_in.parent_id).first()
        if not parent:
            raise HTTPException(status_code=404, detail="父分类不存在")
        # 自动设置层级
        category_in.level = parent.level + 1
    
    new_category = models.Category(**category_in.model_dump())
    db.add(new_category)
    db.commit()
    db.refresh(new_category)
    return new_category

@router.put("/{category_id}", response_model=schemas.CategoryResponse)
def update_category(
    category_id: int,
    category_in: schemas.CategoryUpdate,
    db: Session = Depends(get_db),
    current_admin: models.User = Depends(deps.get_current_active_admin)
):
    """更新分类（管理员）"""
    category = db.query(models.Category).filter(models.Category.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="分类不存在")
    
    # 检查名称是否与其他分类冲突
    if category_in.name:
        existing = db.query(models.Category).filter(
            models.Category.name == category_in.name,
            models.Category.parent_id == (category_in.parent_id if category_in.parent_id is not None else category.parent_id),
            models.Category.id != category_id
        ).first()
        if existing:
            raise HTTPException(status_code=400, detail="该分类名称已存在")
    
    # 如果修改了父分类，验证并更新层级
    if category_in.parent_id is not None and category_in.parent_id != category.parent_id:
        if category_in.parent_id == category_id:
            raise HTTPException(status_code=400, detail="不能将分类设置为自己的子分类")
        
        if category_in.parent_id:
            parent = db.query(models.Category).filter(models.Category.id == category_in.parent_id).first()
            if not parent:
                raise HTTPException(status_code=404, detail="父分类不存在")
            category_in.level = parent.level + 1
        else:
            category_in.level = 1
    
    # 更新字段
    update_data = category_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(category, field, value)
    
    db.commit()
    db.refresh(category)
    return category

@router.delete("/{category_id}")
def delete_category(
    category_id: int,
    db: Session = Depends(get_db),
    current_admin: models.User = Depends(deps.get_current_active_admin)
):
    """删除分类（管理员）"""
    category = db.query(models.Category).filter(models.Category.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="分类不存在")
    
    # 检查是否有子分类
    children = db.query(models.Category).filter(models.Category.parent_id == category_id).first()
    if children:
        raise HTTPException(status_code=400, detail="该分类下还有子分类，无法删除")
    
    # 检查是否有关联的试卷
    papers = db.query(models.Paper).filter(models.Paper.course_id == category_id).first()
    if papers:
        raise HTTPException(status_code=400, detail="该分类下还有试卷，无法删除")
    
    db.delete(category)
    db.commit()
    return {"message": "删除成功"}
