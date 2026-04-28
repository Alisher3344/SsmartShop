from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import require_pickup_admin, require_superadmin
from app.db.database import get_db
from app.models.user import User
from app.schemas.pickup_point import PickupPointCreate, PickupPointOut, PickupPointUpdate
from app.schemas.user import PickupAdminCreate, PickupAdminUpdate, UserOut
from app.services import pickup_point_service, user_service

router = APIRouter(prefix="/pickup-points", tags=["pickup-points"])


@router.get("", response_model=list[PickupPointOut], response_model_by_alias=True)
async def list_points(
    only_active: bool = Query(False),
    db: AsyncSession = Depends(get_db),
):
    return await pickup_point_service.list_points(db, only_active=only_active)


@router.get("/my", response_model=PickupPointOut, response_model_by_alias=True)
async def my_pickup_point(
    user: User = Depends(require_pickup_admin),
    db: AsyncSession = Depends(get_db),
):
    """Pickup admin o'z punktini olishi uchun."""
    point = await pickup_point_service.get_point(db, user.pickup_point_id)
    if not point:
        raise HTTPException(status_code=404, detail="Punkt topilmadi")
    return point


@router.post(
    "",
    response_model=PickupPointOut,
    response_model_by_alias=True,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_superadmin)],
)
async def create_point(data: PickupPointCreate, db: AsyncSession = Depends(get_db)):
    return await pickup_point_service.create_point(db, data)


@router.put(
    "/{point_id}",
    response_model=PickupPointOut,
    response_model_by_alias=True,
    dependencies=[Depends(require_superadmin)],
)
async def update_point(point_id: int, data: PickupPointUpdate, db: AsyncSession = Depends(get_db)):
    point = await pickup_point_service.get_point(db, point_id)
    if not point:
        raise HTTPException(status_code=404, detail="Pickup point not found")
    return await pickup_point_service.update_point(db, point, data)


@router.delete(
    "/{point_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(require_superadmin)],
)
async def delete_point(point_id: int, db: AsyncSession = Depends(get_db)):
    point = await pickup_point_service.get_point(db, point_id)
    if not point:
        raise HTTPException(status_code=404, detail="Pickup point not found")
    await pickup_point_service.delete_point(db, point)


# ===== Pickup point admin (point ga biriktirilgan admin) =====

@router.get(
    "/{point_id}/admin",
    response_model=UserOut | None,
    dependencies=[Depends(require_superadmin)],
)
async def get_point_admin(point_id: int, db: AsyncSession = Depends(get_db)):
    point = await pickup_point_service.get_point(db, point_id)
    if not point:
        raise HTTPException(status_code=404, detail="Pickup point not found")
    return await user_service.get_pickup_admin(db, point_id)


@router.post(
    "/{point_id}/admin",
    response_model=UserOut,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_superadmin)],
)
async def create_point_admin(
    point_id: int,
    data: PickupAdminCreate,
    db: AsyncSession = Depends(get_db),
):
    point = await pickup_point_service.get_point(db, point_id)
    if not point:
        raise HTTPException(status_code=404, detail="Pickup point not found")
    if await user_service.get_pickup_admin(db, point_id):
        raise HTTPException(status_code=400, detail="Bu punktga allaqachon admin biriktirilgan")
    if await user_service.get_user_by_email(db, data.email):
        raise HTTPException(status_code=400, detail="Bu email bilan foydalanuvchi mavjud")
    return await user_service.create_pickup_admin(
        db,
        pickup_point_id=point_id,
        email=data.email,
        password=data.password,
        full_name=data.full_name,
    )


@router.put(
    "/{point_id}/admin",
    response_model=UserOut,
    dependencies=[Depends(require_superadmin)],
)
async def update_point_admin(
    point_id: int,
    data: PickupAdminUpdate,
    db: AsyncSession = Depends(get_db),
):
    admin = await user_service.get_pickup_admin(db, point_id)
    if not admin:
        raise HTTPException(status_code=404, detail="Punktga admin biriktirilmagan")
    return await user_service.update_pickup_admin(
        db,
        admin,
        email=data.email,
        password=data.password,
        full_name=data.full_name,
        is_active=data.is_active,
    )


@router.delete(
    "/{point_id}/admin",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(require_superadmin)],
)
async def delete_point_admin(point_id: int, db: AsyncSession = Depends(get_db)):
    admin = await user_service.get_pickup_admin(db, point_id)
    if not admin:
        raise HTTPException(status_code=404, detail="Punktga admin biriktirilmagan")
    await user_service.delete_pickup_admin(db, admin)
