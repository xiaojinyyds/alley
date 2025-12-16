#!/usr/bin/env python
# -*- coding: utf-8 -*-
from typing import List
from pydantic_settings import BaseSettings
from pydantic import Field

class Settings(BaseSettings):
    """应用配置类"""
    
    # 应用信息
    APP_NAME: str = Field(default="SWUST Exam Repo")
    APP_VERSION: str = Field(default="1.0.0")
    DEBUG: bool = Field(default=True)
    
    # 数据库配置
    DATABASE_URL: str
    
    # Redis配置
    REDIS_HOST: str = Field(default="1.15.22.194")
    REDIS_PORT: int = Field(default=6379)
    REDIS_DB: int = Field(default=0)
    REDIS_PASSWORD: str = Field(default="HUanlei0329")
    
    # JWT配置
    SECRET_KEY: str
    ALGORITHM: str = Field(default="HS256")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = Field(default=10080)
    
    # 邮件配置
    MAIL_HOST: str = Field(default="smtp.qq.com")
    MAIL_PORT: int = Field(default=465)
    MAIL_USERNAME: str
    MAIL_PASSWORD: str
    MAIL_FROM: str
    MAIL_FROM_NAME: str = Field(default="SWUST Exam Repo")
    
    # 验证码配置
    VERIFICATION_CODE_EXPIRE: int = Field(default=300)
    VERIFICATION_CODE_LENGTH: int = Field(default=6)
    
    # 阿里云OSS配置
    OSS_ENDPOINT: str = Field(default="oss-cn-shanghai.aliyuncs.com")
    OSS_ACCESS_KEY: str
    OSS_SECRET_KEY: str
    OSS_BUCKET_NAME: str
    OSS_DOMAIN: str = Field(default="")
    
    # 文件上传配置
    UPLOAD_DIR: str = Field(default="uploads")
    MAX_UPLOAD_SIZE: int = Field(default=52428800)  # 50MB
    
    # CORS
    ALLOWED_ORIGINS: str = Field(default="http://localhost:3000,http://localhost:5173,http://127.0.0.1:5173")

    @property
    def get_allowed_origins(self) -> List[str]:
        return [origin.strip() for origin in self.ALLOWED_ORIGINS.split(",")]

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        case_sensitive = True
        extra = "ignore"  # 忽略.env中未定义的字段

settings = Settings()
