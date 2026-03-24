import { createClient } from "@/utils/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import AdminSidebar from "@/components/AdminSidebar"
import { Search, Filter, BookOpen } from "lucide-react"

export default async function BooksPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; search?: string; category?: string }>
}) {
  const unresolvedParams = await searchParams;
  const tab = unresolvedParams.tab || "active"
  const search = unresolvedParams.search || ""
  const categoryFilter = unresolvedParams.category || ""

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: userData } = await supabase
    .from("users").select("roles(name)").eq("id", user.id).single()
  const roleName = Array.isArray(userData?.roles) ? userData.roles[0]?.name : (userData?.roles as any)?.name
  if (!["admin", "staff"].includes(roleName)) redirect("/login")

  let query = supabase
    .from("books")
    .select("*, categories(name)")
    .eq("is_active", tab === "active")
    .order("created_at", { ascending: false })

  if (categoryFilter) {
    query = query.eq("category_id", categoryFilter)
  }

  const { data: books } = await query
  
  const { data: categories } = await supabase.from("categories").select("id, name").order("name")

  const filteredBooks = books?.filter((b) => {
    if (!search) return true
    const q = search.toLowerCase()
    return b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q)
  }) || []

  return (
    <div className="min-h-screen bg-[#f8fafc] flex">
      <AdminSidebar />
      <main className="flex-1 p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-[#1e3a5f]">Books Catalog</h1>
            <p className="text-[#64748b] text-sm mt-1">{books?.length || 0} books found</p>
          </div>
          <Link href="/admin/books/new"
            className="bg-[#1e3a5f] text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-[#162d4a] transition-all hover:shadow-md hover:-translate-y-0.5">
            + Add Book
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-6">
          <div className="border-b border-gray-100">
            <div className="flex px-6 pt-4 gap-6">
              <Link href="?tab=active" className={`pb-3 text-sm font-medium border-b-2 transition-colors ${tab === "active" ? "border-[#f0a500] text-[#1e3a5f]" : "border-transparent text-gray-500 hover:text-gray-700"}`}>
                Active Books
              </Link>
              <Link href="?tab=archived" className={`pb-3 text-sm font-medium border-b-2 transition-colors ${tab === "archived" ? "border-[#f0a500] text-[#1e3a5f]" : "border-transparent text-gray-500 hover:text-gray-700"}`}>
                Archived Books
              </Link>
            </div>
          </div>

          <div className="p-4 border-b border-gray-100 bg-gray-50/50 flex gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <form action="">
                <input type="hidden" name="tab" value={tab} />
                <input type="hidden" name="category" value={categoryFilter} />
                <input
                  type="text"
                  name="search"
                  defaultValue={search}
                  placeholder="Search by title or author..."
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
                  name="category" 
                  defaultValue={categoryFilter}
                  onChange={(e) => e.target.form?.submit()}
                  className="pl-9 pr-8 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] transition-shadow appearance-none"
                >
                  <option value="">All Categories</option>
                  {categories?.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </form>
            </div>
          </div>

          <table className="w-full text-sm">
            <thead className="bg-[#f8fafc] border-b border-gray-100">
              <tr>
                <th className="text-left px-6 py-4 text-[#64748b] font-medium tracking-wide text-xs uppercase">Title</th>
                <th className="text-left px-6 py-4 text-[#64748b] font-medium tracking-wide text-xs uppercase">Author</th>
                <th className="text-left px-6 py-4 text-[#64748b] font-medium tracking-wide text-xs uppercase">Category</th>
                <th className="text-left px-6 py-4 text-[#64748b] font-medium tracking-wide text-xs uppercase">Copies</th>
                <th className="text-right px-6 py-4 text-[#64748b] font-medium tracking-wide text-xs uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredBooks.map((book) => (
                <tr key={book.id} className="hover:bg-[#f8fafc] transition-colors group">
                  <td className="px-6 py-4 font-medium text-[#1e293b]">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#f0a500]/10 flex items-center justify-center flex-shrink-0">
                        <BookOpen className="w-4 h-4 text-[#f0a500]" />
                      </div>
                      <span className="line-clamp-2">{book.title}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-[#64748b]">{book.author}</td>
                  <td className="px-6 py-4">
                    <span className="inline-block px-2.5 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                      {(book.categories as any)?.name || "Uncategorized"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-[#64748b] font-medium">
                    {book.total_copies}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link href={`/admin/books/${book.id}`}
                      className="inline-flex text-[#1e3a5f] hover:text-[#f0a500] hover:underline text-xs font-medium transition-colors">
                      View details
                    </Link>
                  </td>
                </tr>
              ))}
              {filteredBooks.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mb-3">
                        <BookOpen className="w-6 h-6 text-gray-400" />
                      </div>
                      <p className="text-[#1e293b] font-medium">No books found</p>
                      <p className="text-[#64748b] text-sm mt-1">Try adjusting your filters or search terms.</p>
                    </div>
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
