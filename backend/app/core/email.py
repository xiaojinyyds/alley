#!/usr/bin/env python
# -*- coding: utf-8 -*-
import aiosmtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from email.header import Header
from app.core.config import settings

class EmailService:
    """邮件服务"""
    
    def __init__(self):
        self.host = settings.MAIL_HOST
        self.port = settings.MAIL_PORT
        self.username = settings.MAIL_USERNAME
        self.password = settings.MAIL_PASSWORD
        self.from_email = settings.MAIL_FROM
        self.from_name = settings.MAIL_FROM_NAME
    
    async def send_email(
        self,
        to_email: str,
        subject: str,
        content: str,
        is_html: bool = True
    ) -> bool:
        try:
            if is_html:
                message = MIMEText(content, 'html', 'utf-8')
            else:
                message = MIMEText(content, 'plain', 'utf-8')
            
            message['From'] = self.from_email
            message['To'] = to_email
            message['Subject'] = subject
            
            await aiosmtplib.send(
                message,
                hostname=self.host,
                port=self.port,
                username=self.username,
                password=self.password,
                use_tls=True if self.port == 465 else False,
                start_tls=True if self.port == 587 else False,
                sender=self.from_email,
                recipients=[to_email],
                local_hostname="localhost"
            )
            return True
        except Exception as e:
            print(f"Email send error: {e}")
            return False
    
    async def send_verification_code(self, to_email: str, code: str, purpose: str = "注册") -> bool:
        subject = f"【SWUST试卷收录】{purpose}验证码"
        
        content = f"""<html>
<head>
    <meta charset="UTF-8">
</head>
<body style="font-family: 'Microsoft YaHei', Arial, sans-serif; padding: 20px; background: #f0f7ff;">
    <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08);">
        <div style="background: #1890ff; height: 6px;"></div>
        <div style="padding: 40px 30px;">
            <div style="text-align: center; margin-bottom: 30px;">
                <h2 style="color: #1890ff; margin: 10px 0 5px 0; font-size: 22px;">西南科技大学试卷收录系统</h2>
            </div>
            <p style="font-size: 16px; color: #333; line-height: 1.6;">您好！</p>
            <p style="font-size: 14px; color: #666; line-height: 1.8;">您正在进行{purpose}，请使用以下验证码完成验证：</p>
            
            <div style="background: #f0f7ff; border: 2px dashed #1890ff; padding: 25px; text-align: center; border-radius: 8px; margin: 25px 0;">
                <p style="margin: 0 0 10px 0; color: #666; font-size: 13px;">验证码</p>
                <div style="font-size: 40px; font-weight: bold; color: #1890ff; letter-spacing: 12px; font-family: 'Courier New', monospace;">
                    {code}
                </div>
            </div>
            
            <div style="background: #fff7e6; border-left: 4px solid #faad14; padding: 12px 15px; margin: 20px 0; border-radius: 4px;">
                <p style="margin: 0; color: #fa8c16; font-size: 13px;">
                    ⏰ <strong>有效期：5分钟</strong> | 请尽快完成操作
                </p>
            </div>
            <p style="font-size: 13px; color: #999; line-height: 1.6;">本邮件由系统自动发送，请勿回复。</p>
        </div>
    </div>
</body>
</html>"""
        
        return await self.send_email(to_email, subject, content, is_html=True)

email_service = EmailService()
