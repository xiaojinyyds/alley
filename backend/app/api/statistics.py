from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from datetime import datetime, timedelta
from ..core.database import get_db
from ..models import models
from ..api import deps

router = APIRouter(prefix="/statistics", tags=["statistics"])


@router.get("/public")
def get_public_statistics(db: Session = Depends(get_db)):
    """获取公开统计数据（首页展示）"""
    # 试卷总数（已审核通过）
    total_papers = db.query(func.count(models.Paper.id)).filter(
        models.Paper.status == "approved"
    ).scalar() or 0

    # 用户总数
    total_users = db.query(func.count(models.User.id)).scalar() or 0

    # 总下载次数
    total_downloads = db.query(func.sum(models.Paper.download_count)).filter(
        models.Paper.status == "approved"
    ).scalar() or 0

    # 总浏览次数
    total_views = db.query(func.sum(models.Paper.view_count)).filter(
        models.Paper.status == "approved"
    ).scalar() or 0

    # 热门试卷（下载最多的5个）
    hot_papers = db.query(models.Paper).filter(
        models.Paper.status == "approved"
    ).order_by(desc(models.Paper.download_count)).limit(5).all()

    # 最新试卷（最近上传的5个）
    recent_papers = db.query(models.Paper).filter(
        models.Paper.status == "approved"
    ).order_by(desc(models.Paper.created_at)).limit(5).all()

    # 分类统计
    category_stats = db.query(
        models.Category.name,
        func.count(models.Paper.id).label('count')
    ).join(
        models.Paper, models.Paper.category_id == models.Category.id
    ).filter(
        models.Paper.status == "approved"
    ).group_by(models.Category.id).order_by(desc('count')).limit(6).all()

    return {
        "total_papers": total_papers,
        "total_users": total_users,
        "total_downloads": int(total_downloads),
        "total_views": int(total_views),
        "hot_papers": [{"id": p.id, "title": p.title or p.file_name, "download_count": p.download_count, "year": p.year} for p in hot_papers],
        "recent_papers": [{"id": p.id, "title": p.title or p.file_name, "created_at": p.created_at.isoformat() if p.created_at else None, "year": p.year} for p in recent_papers],
        "category_stats": [{"name": name, "count": count} for name, count in category_stats]
    }


