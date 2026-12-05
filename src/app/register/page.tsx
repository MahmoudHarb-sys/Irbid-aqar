import { RegisterForm } from "@/components/AuthForms";
export default async function Page({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  return <RegisterForm defaultType={type === "OWNER" ? "OWNER" : "COMPANY"} />;
}
