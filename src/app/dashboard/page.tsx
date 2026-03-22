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

  const role = (userData?.roles as any)?.name

  if (role === "admin") redirect("/admin")
  if (role === "staff") redirect("/staff")
  if (role === "student") redirect("/student")

  redirect("/login")
}
