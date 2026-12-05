import { notFound, redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { db } from "@/lib/db";
import ListingForm from "@/components/ListingForm";

export default async function EditListing({ params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) redirect("/login");
  const listing = await db.listing.findUnique({ where: { id: (await params).id } });
  if (!listing || (listing.userId !== user.id && user.role !== "ADMIN")) notFound();
  return <div className="space-y-4 pt-6"><h1 className="text-2xl font-extrabold">تعديل الإعلان</h1><ListingForm listing={listing} /></div>;
}
