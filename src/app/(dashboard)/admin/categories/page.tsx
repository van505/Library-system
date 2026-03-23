"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/utils/supabase/client"
import AdminSidebar from "@/components/AdminSidebar"

export default function CategoriesPage() {
  const supabase = createClient()
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [form, setForm] = useState({ name: "", description: "" })

  useEffect(() => { fetchCategories() }, [])

  async function fetchCategories() {
    const { data } = await supabase
      .from("categories")
      .select("*, books(count)")
      .order("name")
    if (data) setCategories(data)
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError("")
    setSuccess("")
    const { error } = await supabase.from("categories").insert(form)
    if (error) {
      setError(error.message)
    } else {
      setSuccess("Category added!")
      setForm({ name: "", description: "" })
      fetchCategories()
    }
    setLoading(false)
  }

  async function handleDelete(id: string, bookCount: number) {
    if (bookCount > 0) {
      setError("Cannot delete a category that has books assigned to it.")
      return
    }
    const { error } = await supabase.from("categories").delete().eq("id", id)
    if (error) { setError(error.message) } else { fetchCategories() }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <AdminSidebar />
      <main className="flex-1 p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#1e3a5f]">Categories</h1>
          <p className="text-gray-500 text-sm mt-1">Manage book categories</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <h2 className="text-lg font-semibold text-[#1e3a5f] mb-4">Add New Category</h2>
            {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 text-sm">{error}</div>}
            {success && <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4 text-sm">{success}</div>}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                <input type="text" name="name" value={form.name} onChange={handleChange} required
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] text-sm"
                  placeholder="e.g. Science" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea name="description" value={form.description} onChange={handleChange} rows={3}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] text-sm resize-none"
                  placeholder="Brief description..." />
              </div>
              <button type="submit" disabled={loading}
                className="w-full bg-[#1e3a5f] text-white py-2.5 rounded-lg font-medium hover:bg-[#162d4a] transition-colors disabled:opacity-50 text-sm">
                {loading ? "Adding..." : "Add Category"}
              </button>
            </form>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-[#1e3a5f]">All Categories ({categories.length})</h2>
            </div>
            <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto">
              {categories.map((cat) => {
                const bookCount = (cat.books as any)?.[0]?.count ?? 0
                return (
                  <div key={cat.id} className="px-6 py-4 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-800">{cat.name}</p>
                      {cat.description && <p className="text-xs text-gray-500 mt-0.5">{cat.description}</p>}
                      <p className="text-xs text-blue-500 mt-1">{bookCount} book{bookCount !== 1 ? "s" : ""}</p>
                    </div>
                    <button onClick={() => handleDelete(cat.id, bookCount)}
                      className="text-xs text-red-500 hover:text-red-700 transition-colors px-2 py-1 rounded hover:bg-red-50">
                      Delete
                    </button>
                  </div>
                )
              })}
              {categories.length === 0 && (
                <div className="px-6 py-8 text-center text-gray-400 text-sm">No categories yet.</div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
