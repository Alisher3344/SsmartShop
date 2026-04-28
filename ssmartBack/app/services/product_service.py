from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.product import Product
from app.schemas.product import ProductCreate, ProductUpdate


def _to_dict(payload) -> dict:
    return payload.model_dump(exclude_unset=True, by_alias=False)


async def list_products(db: AsyncSession) -> list[Product]:
    result = await db.execute(select(Product).order_by(Product.id.desc()))
    return list(result.scalars().all())


async def get_product(db: AsyncSession, product_id: int) -> Product | None:
    result = await db.execute(select(Product).where(Product.id == product_id))
    return result.scalar_one_or_none()


async def create_product(db: AsyncSession, data: ProductCreate) -> Product:
    payload = data.model_dump(by_alias=False)
    payload["name"] = data.name.model_dump()
    payload["description"] = data.description.model_dump()
    product = Product(**payload)
    db.add(product)
    await db.commit()
    await db.refresh(product)
    return product


async def update_product(db: AsyncSession, product: Product, data: ProductUpdate) -> Product:
    payload = _to_dict(data)
    if "name" in payload and data.name is not None:
        payload["name"] = data.name.model_dump()
    if "description" in payload and data.description is not None:
        payload["description"] = data.description.model_dump()
    for k, v in payload.items():
        setattr(product, k, v)
    await db.commit()
    await db.refresh(product)
    return product


async def delete_product(db: AsyncSession, product: Product) -> None:
    await db.delete(product)
    await db.commit()


async def toggle_sale(db: AsyncSession, product: Product) -> Product:
    product.on_sale = not product.on_sale
    await db.commit()
    await db.refresh(product)
    return product
