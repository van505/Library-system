import { createClient } from "@/utils/supabase/server"
import { redirect } from "next/navigation"

export default async function DashboardRedirect() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: userData } = await supabase
    .from("users")
    .select("roles(name)")
    .eq("id", user.id)
    .maybeSingle()

  const roleName = Array.isArray(userData?.roles) ? userData.roles[0]?.name : (userData?.roles as any)?.name

  if (roleName === "admin") redirect("/admin")
  if (roleName === "staff") redirect("/staff")
  if (roleName === "student") redirect("/student")

  redirect("/login")
}
