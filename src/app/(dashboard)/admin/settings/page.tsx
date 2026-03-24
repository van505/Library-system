"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/utils/supabase/client"
import AdminSidebar from "@/components/AdminSidebar"
import { Settings, Save, CheckCircle2 } from "lucide-react"

export default function SystemSettingsPage() {
  const supabase = createClient()
  const [settings, setSettings] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<string | null>(null)
  const [editValues, setEditValues] = useState<Record<string, string>>({})
  const [toastMessage, setToastMessage] = useState<string | null>(null)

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
    setToastMessage("Setting updated successfully!")
    setTimeout(() => setToastMessage(null), 3000)
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] flex">
      <AdminSidebar />
      <main className="flex-1 p-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="bg-[#1e3a5f]/10 p-3 rounded-xl">
            <Settings className="w-6 h-6 text-[#1e3a5f]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#1e3a5f]">System Settings</h1>
            <p className="text-[#64748b] text-sm mt-1">Configure global application parameters</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden max-w-5xl">
          <table className="w-full text-sm">
            <thead className="bg-[#f8fafc] border-b border-gray-100">
              <tr>
                <th className="text-left px-6 py-4 text-[#64748b] font-medium tracking-wide text-xs uppercase w-1/4">Key</th>
                <th className="text-left px-6 py-4 text-[#64748b] font-medium tracking-wide text-xs uppercase w-1/3">Value</th>
                <th className="text-left px-6 py-4 text-[#64748b] font-medium tracking-wide text-xs uppercase hidden sm:table-cell">Description</th>
                <th className="text-right px-6 py-4 text-[#64748b] font-medium tracking-wide text-xs uppercase w-24">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading && <tr><td colSpan={4} className="px-6 py-12 text-center text-gray-400">Loading settings...</td></tr>}
              {!loading && settings.map((s) => (
                <tr key={s.id} className="hover:bg-gray-50 transition-colors group">
                  <td className="px-6 py-4">
                    <span className="font-mono text-sm text-[#1e3a5f] bg-gray-100 px-2 py-1 rounded-md">{s.key}</span>
                  </td>
                  <td className="px-6 py-4">
                    <input
                      type="text"
                      value={editValues[s.id] ?? s.value}
                      onChange={(e) => setEditValues({ ...editValues, [s.id]: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent text-sm transition-all"
                    />
                  </td>
                  <td className="px-6 py-4 text-[#64748b] hidden sm:table-cell">{s.description || "—"}</td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => handleSave(s.id)} disabled={saving === s.id}
                      className="inline-flex items-center justify-center gap-2 text-xs px-4 py-2 bg-[#1e3a5f] text-white font-medium rounded-lg hover:bg-[#162d4a] transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-sm">
                      {saving === s.id ? "Saving..." : <><Save className="w-3.5 h-3.5"/> Save</>}
                    </button>
                  </td>
                </tr>
              ))}
              {!loading && settings.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <Settings className="w-8 h-8 text-gray-300 mb-3" />
                      <p className="text-gray-500 font-medium text-base">No system settings found</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Global Toast Notification */}
        {toastMessage && (
          <div className="fixed bottom-8 right-8 bg-emerald-600 text-white px-5 py-3 rounded-xl shadow-lg flex items-center gap-3 animate-in slide-in-from-bottom-2 fade-in duration-300 z-50">
            <CheckCircle2 className="w-5 h-5" />
            <p className="font-medium text-sm">{toastMessage}</p>
          </div>
        )}
      </main>
    </div>
  )
}
