"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/utils/supabase/client"
import AdminSidebar from "@/components/AdminSidebar"

export default function SystemSettingsPage() {
  const supabase = createClient()
  const [settings, setSettings] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<string | null>(null)
  const [editValues, setEditValues] = useState<Record<string, string>>({})

  useEffect(() => {
    supabase.from("system_settings").select("*").order("key").then(({ data }) => {
      if (data) {
        setSettings(data)
        const vals: Record<string, string> = {}
        data.forEach((s) => { vals[s.id] = s.value })
        setEditValues(vals)
      }
      setLoading(false)
    })
  }, [])

  async function handleSave(id: string) {
    setSaving(id)
    await supabase.from("system_settings").update({ value: editValues[id] }).eq("id", id)
    setSaving(null)
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <AdminSidebar />
      <main className="flex-1 p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#1e3a5f]">System Settings</h1>
          <p className="text-gray-500 text-sm mt-1">Configure application settings</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Key</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Value</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Description</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading && <tr><td colSpan={4} className="px-6 py-8 text-center text-gray-400">Loading...</td></tr>}
              {!loading && settings.map((s) => (
                <tr key={s.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-mono text-sm text-[#1e3a5f] font-medium">{s.key}</td>
                  <td className="px-6 py-4">
                    <input
                      type="text"
                      value={editValues[s.id] ?? s.value}
                      onChange={(e) => setEditValues({ ...editValues, [s.id]: e.target.value })}
                      className="px-3 py-1.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] text-sm w-40"
                    />
                  </td>
                  <td className="px-6 py-4 text-gray-500">{s.description || "—"}</td>
                  <td className="px-6 py-4">
                    <button onClick={() => handleSave(s.id)} disabled={saving === s.id}
                      className="text-xs px-3 py-1.5 bg-[#1e3a5f] text-white rounded-lg hover:bg-[#162d4a] transition-colors disabled:opacity-50">
                      {saving === s.id ? "Saving..." : "Save"}
                    </button>
                  </td>
                </tr>
              ))}
              {!loading && settings.length === 0 && (
                <tr><td colSpan={4} className="px-6 py-8 text-center text-gray-400">No settings found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  )
}
