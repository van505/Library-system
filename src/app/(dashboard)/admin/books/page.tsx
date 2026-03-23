import { createClient } from "@/utils/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import AdminSidebar from "@/components/AdminSidebar"

export default async function BooksPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: userData } = await supabase
    .from("users").select("roles(name)").eq("id", user.id).single()
  const role = (userData?.roles as any)?.name
  if (!["admin", "staff"].includes(role)) redirect("/login")

  const { data: books } = await supabase
    .from("books")
    .select("*, categories(name)")
    .eq("is_active", true)
    .order("created_at", { ascending: false })

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <AdminSidebar />
      <main className="flex-1 p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-[#1e3a5f]">Books</h1>
            <p className="text-gray-500 text-sm mt-1">{books?.length || 0} books in the system</p>
          </div>
          <Link href="/admin/books/new"
            className="bg-[#1e3a5f] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#162d4a] transition-colors">
            + Add Book
          </Link>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Title</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Author</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Category</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Copies</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {books?.map((book) => (
                <tr key={book.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-800">{book.title}</td>
                  <td className="px-6 py-4 text-gray-600">{book.author}</td>
                  <td className="px-6 py-4 text-gray-600">{(book.categories as any)?.name || "—"}</td>
                  <td className="px-6 py-4 text-gray-600">{book.total_copies}</td>
                  <td className="px-6 py-4">
                    <Link href={`/admin/books/${book.id}`}
                      className="text-[#1e3a5f] hover:underline text-xs font-medium">
                      View / Edit
                    </Link>
                  </td>
                </tr>
              ))}
              {(!books || books.length === 0) && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-400">
                    No books added yet. Click &quot;+ Add Book&quot; to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  )
}
