from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..core.database import get_db
from ..models import models
from ..schemas import schemas
from ..api.deps import get_current_user
from ..core import security

router = APIRouter(prefix="/user", tags=["user"])

@router.get("/profile", response_model=schemas.UserResponse)
def get_profile(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """获取当前用户信息（包含统计数据）"""
    # 刷新用户数据以获取最新的统计信息
    db.refresh(current_user)
    return current_user

@router.get("/statistics")
def get_user_statistics(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """获取用户详细统计信息"""
    # 实时计算上传数量
    upload_count = db.query(models.Paper).filter(
        models.Paper.uploader_id == current_user.id
    ).count()
    
    # 获取收藏数（如果有收藏表的话，这里先返回0）
    favorites_count = 0
    
    return {
        "code": 200,
        "data": {
            "upload_count": upload_count,
            "download_count": current_user.download_count,
            "paper_downloaded_count": current_user.paper_downloaded_count,
            "favorites_count": favorites_count
        }
    }

@router.put("/profile", response_model=schemas.UserResponse)
def update_profile(
    profile_data: schemas.UserUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """更新用户信息"""
    try:
        # 更新昵称
        if profile_data.nickname is not None:
            current_user.nickname = profile_data.nickname
        
        # 更新手机号
        if profile_data.phone is not None:
            # 检查手机号是否已被使用
            if profile_data.phone:
                existing_user = db.query(models.User).filter(
                    models.User.phone == profile_data.phone,
                    models.User.id != current_user.id
                ).first()
                if existing_user:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail="该手机号已被使用"
                    )
            current_user.phone = profile_data.phone
        
        db.commit()
        db.refresh(current_user)
        return current_user
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"更新失败: {str(e)}"
        )

@router.post("/change-password")
def change_password(
    password_data: schemas.ChangePasswordRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """修改密码"""
    # 验证旧密码
    if not security.verify_password(password_data.old_password, current_user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="当前密码错误"
        )
    
    # 检查新密码是否与旧密码相同
    if security.verify_password(password_data.new_password, current_user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="新密码不能与当前密码相同"
        )
    
    # 更新密码
    current_user.password_hash = security.get_password_hash(password_data.new_password)
    db.commit()
    
    return {
        "code": 200,
        "message": "密码修改成功"
    }

@router.post("/avatar")
def upload_avatar(
    current_user: models.User = Depends(get_current_user)
):
    """上传头像（待实现OSS上传）"""
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="头像上传功能暂未实现"
    )
