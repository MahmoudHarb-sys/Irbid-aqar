import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();
const u = (id: string) => `https://images.unsplash.com/${id}?w=1200&q=70&auto=format&fit=crop`;
const IMG = {
  apt1: [u("photo-1502672260266-1c1ef2d93688"), u("photo-1560448204-e02f11c3d0e2"), u("photo-1556911220-bff31c812dba")],
  apt2: [u("photo-1522708323590-d24dbb6b0267"), u("photo-1484154218962-a197022b5858")],
  villa: [u("photo-1600596542815-ffad4c1539a9"), u("photo-1600585154340-be6161a56a0c")],
  studio: [u("photo-1536376072261-38c75010e6c9")],
  house: [u("photo-1568605114967-8130f3a36994")],
  shop: [u("photo-1441986300917-64674bd600d8")],
  land: [u("photo-1500382017468-9049fed747ef")],
};

async function main() {
  // optional: create the admin from env; otherwise the first account registered on the site becomes the admin
  const adminPhone = process.env.ADMIN_PHONE;
  const adminPass = process.env.ADMIN_PASSWORD;
  if (adminPhone && adminPass) {
    await db.user.upsert({
      where: { phone: adminPhone },
      update: {},
      create: { name: "الإدارة", phone: adminPhone, password: await bcrypt.hash(adminPass, 10), role: "ADMIN" },
    });
  }

  if (process.env.SEED_DEMO === "false" || (await db.listing.count()) > 0) return;

  const pass = await bcrypt.hash("demo12345", 10);
  const mk = async (name: string, phone: string, company: string, description: string, verified: boolean) =>
    db.user.create({
      data: { name, phone, password: pass, role: "COMPANY", company: { create: { name: company, description, phone, whatsapp: phone, approved: true, verified } } },
      include: { company: true },
    });
  const a = await mk("أبو أحمد", "0791111111", "إسكان النخبة (تجريبي)", "شقق سكنية بتشطيب سوبر ديلوكس في الحي الشرقي وإيدون", true);
  const b = await mk("م. سامر", "0782222222", "شركة الروابي للإسكان (تجريبي)", "مشاريع سكنية قرب الجامعات وشقق طلاب مفروشة", false);
  const owner = await db.user.create({ data: { name: "محمد (مالك)", phone: "0773333333", password: pass, role: "OWNER" } });

  const L = (user: { id: string; company?: { id: string } | null }, d: Record<string, unknown>, images: string[], featured = false) =>
    db.listing.create({ data: { city: "إربد", status: "APPROVED", featured, userId: user.id, companyId: user.company?.id ?? null, images: JSON.stringify(images), ...d } as never });

  await L(a, { title: "شقة طابق ثاني 165م² تشطيب سوبر ديلوكس", purpose: "SALE", category: "APARTMENT", price: 62000, neighborhood: "الحي الشرقي", area: 165, rooms: 3, baths: 3, floor: "ثاني", description: "شقة جديدة لم تسكن، 3 نوم منها ماستر، صالة وصالون، مطبخ راكب، تدفئة مركزية، مصعد، موقف خاص، قريبة من الخدمات والمدارس." }, IMG.apt1, true);
  await L(a, { title: "فيلا مستقلة مع حديقة في إيدون", purpose: "SALE", category: "VILLA", price: 185000, neighborhood: "إيدون", area: 420, rooms: 5, baths: 5, floor: "طابقية", description: "فيلا على أرض 750م، حجر وطوب، حديقة وبركة، تدفئة أرضية، طاقة شمسية." }, IMG.villa, true);
  await L(a, { title: "شقة أرضية مع ترس 140م² حي الروضة", purpose: "SALE", category: "APARTMENT", price: 48000, neighborhood: "حي الروضة", area: 140, rooms: 3, baths: 2, floor: "أرضي", description: "شقة أرضية مع ترس 60م، مدخل مستقل، قريبة من مسجد ومدرسة." }, IMG.apt2);
  await L(b, { title: "استوديو مفروش للطلاب قرب جامعة اليرموك", purpose: "RENT", category: "STUDIO", price: 180, rentPeriod: "MONTHLY", neighborhood: "قرب جامعة اليرموك", area: 45, rooms: 1, baths: 1, floor: "أول", furnished: true, description: "استوديو مفروش بالكامل، إنترنت، ماء وكهرباء مشتركة، دقيقتين مشي عن البوابة الشمالية." }, IMG.studio, true);
  await L(b, { title: "شقة 2 نوم مفروشة قرب جامعة العلوم والتكنولوجيا", purpose: "RENT", category: "APARTMENT", price: 250, rentPeriod: "MONTHLY", neighborhood: "قرب جامعة العلوم والتكنولوجيا", area: 90, rooms: 2, baths: 1, floor: "ثالث", furnished: true, description: "مناسبة للطالبات أو عائلة صغيرة، قريبة من المواصلات." }, IMG.apt2);
  await L(b, { title: "شقة عائلية 130م² للإيجار السنوي شارع الجامعة", purpose: "RENT", category: "APARTMENT", price: 3000, rentPeriod: "YEARLY", neighborhood: "شارع الجامعة", area: 130, rooms: 3, baths: 2, floor: "ثاني", description: "شقة نظيفة، غاز مركزي، موقف، للعائلات فقط." }, IMG.apt1.slice(1));
  await L(owner, { title: "بيت مستقل طابقين في الحصن", purpose: "SALE", category: "HOUSE", price: 95000, neighborhood: "الحصن", area: 280, rooms: 4, baths: 3, floor: "طابقية", description: "بيت مستقل على أرض 500م، قابل للتوسعة، شارعين." }, IMG.house);
  await L(owner, { title: "محل تجاري على شارع رئيسي", purpose: "RENT", category: "SHOP", price: 400, rentPeriod: "MONTHLY", neighborhood: "شارع الهاشمي", area: 60, description: "محل بواجهة زجاجية، مناسب لأي نشاط تجاري." }, IMG.shop);
  // أرقام القطع هون تجريبية للعرض فقط
  await L(owner, { title: "قطعة أرض 750م² سكن ب في إيدون (تجريبي)", purpose: "SALE", category: "LAND", price: 60000, neighborhood: "إيدون", area: 750, landDirectorate: "تسجيل أراضي إربد", landVillage: "إيدون (تجريبي)", landBasin: "1 (تجريبي)", landParcel: "123", landZoning: "سكن ب", lat: 32.5145, lng: 35.8565, description: "أرض مستوية على شارعين، مفرزة، قريبة من الخدمات. (إعلان تجريبي)" }, IMG.land);
  await L(owner, { title: "أرض زراعية 4 دونم قرب بيت راس (تجريبي)", purpose: "SALE", category: "LAND", price: 48000, neighborhood: "بيت راس", area: 4000, landVillage: "بيت راس (تجريبي)", landBasin: "5 (تجريبي)", landParcel: "45", landZoning: "زراعي", description: "أرض زراعية فيها زيتون، إطلالة. (إعلان تجريبي)" }, IMG.land);
  console.log("Seed done ✔");
}

main().finally(() => db.$disconnect());
