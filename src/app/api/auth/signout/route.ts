import { createClient } from "@/utils/supabase/server"
import { NextResponse } from "next/server"
import { headers } from "next/headers"

export async function GET() {
  const supabase = await createClient()
  await supabase.auth.signOut()

  const headersList = await headers()
  const origin = headersList.get("origin") ?? "http://localhost:3000"

  return NextResponse.redirect(new URL("/login", origin))
}
