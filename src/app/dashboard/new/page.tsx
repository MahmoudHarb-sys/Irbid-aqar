import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import ListingForm from "@/components/ListingForm";

export default async function NewListing() {
  if (!(await getUser())) redirect("/login");
  return <div className="space-y-4 pt-6"><h1 className="text-2xl font-extrabold">إضافة عقار جديد</h1><ListingForm /></div>;
}
