from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import require_admin
from app.db.database import get_db
from app.models.user import User
from app.routers.user import get_current_user
from app.schemas.order import OrderCreate, OrderOut
from app.services import order_service

router = APIRouter(prefix="/orders", tags=["orders"])


async def _serialize(db: AsyncSession, order) -> dict:
    p_name, p_addr = await order_service.get_pickup_point_info(db, order.pickup_point_id)
    out = OrderOut.model_validate(order).model_dump(by_alias=True)
    out["pickupPointName"] = p_name
    out["pickupPointAddress"] = p_addr
    return out


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_order(
    data: OrderCreate,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    try:
        order = await order_service.create_order(db, user, data)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return await _serialize(db, order)


@router.get("/my")
async def my_orders(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    orders = await order_service.list_user_orders(db, user.id)
    return [await _serialize(db, o) for o in orders]


@router.get("")
async def list_orders(
    pickup_point_id: int | None = Query(None),
    status_filter: str | None = Query(None, alias="status"),
    user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    """Admin/superadmin uchun barcha buyurtmalar."""
    orders = await order_service.list_orders_for_admin(
        db, pickup_point_id=pickup_point_id, status=status_filter
    )
    return [await _serialize(db, o) for o in orders]


@router.post("/{order_id}/confirm")
async def confirm_order(
    order_id: int,
    user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    order = await order_service.get_order(db, order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Buyurtma topilmadi")
    if order.status != "pending":
        raise HTTPException(status_code=400, detail="Faqat kutilayotgan buyurtmalarni tasdiqlash mumkin")
    # Sotuv admin tasdiqladi -> 1-kod (transit_code), foydalanuvchiga xabar YO'Q
    order = await order_service.confirm_with_transit_code(db, order)
    return await _serialize(db, order)


@router.post("/{order_id}/cancel")
async def cancel_order(
    order_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    order = await order_service.get_order(db, order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Buyurtma topilmadi")
    # Admin/super yoki egasi bekor qila oladi
    is_owner = order.user_id == current_user.id
    is_admin = current_user.role in ("admin", "superadmin")
    if not (is_owner or is_admin):
        raise HTTPException(status_code=403, detail="Ruxsat yo'q")
    if order.status == "cancelled":
        return await _serialize(db, order)
    # Faqat avval cancel qilinmagan bo'lsa stock qaytariladi
    await order_service.restore_stock(db, order)
    order = await order_service.update_status(db, order, "cancelled")
    return await _serialize(db, order)
