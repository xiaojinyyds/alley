#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
修复 OSS 已上传文件的元数据

将已上传文件的 Content-Disposition 设置为 inline，以支持浏览器预览
"""
import sys
import os
from pathlib import Path

# 添加项目路径
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.utils.oss_client import oss_client
from app.core.database import SessionLocal
from app.models import models


def fix_file_metadata(object_key: str) -> bool:
    """
    修复单个文件的元数据
    
    Args:
        object_key: OSS 对象键
        
    Returns:
        是否成功
    """
    try:
        # 获取文件扩展名
        file_ext = Path(object_key).suffix.lower()
        
        # 设置正确的 Content-Type
        content_type_map = {
            '.pdf': 'application/pdf',
            '.jpg': 'image/jpeg',
            '.jpeg': 'image/jpeg',
            '.png': 'image/png',
            '.doc': 'application/msword',
            '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        }
        content_type = content_type_map.get(file_ext, 'application/octet-stream')
        
        # 设置新的元数据
        headers = {
            'Content-Type': content_type,
            'Content-Disposition': 'inline',
            'Cache-Control': 'public, max-age=31536000'
        }
        
        # 使用 copy_object 更新元数据（复制到自己，但更新 headers）
        result = oss_client.bucket.copy_object(
            oss_client.bucket.bucket_name,
            object_key,
            object_key,
            headers=headers
        )
        
        if result.status == 200:
            print(f"✅ 修复成功: {object_key}")
            return True
        else:
            print(f"❌ 修复失败: {object_key} (状态码: {result.status})")
            return False
            
    except Exception as e:
        print(f"❌ 修复失败: {object_key} (错误: {e})")
        return False


def fix_all_papers():
    """修复数据库中所有试卷文件的元数据"""
    print("=" * 60)
    print("修复所有试卷文件的 OSS 元数据")
    print("=" * 60)
    
    db = SessionLocal()
    try:
        # 获取所有试卷
        papers = db.query(models.Paper).all()
        
        if not papers:
            print("\n没有找到任何试卷记录")
            return
        
        print(f"\n找到 {len(papers)} 个试卷文件")
        print("\n开始修复...")
        
        success_count = 0
        fail_count = 0
        
        for paper in papers:
            # 从 file_url 提取 object_key
            object_key = paper.file_url
            
            # 如果是完整 URL，提取 object_key
            if 'aliyuncs.com' in object_key:
                parts = object_key.split('.com/')
                if len(parts) > 1:
                    object_key = parts[1].split('?')[0]
            
            print(f"\n处理: {paper.file_name} (ID: {paper.id})")
            print(f"   Object Key: {object_key}")
            
            if fix_file_metadata(object_key):
                success_count += 1
            else:
                fail_count += 1
        
        print("\n" + "=" * 60)
        print("修复完成")
        print("=" * 60)
        print(f"✅ 成功: {success_count}")
        print(f"❌ 失败: {fail_count}")
        print(f"📊 总计: {len(papers)}")
        
    except Exception as e:
        print(f"\n❌ 发生错误: {e}")
    finally:
        db.close()


def fix_single_file(object_key: str):
    """修复单个文件的元数据"""
    print("=" * 60)
    print("修复单个文件的 OSS 元数据")
    print("=" * 60)
    print(f"\nObject Key: {object_key}")
    
    if fix_file_metadata(object_key):
        print("\n✅ 修复成功")
    else:
        print("\n❌ 修复失败")


def main():
    """主函数"""
    import argparse
    
    parser = argparse.ArgumentParser(description='修复 OSS 文件元数据')
    parser.add_argument(
        '--file',
        type=str,
        help='指定单个文件的 object_key（如：papers/20241216/xxx.pdf）'
    )
    parser.add_argument(
        '--all',
        action='store_true',
        help='修复数据库中所有试卷文件'
    )
    
    args = parser.parse_args()
    
    if args.file:
        fix_single_file(args.file)
    elif args.all:
        fix_all_papers()
    else:
        print("请指定操作：")
        print("  --file <object_key>  修复单个文件")
        print("  --all                修复所有试卷文件")
        print("\n示例：")
        print("  python fix_oss_metadata.py --all")
        print("  python fix_oss_metadata.py --file papers/20241216/xxx.pdf")


if __name__ == "__main__":
    main()
