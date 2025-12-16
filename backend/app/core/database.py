from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from app.core.config import settings

# 添加连接池配置防止断线
engine = create_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True,  # 每次连接前测试连接是否有效
    pool_recycle=3600,   # 1小时回收连接
    pool_size=5,         # 连接池大小
    max_overflow=10,     # 最大溢出连接数
    connect_args={
        "connect_timeout": 10
    }
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
