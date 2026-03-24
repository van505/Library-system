"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/utils/supabase/client"
import Link from "next/link"
import { usePathname } from "next/navigation"

const navItems = [
  { label: "Dashboard", href: "/admin" },
  { label: "Manage Users", href: "/admin/users" },
  { label: "Categories", href: "/admin/categories" },
  { label: "Books", href: "/admin/books" },
  { label: "Shelves", href: "/admin/shelves" },
  { label: "Borrow Records", href: "/admin/borrows" },
  { label: "Reservations", href: "/admin/reservations" },
  { label: "Fines", href: "/admin/fines" },
  { label: "Chatbot Logs", href: "/admin/chatbot-logs" },
  { label: "System Settings", href: "/admin/settings" },
]

export default function AdminSidebar() {
  const supabase = createClient()
  const pathname = usePathname()
  const [email, setEmail] = useState("")
  const [fullName, setFullName] = useState("")

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return
      setEmail(user.email ?? "")
      supabase
        .from("users")
        .select("staff_profiles(full_name)")
        .eq("id", user.id)
        .single()
        .then(({ data }) => {
          setFullName((data?.staff_profiles as any)?.full_name || user.email || "")
        })
    })
  }, [])

  return (
    <aside className="w-64 bg-[#1e3a5f] min-h-screen flex flex-col flex-shrink-0">
      <div className="px-6 py-6 border-b border-blue-800">
        <div className="flex items-center gap-3">
          <div className="bg-[#f0a500] rounded-full w-10 h-10 flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold text-lg">L</span>
          </div>
          <div>
            <p className="text-white font-bold text-sm">Library System</p>
            <p className="text-blue-300 text-xs">Admin Panel</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link key={item.href} href={item.href}
              className={`block px-4 py-2.5 rounded-lg text-sm transition-colors ${
                isActive 
                  ? "bg-[#f0a500] text-[#1e3a5f] font-bold shadow-sm" 
                  : "text-blue-100 hover:bg-blue-800 hover:text-white"
              }`}>
              {item.label}
            </Link>
          )
        })}
      </nav>
      <div className="px-4 py-4 border-t border-blue-800">
        <div className="px-4 py-2 mb-2">
          <p className="text-blue-200 text-xs">Signed in as</p>
          <p className="text-white text-sm font-medium truncate">{fullName || "—"}</p>
          <p className="text-blue-300 text-xs truncate">{email}</p>
        </div>
        <a href="/api/auth/signout"
          className="block w-full text-center px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm transition-colors">
          Sign Out
        </a>
      </div>
    </aside>
  )
}
