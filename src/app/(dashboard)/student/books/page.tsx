import { createClient } from "@/utils/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import StudentSidebar from "@/components/StudentSidebar"
import { Search, BookOpen } from "lucide-react"

export const metadata = { title: "Browse Books | Library System" }

export default async function StudentBooksPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string }>
}) {
  const unresolvedParams = await searchParams;
  const search = unresolvedParams.search || ""

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: userData } = await supabase
    .from("users").select("roles(name)").eq("id", user.id).single()
  const roleName = Array.isArray(userData?.roles) ? userData.roles[0]?.name : (userData?.roles as any)?.name
  if (roleName !== "student") redirect("/login")

  const { data: books } = await supabase
    .from("books")
    .select(`
      id, title, author, description,
      categories(name),
      book_copies(id, status)
    `)
    .eq("is_active", true)
    .order("created_at", { ascending: false })

  const filteredBooks = books?.filter((b) => {
    if (!search) return true
    const q = search.toLowerCase()
    return b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q)
  }) || []

  return (
    <div className="min-h-screen bg-[#f8fafc] flex">
      <StudentSidebar />
      <main className="flex-1 p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-[#1e3a5f]">Browse Books</h1>
            <p className="text-[#64748b] text-sm mt-1">Explore our collection of learning resources</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-8 flex gap-4">
          <div className="relative flex-1 max-w-xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <form action="">
              <input
                type="text"
                name="search"
                defaultValue={search}
                placeholder="Search by title or author..."
                className="w-full pl-12 pr-4 py-3 bg-[#f8fafc] border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] transition-shadow"
              />
            </form>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredBooks.map((book) => {
            const copies = (book.book_copies as any[]) || []
            const availableCopies = copies.filter(c => c.status === "available").length
            const isAvailable = availableCopies > 0

            return (
              <div key={book.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-all group flex flex-col h-full">
                <div className="flex justify-between items-start mb-4">
                  <div className="w-12 h-12 rounded-xl bg-[#1e3a5f]/5 flex items-center justify-center group-hover:bg-[#1e3a5f]/10 transition-colors">
                    <BookOpen className="w-6 h-6 text-[#1e3a5f]" />
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    isAvailable ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
                  }`}>
                    {isAvailable ? "Available" : "All On Loan"}
                  </span>
                </div>
                
                <h3 className="font-bold text-[#1e293b] text-base leading-tight mb-1 line-clamp-2">{book.title}</h3>
                <p className="text-[#64748b] text-xs font-medium mb-3">{book.author}</p>
                
                <div className="mb-4">
                  <span className="inline-block px-2.5 py-1 bg-gray-100 text-gray-700 text-[10px] uppercase font-bold tracking-wider rounded-md">
                    {(book.categories as any)?.name || "Uncategorized"}
                  </span>
                </div>
                
                <p className="text-[#64748b] text-xs line-clamp-3 mb-6 flex-1">
                  {book.description || "No description available."}
                </p>

                <div className="mt-auto pt-4 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-xs font-medium text-[#64748b]">
                    {availableCopies} {availableCopies === 1 ? 'copy' : 'copies'} available
                  </span>
                  
                  {isAvailable ? (
                    <button onClick={() => alert("Please visit the library desk to borrow this book.")}
                      className="text-xs px-3 py-1.5 bg-[#f0a500] text-white font-medium rounded-lg hover:bg-[#d4940a] transition-colors shadow-sm">
                      Borrow
                    </button>
                  ) : (
                    <button disabled
                      className="text-xs px-3 py-1.5 bg-gray-100 text-gray-400 font-medium rounded-lg cursor-not-allowed">
                      Unavailable
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
        
        {filteredBooks.length === 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center shadow-sm">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <BookOpen className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-bold text-[#1e293b] mb-1">No books found</h3>
            <p className="text-[#64748b] text-sm max-w-md mx-auto">
              We couldn't find any books matching your search. Please try adjusting your search terms or browse our full catalog.
            </p>
          </div>
        )}
      </main>
    </div>
  )
}