@router.get("/admin")
def get_admin_statistics(
    db: Session = Depends(get_db),
    current_admin: models.User = Depends(deps.get_current_active_admin)
):
    """获取管理员统计数据（管理面板）"""
    # 试卷统计
    total_papers = db.query(func.count(models.Paper.id)).scalar() or 0
    pending_papers = db.query(func.count(models.Paper.id)).filter(
        models.Paper.status == "pending"
    ).scalar() or 0
    approved_papers = db.query(func.count(models.Paper.id)).filter(
        models.Paper.status == "approved"
    ).scalar() or 0
    rejected_papers = db.query(func.count(models.Paper.id)).filter(
        models.Paper.status == "rejected"
    ).scalar() or 0

    # 用户统计
    total_users = db.query(func.count(models.User.id)).scalar() or 0
    active_users = db.query(func.count(models.User.id)).filter(
        models.User.status == "active"
    ).scalar() or 0
    admin_users = db.query(func.count(models.User.id)).filter(
        models.User.role == "admin"
    ).scalar() or 0

    # 今日统计
    today = datetime.now().date()
    today_start = datetime.combine(today, datetime.min.time())
    
    today_uploads = db.query(func.count(models.Paper.id)).filter(
        models.Paper.created_at >= today_start
    ).scalar() or 0
    
    today_registrations = db.query(func.count(models.User.id)).filter(
        models.User.created_at >= today_start
    ).scalar() or 0

    # 昨日统计（用于计算趋势）
    yesterday = today - timedelta(days=1)
    yesterday_start = datetime.combine(yesterday, datetime.min.time())
    yesterday_end = datetime.combine(today, datetime.min.time())
    
    yesterday_uploads = db.query(func.count(models.Paper.id)).filter(
        models.Paper.created_at >= yesterday_start,
        models.Paper.created_at < yesterday_end
    ).scalar() or 0
    
    yesterday_registrations = db.query(func.count(models.User.id)).filter(
        models.User.created_at >= yesterday_start,
        models.User.created_at < yesterday_end
    ).scalar() or 0

    # 本周统计
    week_start = today - timedelta(days=today.weekday())
    week_start_dt = datetime.combine(week_start, datetime.min.time())
    
    week_uploads = db.query(func.count(models.Paper.id)).filter(
        models.Paper.created_at >= week_start_dt
    ).scalar() or 0

    # 总下载和浏览
    total_downloads = db.query(func.sum(models.Paper.download_count)).scalar() or 0
    total_views = db.query(func.sum(models.Paper.view_count)).scalar() or 0

    # 日/月/年访问量统计（基于 PaperView 表）
    # 今日访问量
    today_views = db.query(func.count(models.PaperView.id)).filter(
        models.PaperView.created_at >= today_start
    ).scalar() or 0

    # 本月访问量
    month_start = today.replace(day=1)
    month_start_dt = datetime.combine(month_start, datetime.min.time())
    month_views = db.query(func.count(models.PaperView.id)).filter(
        models.PaperView.created_at >= month_start_dt
    ).scalar() or 0

    # 本年访问量
    year_start = today.replace(month=1, day=1)
    year_start_dt = datetime.combine(year_start, datetime.min.time())
    year_views = db.query(func.count(models.PaperView.id)).filter(
        models.PaperView.created_at >= year_start_dt
    ).scalar() or 0

    # 今日下载量
    today_downloads = db.query(func.count(models.PaperDownload.id)).filter(
        models.PaperDownload.created_at >= today_start
    ).scalar() or 0

    # 昨日下载量
    yesterday_downloads = db.query(func.count(models.PaperDownload.id)).filter(
        models.PaperDownload.created_at >= yesterday_start,
        models.PaperDownload.created_at < yesterday_end
    ).scalar() or 0

    # 昨日浏览量
    yesterday_views = db.query(func.count(models.PaperView.id)).filter(
        models.PaperView.created_at >= yesterday_start,
        models.PaperView.created_at < yesterday_end
    ).scalar() or 0

    # 最近7天的访问和下载趋势数据
    trend_data = []
    for i in range(6, -1, -1):
        date = today - timedelta(days=i)
        date_start = datetime.combine(date, datetime.min.time())
        date_end = date_start + timedelta(days=1)
        
        day_views = db.query(func.count(models.PaperView.id)).filter(
            models.PaperView.created_at >= date_start,
            models.PaperView.created_at < date_end
        ).scalar() or 0
        
        day_downloads = db.query(func.count(models.PaperDownload.id)).filter(
            models.PaperDownload.created_at >= date_start,
            models.PaperDownload.created_at < date_end
        ).scalar() or 0
        
        trend_data.append({
            "date": date.strftime("%m-%d"),
            "views": day_views,
            "downloads": day_downloads
        })

    # 本月下载量
    month_downloads = db.query(func.count(models.PaperDownload.id)).filter(
        models.PaperDownload.created_at >= month_start_dt
    ).scalar() or 0

    # 本年下载量
    year_downloads = db.query(func.count(models.PaperDownload.id)).filter(
        models.PaperDownload.created_at >= year_start_dt
    ).scalar() or 0

    # 最近待审核试卷
    pending_list = db.query(models.Paper).filter(
        models.Paper.status == "pending"
    ).order_by(desc(models.Paper.created_at)).limit(5).all()

    # 最近注册用户
    recent_users = db.query(models.User).order_by(
        desc(models.User.created_at)
    ).limit(5).all()

    # 分类数量
    total_categories = db.query(func.count(models.Category.id)).scalar() or 0
    total_colleges = db.query(func.count(models.College.id)).scalar() or 0
    total_majors = db.query(func.count(models.Major.id)).scalar() or 0

    return {
        "papers": {
            "total": total_papers,
            "pending": pending_papers,
            "approved": approved_papers,
            "rejected": rejected_papers
        },
        "users": {
            "total": total_users,
            "active": active_users,
            "admin": admin_users
        },
        "today": {
            "uploads": today_uploads,
            "registrations": today_registrations,
            "views": today_views,
            "downloads": today_downloads
        },
        "yesterday": {
            "uploads": yesterday_uploads,
            "registrations": yesterday_registrations,
            "views": yesterday_views,
            "downloads": yesterday_downloads
        },
        "trends": trend_data,
        "week": {
            "uploads": week_uploads
        },
        "month": {
            "views": month_views,
            "downloads": month_downloads
        },
        "year": {
            "views": year_views,
            "downloads": year_downloads
        },
        "totals": {
            "downloads": int(total_downloads),
            "views": int(total_views),
            "categories": total_categories,
            "colleges": total_colleges,
            "majors": total_majors
        },
        "pending_papers": [
            {"id": p.id, "title": p.title or p.file_name, "created_at": p.created_at.isoformat() if p.created_at else None}
            for p in pending_list
        ],
        "recent_users": [
            {"id": u.id, "email": u.email, "nickname": u.nickname, "created_at": u.created_at.isoformat() if u.created_at else None}
            for u in recent_users
        ]
    }
