import random
import string
import uuid

def generate_verification_code(length: int = 6) -> str:
    """生成数字验证码"""
    return ''.join(random.choices(string.digits, k=length))

def generate_uuid() -> str:
    """生成UUID字符串"""
    return str(uuid.uuid4())
