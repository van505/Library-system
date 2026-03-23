"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/utils/supabase/client"
import StaffSidebar from "@/components/StaffSidebar"

export default function StaffShelvesPage() {
  const supabase = createClient()
  const [shelves, setShelves] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [form, setForm] = useState({
    shelf_code: "", section_name: "", row_label: "",
    column_label: "", position_detail: "", floor: "", notes: "",
  })

  useEffect(() => { fetchShelves() }, [])

  async function fetchShelves() {
    const { data } = await supabase.from("shelves").select("*").order("shelf_code")
    if (data) setShelves(data)
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError("")
    setSuccess("")
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { error } = await supabase.from("shelves").insert({ ...form, updated_by: user.id })
    if (error) { setError(error.message) } else {
      setSuccess("Shelf added!")
      setForm({ shelf_code: "", section_name: "", row_label: "", column_label: "", position_detail: "", floor: "", notes: "" })
      fetchShelves()
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <StaffSidebar />
      <main className="flex-1 p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#1e3a5f]">Shelves</h1>
          <p className="text-gray-500 text-sm mt-1">Manage physical shelf locations</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <h2 className="text-lg font-semibold text-[#1e3a5f] mb-4">Add New Shelf</h2>
            {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 text-sm">{error}</div>}
            {success && <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4 text-sm">{success}</div>}
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { name: "shelf_code", label: "Shelf Code *", required: true, placeholder: "e.g. 1A" },
                  { name: "floor", label: "Floor", required: false, placeholder: "e.g. Ground Floor" },
                  { name: "section_name", label: "Section", required: false, placeholder: "e.g. Science" },
                  { name: "row_label", label: "Row Label", required: false, placeholder: "e.g. Top" },
                  { name: "column_label", label: "Column Label", required: false, placeholder: "e.g. Left" },
                  { name: "position_detail", label: "Position Detail", required: false, placeholder: "e.g. Near entrance" },
                ].map((field) => (
                  <div key={field.name}>
                    <label className="block text-xs font-medium text-gray-700 mb-1">{field.label}</label>
                    <input type="text" name={field.name} value={(form as any)[field.name]}
                      onChange={handleChange} required={field.required} placeholder={field.placeholder}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] text-sm" />
                  </div>
                ))}
              </div>
              <button type="submit" disabled={loading}
                className="w-full bg-[#1e3a5f] text-white py-2.5 rounded-lg font-medium hover:bg-[#162d4a] transition-colors disabled:opacity-50 text-sm">
                {loading ? "Adding..." : "Add Shelf"}
              </button>
            </form>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-[#1e3a5f]">All Shelves ({shelves.length})</h2>
            </div>
            <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto">
              {shelves.map((shelf) => (
                <div key={shelf.id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#1e3a5f]">{shelf.shelf_code}</span>
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">{shelf.floor || "—"}</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{shelf.section_name || "No section"}</p>
                </div>
              ))}
              {shelves.length === 0 && <div className="px-6 py-8 text-center text-gray-400 text-sm">No shelves yet.</div>}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
