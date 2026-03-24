"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/utils/supabase/client"
import Link from "next/link"
import { BookOpen, Eye, EyeOff } from "lucide-react"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { data, error: loginError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (loginError) {
      setError(loginError.message)
      setLoading(false)
      return
    }

    if (data?.user) {
      const { data: userData } = await supabase
        .from("users")
        .select("roles(name)")
        .eq("id", data.user.id)
        .single()

      const roleName = Array.isArray(userData?.roles) ? userData.roles[0]?.name : (userData?.roles as any)?.name

      if (roleName === "admin") router.push("/admin")
      else if (roleName === "staff") router.push("/staff")
      else router.push("/student")
    }
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Decorative background vectors */}
      <div className="absolute top-0 left-0 w-full h-96 bg-[#1e3a5f] -skew-y-3 transform origin-top-left -z-10 shadow-xl" />
      <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-white/5 blur-3xl -z-10" />
      <div className="absolute top-32 -left-32 w-80 h-80 rounded-full bg-white/5 blur-3xl -z-10" />

      <div className="w-full max-w-md bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-gray-100 p-10 flex flex-col relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-[#1e3a5f] to-[#f0a500]" />
        
        <div className="flex flex-col items-center mb-8">
          <div className="bg-[#1e3a5f]/10 p-4 rounded-full mb-4">
            <BookOpen className="w-8 h-8 text-[#1e3a5f]" />
          </div>
          <h2 className="text-3xl font-bold text-[#1e3a5f] bg-clip-text">Welcome Back</h2>
          <p className="text-gray-500 text-sm mt-2 text-center">Sign in to manage your library account and explore resources.</p>
        </div>

        <form onSubmit={handleLogin}>
          {error && <div className="p-3 mb-6 bg-red-50 border border-red-100 text-red-600 text-sm font-medium rounded-xl text-center animate-in fade-in zoom-in duration-300">{error}</div>}

          <div className="space-y-5 flex-1">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5" htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                className="w-full border border-gray-200 px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/20 focus:border-[#1e3a5f] transition-all bg-gray-50 hover:bg-white text-sm"
                placeholder="you@university.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5" htmlFor="password">Password</label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  className="w-full border border-gray-200 px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/20 focus:border-[#1e3a5f] transition-all bg-gray-50 hover:bg-white text-sm pr-10"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-8 bg-[#1e3a5f] text-white py-3.5 rounded-xl font-semibold hover:bg-[#162d4a] transition-all disabled:opacity-70 disabled:cursor-not-allowed shadow-md hover:shadow-lg hover:-translate-y-0.5 flex justify-center items-center"
          >
            {loading ? (
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : "Sign In to Portal"}
          </button>
        </form>
        <p className="mt-8 text-center text-sm text-gray-500">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="text-[#f0a500] hover:text-[#d4940a] font-semibold hover:underline transition-colors">
            Register as Student
          </Link>
        </p>
      </div>
    </div>
  )
}
