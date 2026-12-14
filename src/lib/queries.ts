import type { Prisma } from "@prisma/client";

export type SearchParams = Record<string, string | undefined>;

export function listingWhere(p: SearchParams): Prisma.ListingWhereInput {
  const where: Prisma.ListingWhereInput = { status: "APPROVED" };
  if (p.purpose) where.purpose = p.purpose;
  if (p.category) where.category = p.category;
  if (p.city) where.city = p.city;
  if (p.neighborhood) where.neighborhood = p.neighborhood;
  if (p.companyId) where.companyId = p.companyId;
  const min = Number(p.minPrice) || undefined;
  const max = Number(p.maxPrice) || undefined;
  if (min || max) {
    const price: Prisma.IntFilter = { gte: min, lte: max };
    if (p.purpose === "RENT") {
      // أسعار البحث للإيجار بالشهر: الإعلان السنوي بنقارنه بـ 12 ضعف
      where.AND = [{ OR: [
        { NOT: { rentPeriod: "YEARLY" }, price },
        { rentPeriod: null, price },
        { rentPeriod: "YEARLY", price: { gte: min && min * 12, lte: max && max * 12 } },
      ] }];
    } else where.price = price;
  }
  if (p.rooms) where.rooms = Number(p.rooms) >= 5 ? { gte: 5 } : Number(p.rooms);
  if (p.q) where.OR = [{ title: { contains: p.q } }, { description: { contains: p.q } }, { neighborhood: { contains: p.q } }];
  return where;
}

export function listingOrder(sort?: string): Prisma.ListingOrderByWithRelationInput[] {
  if (sort === "price_asc") return [{ price: "asc" }];
  if (sort === "price_desc") return [{ price: "desc" }];
  return [{ featured: "desc" }, { createdAt: "desc" }];
}
