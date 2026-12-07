import type { Prisma } from "@prisma/client";

export type SearchParams = Record<string, string | undefined>;

export function listingWhere(p: SearchParams): Prisma.ListingWhereInput {
  const where: Prisma.ListingWhereInput = { status: "APPROVED" };
  if (p.purpose) where.purpose = p.purpose;
  if (p.category) where.category = p.category;
  if (p.city) where.city = p.city;
  if (p.neighborhood) where.neighborhood = p.neighborhood;
  if (p.companyId) where.companyId = p.companyId;
  const price: Prisma.IntFilter = {};
  if (p.minPrice) price.gte = Number(p.minPrice);
  if (p.maxPrice) price.lte = Number(p.maxPrice);
  if (price.gte || price.lte) where.price = price;
  if (p.zoning) where.landZoning = p.zoning;
  if (p.minArea) where.area = { gte: Number(p.minArea) };
  if (p.verified === "1") where.parcelVerified = true;
  if (p.rooms) where.rooms = Number(p.rooms) >= 5 ? { gte: 5 } : Number(p.rooms);
  if (p.q) where.OR = [{ title: { contains: p.q } }, { description: { contains: p.q } }, { neighborhood: { contains: p.q } }, { landVillage: { contains: p.q } }, { landBasin: { contains: p.q } }];
  return where;
}

export function listingOrder(sort?: string): Prisma.ListingOrderByWithRelationInput[] {
  if (sort === "price_asc") return [{ price: "asc" }];
  if (sort === "price_desc") return [{ price: "desc" }];
  return [{ featured: "desc" }, { createdAt: "desc" }];
}
