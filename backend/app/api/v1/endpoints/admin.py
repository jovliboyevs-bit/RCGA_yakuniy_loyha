from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional, Union
from backend.app.db.database import get_db
from backend.app.models.user import User
from backend.app.models.news import News
from backend.app.models.publication import Publication
from backend.app.models.event import Event, EventRegistration
from backend.app.schemas.user import UserResponse, PaginatedUserResponse, UserCreate
from backend.app.models.institution import Institution
from backend.app.core.security import get_password_hash
from backend.app.api.v1.endpoints.auth import get_current_user
from backend.app.core.pagination import paginate_query, apply_sorting

USER_SORT_FIELDS = {
    "created_at": User.created_at,
    "id": User.id,
    "email": User.email,
    "full_name": User.full_name,
    "role": User.role,
    "country": User.country
}

router = APIRouter()

def check_admin(user: User):
    r = str(user.role).upper().replace(" ", "")
    if r not in ["SUPERADMIN", "MODERATOR", "CONTENTEDITOR"]:
        raise HTTPException(status_code=403, detail="Ushbu amal faqat Admin yoki Moderator uchun ruxsat etilgan.")

def check_super_admin(user: User):
    r = str(user.role).upper().replace(" ", "")
    if r != "SUPERADMIN":
        raise HTTPException(status_code=403, detail="Ushbu amal faqat Super Admin uchun ruxsat etilgan (Foydalanuvchilarni boshqarish huquqi).")

VALID_ROLES = [
    "SUPERADMIN",
    "MODERATOR",
    "RESEARCHER",
    "UNIVERSITY",
    "FARMER",
    "USER",
    "Super Admin",
    "Content Editor",
    "Student",
    "Institutional Member"
]

@router.get("/stats")
def get_admin_stats(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    check_admin(current_user)
    return {
        "users_count": db.query(User).count(),
        "news_count": db.query(News).count(),
        "publications_count": db.query(Publication).count(),
        "events_count": db.query(Event).count(),
        "registrations_count": db.query(EventRegistration).count()
    }

@router.get("/users", response_model=Union[PaginatedUserResponse, List[UserResponse]], summary="Get users with optional pagination, sorting and filtering")
def get_all_users(
    page: Optional[int] = Query(None, ge=1, description="Sahifa raqami (agar sahifalash talab qilinsa)"),
    size: int = Query(50, ge=1, le=100, description="Har sahifadagi foydalanuvchilar soni"),
    role: Optional[str] = Query(None, description="Rol bo'yicha filtr"),
    country: Optional[str] = Query(None, description="CAREC davlati kodi"),
    q: Optional[str] = Query(None, description="Ism yoki email bo'yicha qidiruv"),
    sort_by: Optional[str] = Query("-created_at", description="Saralash ustuni: created_at, -created_at, email, full_name, role"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    check_admin(current_user)
    query = db.query(User)

    if role and role.lower() not in ["barchasi", "all"]:
        query = query.filter(User.role.ilike(f"%{role}%"))
    if country and country.lower() not in ["barchasi", "all"]:
        query = query.filter(User.country == country.upper())
    if q:
        q_pat = f"%{q}%"
        query = query.filter((User.full_name.ilike(q_pat)) | (User.email.ilike(q_pat)))

    query = apply_sorting(query, sort_by, USER_SORT_FIELDS, User.created_at, default_order="desc")

    if page is not None:
        paged_query, meta = paginate_query(query, page=page, size=size)
        return {
            "items": paged_query.all(),
            "total": meta["total"],
            "page": meta["page"],
            "size": meta["size"],
            "pages": meta["pages"]
        }

    return query.limit(size).all()

@router.post("/users", response_model=UserResponse, status_code=201, summary="Create an account with any role, e.g. a university data-entry account (Super Admin)")
def create_user_account(user_in: UserCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    check_super_admin(current_user)
    if db.query(User).filter(User.email == user_in.email).first():
        raise HTTPException(status_code=400, detail="Ushbu email bilan foydalanuvchi allaqachon mavjud.")
    if user_in.institution_id and not db.query(Institution).filter(Institution.id == user_in.institution_id).first():
        raise HTTPException(status_code=404, detail="Muassasa topilmadi.")
    user = User(email=user_in.email, full_name=user_in.full_name, hashed_password=get_password_hash(user_in.password),
                role=user_in.role or "USER", institution_id=user_in.institution_id, organization=user_in.organization,
                country=user_in.country, orcid_id=user_in.orcid_id, is_verified=True, is_active=True)
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

@router.put("/users/{user_id}/institution", summary="Link a user (e.g. UNIVERSITY account) to an institution (Super Admin)")
def set_user_institution(user_id: int, institution_id: Optional[int] = None, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    check_super_admin(current_user)
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Foydalanuvchi topilmadi")
    if institution_id is not None and not db.query(Institution).filter(Institution.id == institution_id).first():
        raise HTTPException(status_code=404, detail="Muassasa topilmadi.")
    user.institution_id = institution_id
    db.commit()
    return {"message": "Muassasa biriktirildi", "user_id": user_id, "institution_id": institution_id}

@router.put("/users/{user_id}/role")
def update_user_role(user_id: int, role: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    check_super_admin(current_user)
    if role not in VALID_ROLES:
        raise HTTPException(status_code=400, detail=f"Noto'g'ri rol. Mavjud rollar: {', '.join(VALID_ROLES)}")
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Foydalanuvchi topilmadi")
    user.role = role
    db.commit()
    return {"message": "Foydalanuvchi roli muvaffaqiyatli yangilandi", "user_id": user_id, "new_role": role}

@router.delete("/users/{user_id}")
def delete_user(user_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    check_super_admin(current_user)
    if user_id == current_user.id:
        raise HTTPException(status_code=400, detail="O'zingizning shaxsiy hisobingizni o'chira olmaysiz.")
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Foydalanuvchi topilmadi")
    db.delete(user)
    db.commit()
    return {"message": "Foydalanuvchi muvaffaqiyatli o'chirildi", "id": user_id}

@router.delete("/news/{news_id}")
def delete_news(news_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    check_admin(current_user)
    item = db.query(News).filter(News.id == news_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Yangilik topilmadi")
    db.delete(item)
    db.commit()
    return {"message": "Yangilik o'chirildi", "id": news_id}

@router.delete("/publications/{pub_id}")
def delete_publication(pub_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    check_admin(current_user)
    pub = db.query(Publication).filter(Publication.id == pub_id).first()
    if not pub:
        raise HTTPException(status_code=404, detail="Nashr topilmadi")
    db.delete(pub)
    db.commit()
    return {"message": "Nashr o'chirildi", "id": pub_id}

@router.delete("/events/{event_id}")
def delete_event(event_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    check_admin(current_user)
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Tadbir topilmadi")
    db.delete(event)
    db.commit()
    return {"message": "Tadbir o'chirildi", "id": event_id}
