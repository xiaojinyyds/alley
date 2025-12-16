from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from ..core import security
from ..core.database import get_db
from ..core.redis_client import redis_client
from ..core.email import email_service
from ..core.config import settings
from ..models import models
from ..schemas import schemas
from ..utils.helpers import generate_verification_code
from sqlalchemy import or_

from ..api.deps import get_current_user
router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/send-code", summary="发送验证码")
async def send_verification_code(request: schemas.SendCodeRequest):
    """发送注册验证码到邮箱"""
    
    # 生成6位验证码
    code = generate_verification_code(settings.VERIFICATION_CODE_LENGTH)
    
    # 存储到Redis（5分钟过期）
    cache_key = f"verification_code:{request.email}"
    
    print(f"[SEND] Generated code: {code}")
    print(f"[SEND] Cache key: {cache_key}")
    
    result = redis_client.set(cache_key, code, expire=settings.VERIFICATION_CODE_EXPIRE)
    print(f"[SEND] Redis set result: {result}")
    
    # 立即验证是否存储成功
    verify = redis_client.get(cache_key)
    print(f"[SEND] Immediate verify: {verify}")
    
    # 发送邮件
    purpose = "注册" if request.type == "register" else "重置密码"
    success = await email_service.send_verification_code(request.email, code, purpose=purpose)
    
    if not success:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="验证码发送失败，请稍后重试"
        )
    
    return {
        "code": 200,
        "message": "验证码已发送到您的邮箱",
        "data": {
            "email": request.email,
            "expire_seconds": settings.VERIFICATION_CODE_EXPIRE
        }
    }


@router.post("/register", summary="用户注册")
async def register(request: schemas.UserRegisterRequest, db: Session = Depends(get_db)):
    """用户注册"""
    
    try:
        # 1. 验证验证码
        cache_key = f"verification_code:{request.email}"
        
        print(f"[REGISTER] Cache key: {cache_key}")
        
        cached_code = redis_client.get(cache_key)
        
        print(f"[REGISTER] Cached code: {cached_code} (type: {type(cached_code)})")
        print(f"[REGISTER] Request code: {request.code}")
        
        if not cached_code:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="验证码已过期或不存在，请重新获取"
            )
        
        # 统一转换为字符串并去除空格进行比较
        if str(cached_code).strip() != str(request.code).strip():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="验证码错误"
            )
        
        # 2. 检查邮箱是否已注册
        existing_user = db.query(models.User).filter(models.User.email == request.email).first()
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="该邮箱已注册"
            )
        
        # 3. 创建用户
        user = models.User(
            email=request.email,
            password_hash=security.get_password_hash(request.password),
            nickname=request.nickname or request.email.split('@')[0],
            role="user",
            status="active"
        )
        
        db.add(user)
        db.commit()
        db.refresh(user)
        
        # 4. 删除验证码
        redis_client.delete(cache_key)
        
        # 5. 生成Token
        access_token = security.create_access_token(data={"sub": str(user.id)})
        
        return {
            "code": 200,
            "message": "注册成功",
            "data": {
                "access_token": access_token,
                "token_type": "bearer",
                "user": user
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"注册失败: {str(e)}"
        )


@router.post("/login", response_model=schemas.Token)
def login(request: schemas.UserLoginRequest, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(
        or_(models.User.email == request.account, models.User.username == request.account)
    ).first()
    
    if not user or not security.verify_password(request.password, user.password_hash):
        raise HTTPException(status_code=401, detail="账号或密码错误")
        
    if user.status != "active":
        raise HTTPException(status_code=403, detail="账号已被禁用")
        
    user.last_login_at = datetime.now()
    db.commit()
    
    access_token = security.create_access_token(data={"sub": str(user.id)})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user
    }

@router.post("/forgot-password", summary="忘记密码(发送验证码)")
async def forgot_password(request: schemas.ForgotPasswordRequest, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == request.email).first()
    if not user:
        raise HTTPException(status_code=404, detail="该邮箱未注册")
    
    code = generate_verification_code(settings.VERIFICATION_CODE_LENGTH)
    cache_key = f"reset_password_code:{request.email}"
    redis_client.set(cache_key, code, expire=settings.VERIFICATION_CODE_EXPIRE)
    
    await email_service.send_verification_code(request.email, code, purpose="重置密码")
    return {"code": 200, "message": "重置验证码已发送"}

@router.post("/reset-password", summary="重置密码")
async def reset_password(request: schemas.ResetPasswordRequest, db: Session = Depends(get_db)):
    cache_key = f"reset_password_code:{request.email}"
    cached_code = redis_client.get(cache_key)
    
    if not cached_code or str(cached_code).strip() != str(request.code).strip():
        raise HTTPException(status_code=400, detail="验证码错误或已过期")
        
    user = db.query(models.User).filter(models.User.email == request.email).first()
    if not user:
        raise HTTPException(status_code=404, detail="用户不存在")
        
    user.password_hash = security.get_password_hash(request.new_password)
    db.commit()
    redis_client.delete(cache_key)
    
    return {"code": 200, "message": "密码重置成功"}


@router.get("/me", response_model=schemas.UserResponse)
def read_users_me(current_user: models.User = Depends(get_current_user)):
    """获取当前登录用户信息"""
    return current_user

