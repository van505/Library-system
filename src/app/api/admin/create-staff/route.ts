import { createClient } from "@/utils/supabase/server"
import { NextResponse } from "next/server"
import { createClient as createAdminClient } from "@supabase/supabase-js"

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { data: userData } = await supabase
    .from("users")
    .select("roles(name)")
    .eq("id", user.id)
    .single()

  const roleName = Array.isArray(userData?.roles) ? userData.roles[0]?.name : (userData?.roles as any)?.name
  if (roleName !== "admin") {
    return NextResponse.json({ error: "Only admin can create staff accounts" }, { status: 403 })
  }

  const { email, password, fullName, employeeId, position, contactNumber } = await request.json()

  const adminSupabase = createAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  const { data: authData, error: authError } = await adminSupabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  })

  if (authError) return NextResponse.json({ error: authError.message }, { status: 400 })

  const { data: roleData } = await adminSupabase
    .from("roles")
    .select("id")
    .eq("name", "staff")
    .single()

  await adminSupabase.from("users").insert({
    id: authData.user.id,
    email,
    role_id: roleData?.id,
    membership_status: "active",
    is_active: true,
    created_by: user.id,
  })

  await adminSupabase.from("staff_profiles").insert({
    user_id: authData.user.id,
    full_name: fullName,
    employee_id: employeeId,
    position,
    contact_number: contactNumber,
  })

  return NextResponse.json({ success: true })
}
