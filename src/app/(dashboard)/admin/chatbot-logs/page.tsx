import { createClient } from "@/utils/supabase/server"
import { redirect } from "next/navigation"
import AdminSidebar from "@/components/AdminSidebar"

export default async function ChatbotLogsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: userData } = await supabase
    .from("users").select("roles(name)").eq("id", user.id).single()
  const roleName = Array.isArray(userData?.roles) ? userData.roles[0]?.name : (userData?.roles as any)?.name
  if (roleName !== "admin") redirect("/login")

  const { data: logs } = await supabase
    .from("chatbot_logs")
    .select("id, query, ai_response, intent, is_helpful, created_at, users(email)")
    .order("created_at", { ascending: false })

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <AdminSidebar />
      <main className="flex-1 p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#1e3a5f]">Chatbot Logs</h1>
          <p className="text-gray-500 text-sm mt-1">{logs?.length || 0} total interactions</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">User</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Query</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Response</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Intent</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Helpful</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {logs?.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-gray-600 text-xs">{(log.users as any)?.email || "Guest"}</td>
                  <td className="px-6 py-4 max-w-xs">
                    <p className="text-gray-800 text-xs line-clamp-2">{log.query}</p>
                  </td>
                  <td className="px-6 py-4 max-w-sm">
                    <p className="text-gray-600 text-xs line-clamp-2">{log.ai_response}</p>
                  </td>
                  <td className="px-6 py-4">
                    {log.intent && (
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                        {log.intent}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {log.is_helpful === null || log.is_helpful === undefined ? (
                      <span className="text-gray-400 text-xs">—</span>
                    ) : log.is_helpful ? (
                      <span className="text-green-600 text-lg">👍</span>
                    ) : (
                      <span className="text-red-500 text-lg">👎</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-gray-500 text-xs whitespace-nowrap">
                    {new Date(log.created_at).toLocaleString()}
                  </td>
                </tr>
              ))}
              {(!logs || logs.length === 0) && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-400">No chatbot logs yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  )
}
