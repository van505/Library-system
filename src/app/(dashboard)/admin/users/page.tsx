import { createClient } from "@/utils/supabase/server"
import { createAdminClient } from "@/utils/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import AdminSidebar from "@/components/AdminSidebar"
import { Search, Filter, Users as UsersIcon } from "lucide-react"

export default async function ManageUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; search?: string; role?: string }>
}) {
  const unresolvedParams = await searchParams;
  const tab = unresolvedParams.tab || "active"
  const search = unresolvedParams.search || ""
  const roleFilter = unresolvedParams.role || ""

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: userData } = await supabase
    .from("users")
    .select("roles(name)")
    .eq("id", user.id)
    .single()
    
  const userRole = Array.isArray(userData?.roles) ? userData.roles[0]?.name : (userData?.roles as any)?.name
  if (userRole !== "admin") redirect("/login")

  const supabaseAdmin = createAdminClient()

  let query = supabaseAdmin
    .from("users")
    .select(`
      id, email, is_active, created_at, membership_status,
      roles!inner(name),
      student_profiles(full_name, student_number, course),
      staff_profiles(full_name, employee_id, position)
    `)
    .eq("is_active", tab === "active")
    .order("created_at", { ascending: false })
    
  if (roleFilter) {
    query = query.eq("roles.name", roleFilter)
  }

  const { data: users } = await query

  const filteredUsers = users?.filter((u) => {
    if (!search) return true
    const profile = (u.staff_profiles as any) || (u.student_profiles as any)
    const fullName = profile?.full_name?.toLowerCase() || ""
    const emailStr = u.email?.toLowerCase() || ""
    const q = search.toLowerCase()
    return fullName.includes(q) || emailStr.includes(q)
  }) || []

  return (
    <div className="min-h-screen bg-[#f8fafc] flex">
      <AdminSidebar />
      <main className="flex-1 p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-[#1e3a5f]">Manage Users</h1>
            <p className="text-[#64748b] text-sm mt-1">All registered users in the system</p>
          </div>
          <Link href="/admin/users/new"
            className="bg-[#1e3a5f] text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-[#162d4a] transition-all hover:shadow-md hover:-translate-y-0.5">
            + Add Staff Account
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-6">
          <div className="border-b border-gray-100">
            <div className="flex px-6 pt-4 gap-6">
              <Link href="?tab=active" className={`pb-3 text-sm font-medium border-b-2 transition-colors ${tab === "active" ? "border-[#f0a500] text-[#1e3a5f]" : "border-transparent text-gray-500 hover:text-gray-700"}`}>
                Active Users
              </Link>
              <Link href="?tab=archived" className={`pb-3 text-sm font-medium border-b-2 transition-colors ${tab === "archived" ? "border-[#f0a500] text-[#1e3a5f]" : "border-transparent text-gray-500 hover:text-gray-700"}`}>
                Archived Users
              </Link>
            </div>
          </div>
          
          <div className="p-4 border-b border-gray-100 bg-gray-50/50 flex gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <form action="">
                <input type="hidden" name="tab" value={tab} />
                <input type="hidden" name="role" value={roleFilter} />
                <input
                  type="text"
                  name="search"
                  defaultValue={search}
                  placeholder="Search by name or email..."
                  className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] transition-shadow"
                />
              </form>
            </div>
            
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <form action="" className="inline-block">
                <input type="hidden" name="tab" value={tab} />
                <input type="hidden" name="search" value={search} />
                <select 
                  name="role" 
                  defaultValue={roleFilter}
                  onChange={(e) => e.target.form?.submit()}
                  className="pl-9 pr-8 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] transition-shadow appearance-none"
                >
                  <option value="">All Roles</option>
                  <option value="admin">Admin</option>
                  <option value="staff">Staff</option>
                  <option value="student">Student</option>
                </select>
              </form>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#f8fafc] border-b border-gray-100">
                <tr>
                  <th className="text-left px-6 py-4 text-[#64748b] font-medium tracking-wide text-xs uppercase">User</th>
                  <th className="text-left px-6 py-4 text-[#64748b] font-medium tracking-wide text-xs uppercase">Role</th>
                  <th className="text-left px-6 py-4 text-[#64748b] font-medium tracking-wide text-xs uppercase">Status</th>
                  <th className="text-left px-6 py-4 text-[#64748b] font-medium tracking-wide text-xs uppercase">Joined</th>
                  <th className="text-right px-6 py-4 text-[#64748b] font-medium tracking-wide text-xs uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredUsers.map((u) => {
                  const profile = (u.staff_profiles as any) || (u.student_profiles as any)
                  const fullName = profile?.full_name || "—"
                  const roleObj = Array.isArray(u.roles) ? u.roles[0] : (u.roles as any)
                  const roleName = roleObj?.name || "—"
                  const initial = fullName !== "—" ? fullName[0].toUpperCase() : u.email[0].toUpperCase()
                  
                  return (
                    <tr key={u.id} className="hover:bg-[#f8fafc] transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-full flex items-center justify-center text-white font-medium text-sm flex-shrink-0 ${
                            roleName === "admin" ? "bg-purple-500" :
                            roleName === "staff" ? "bg-blue-500" :
                            "bg-green-500"
                          }`}>
                            {initial}
                          </div>
                          <div>
                            <p className="font-medium text-[#1e293b]">{fullName}</p>
                            <p className="text-[#64748b] text-xs mt-0.5">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                          roleName === "admin" ? "bg-purple-100 text-purple-700" :
                          roleName === "staff" ? "bg-blue-100 text-blue-700" :
                          "bg-green-100 text-green-700"
                        }`}>
                          {roleName.charAt(0).toUpperCase() + roleName.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                          u.is_active ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
                        }`}>
                          {u.is_active ? "Active" : "Archived"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-[#64748b]">
                        {new Date(u.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link href={`/admin/users/${u.id}`} className="inline-flex text-[#1e3a5f] hover:text-[#f0a500] hover:underline text-xs font-medium transition-colors">
                          View Details
                        </Link>
                      </td>
                    </tr>
                  )
                })}
                {filteredUsers.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-16 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mb-3">
                          <UsersIcon className="w-6 h-6 text-gray-400" />
                        </div>
                        <p className="text-[#1e293b] font-medium">No users found</p>
                        <p className="text-[#64748b] text-sm mt-1">Try adjusting your filters or search terms.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  )
}
