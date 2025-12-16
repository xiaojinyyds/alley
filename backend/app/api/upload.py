from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from typing import Optional
from ..core.database import get_db
from ..models import models
from ..api import deps
from ..utils.oss_client import oss_client
from ..core.config import settings

router = APIRouter(prefix="/upload", tags=["upload"])

@router.post("/paper")
async def upload_paper_file(
    file: UploadFile = File(...),
    current_user: models.User = Depends(deps.get_current_user)
):
    """
    上传试卷文件到OSS
    
    支持的文件类型：PDF、Word、JPG、PNG
    最大文件大小：50MB
    """
    # 验证文件类型
    allowed_types = {
        'application/pdf': 'pdf',
        'application/msword': 'doc',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
        'image/jpeg': 'jpg',
        'image/png': 'png'
    }
    
    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail=f"不支持的文件类型。支持的类型：PDF、Word、JPG、PNG"
        )
    
    # 读取文件内容
    file_content = await file.read()
    
    # 验证文件大小
    if len(file_content) > settings.MAX_UPLOAD_SIZE:
        raise HTTPException(
            status_code=400,
            detail=f"文件大小超过限制（最大 {settings.MAX_UPLOAD_SIZE / 1024 / 1024}MB）"
        )
    
    try:
        # 上传到OSS
        result = oss_client.upload_file(
            file_content=file_content,
            filename=file.filename,
            folder="papers"
        )
        
        return {
            "success": True,
            "message": "上传成功",
            "data": {
                "file_url": result['url'],
                "file_name": file.filename,
                "file_size": result['size'],
                "file_type": allowed_types[file.content_type],
                "object_key": result['key']
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"上传失败: {str(e)}")

@router.post("/avatar")
async def upload_avatar(
    file: UploadFile = File(...),
    current_user: models.User = Depends(deps.get_current_user)
):
    """
    上传用户头像到OSS
    
    支持的文件类型：JPG、PNG
    最大文件大小：5MB
    """
    # 验证文件类型
    allowed_types = {
        'image/jpeg': 'jpg',
        'image/png': 'png'
    }
    
    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="不支持的文件类型。支持的类型：JPG、PNG"
        )
    
    # 读取文件内容
    file_content = await file.read()
    
    # 验证文件大小（头像限制5MB）
    max_size = 5 * 1024 * 1024
    if len(file_content) > max_size:
        raise HTTPException(
            status_code=400,
            detail=f"文件大小超过限制（最大 5MB）"
        )
    
    try:
        # 上传到OSS
        result = oss_client.upload_file(
            file_content=file_content,
            filename=file.filename,
            folder=f"avatars/{current_user.id}"
        )
        
        return {
            "success": True,
            "message": "上传成功",
            "data": {
                "avatar_url": result['url'],
                "file_size": result['size']
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"上传失败: {str(e)}")

@router.delete("/file")
async def delete_file(
    object_key: str,
    current_user: models.User = Depends(deps.get_current_user)
):
    """
    删除OSS文件
    
    Args:
        object_key: OSS对象键（如 'papers/20241216/xxx.pdf'）
    """
    try:
        success = oss_client.delete_file(object_key)
        if success:
            return {
                "success": True,
                "message": "删除成功"
            }
        else:
            raise HTTPException(status_code=500, detail="删除失败")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"删除失败: {str(e)}")

@router.get("/download-url")
async def get_download_url(
    object_key: str,
    expires: int = 3600,
    current_user: models.User = Depends(deps.get_current_user)
):
    """
    获取文件的临时下载URL（带签名）
    
    Args:
        object_key: OSS对象键
        expires: 过期时间（秒），默认1小时
    """
    try:
        url = oss_client.get_file_url(object_key, expires)
        return {
            "success": True,
            "data": {
                "download_url": url,
                "expires_in": expires
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取下载链接失败: {str(e)}")

@router.get("/preview-url")
async def get_preview_url(
    object_key: str,
    expires: int = 3600,
    current_user: models.User = Depends(deps.get_current_user)
):
    """
    获取文件的预览URL（带签名，强制浏览器内联显示）
    """
    try:
        params = {
            'response-content-disposition': 'inline'
        }
        url = oss_client.bucket.sign_url('GET', object_key, expires, params=params)
        file_ext = object_key.split('.')[-1].lower()
        
        return {
            "success": True,
            "data": {
                "preview_url": url,
                "expires_in": expires,
                "file_type": file_ext
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取预览链接失败: {str(e)}")


from fastapi.responses import Response

@router.get("/proxy/{object_key:path}")
async def proxy_file(
    object_key: str,
    token: Optional[str] = None,
    current_user: models.User = Depends(deps.get_current_user_optional)
):
    """
    代理下载 OSS 文件（解决 CORS 问题）
    
    通过后端代理获取文件，避免前端直接请求 OSS 时的 CORS 限制
    支持通过 Authorization header 或 token 查询参数认证
    """
    # 验证用户（通过 header 或 query param）
    if not current_user:
        raise HTTPException(status_code=401, detail="未授权访问")
    
    try:
        # 从 OSS 下载文件
        file_content = oss_client.download_file(object_key)
        
        # 获取文件扩展名并设置 Content-Type
        file_ext = object_key.split('.')[-1].lower()
        content_type_map = {
            'pdf': 'application/pdf',
            'jpg': 'image/jpeg',
            'jpeg': 'image/jpeg',
            'png': 'image/png',
            'doc': 'application/msword',
            'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        }
        content_type = content_type_map.get(file_ext, 'application/octet-stream')
        
        return Response(
            content=file_content,
            media_type=content_type,
            headers={
                'Content-Disposition': 'inline',
                'Cache-Control': 'public, max-age=3600'
            }
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取文件失败: {str(e)}")
