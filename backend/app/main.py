from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .core import database
from .models import models
from .api import auth, admin, user, college, major, category, paper, upload, statistics
from .core.config import settings

# 数据库表已通过 init_db.sql 手动创建，注释掉自动创建
# models.Base.metadata.create_all(bind=database.engine)

app = FastAPI(title="SWUST Exam Repo API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.get_allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api")
app.include_router(admin.router, prefix="/api")
app.include_router(user.router, prefix="/api")
app.include_router(college.router, prefix="/api")
app.include_router(major.router, prefix="/api")
app.include_router(category.router, prefix="/api")
app.include_router(paper.router, prefix="/api")
app.include_router(upload.router, prefix="/api")
app.include_router(statistics.router, prefix="/api")

@app.get("/")
def read_root():
    return {"message": "Welcome to SWUST Exam Repo API"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}
