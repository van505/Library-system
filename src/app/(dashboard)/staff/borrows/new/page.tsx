"use client"

import { useState } from "react"
import { createClient } from "@/utils/supabase/client"
import Link from "next/link"
import StaffSidebar from "@/components/StaffSidebar"

type Step = "student" | "book" | "confirm" | "done"

export default function ProcessBorrowPage() {
  const supabase = createClient()
  const [step, setStep] = useState<Step>("student")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const [studentQuery, setStudentQuery] = useState("")
  const [student, setStudent] = useState<any>(null)

  const [bookQuery, setBookQuery] = useState("")
  const [book, setBook] = useState<any>(null)
  const [availableCopy, setAvailableCopy] = useState<any>(null)

  const [dueDate, setDueDate] = useState("")
  const [borrowResult, setBorrowResult] = useState<{ dueDate: string } | null>(null)
  const [noAvailableCopy, setNoAvailableCopy] = useState(false)
  const [reservationCreated, setReservationCreated] = useState(false)

  async function searchStudent(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError("")
    const { data } = await supabase
      .from("users")
      .select("id, email, student_profiles(full_name, student_number, course, year_level)")
      .or(`email.ilike.%${studentQuery}%`)
      .eq("membership_status", "active")
      .limit(1)
      .maybeSingle()

    // Also try by student number
    let result = data
    if (!result) {
      const { data: byNum } = await supabase
        .from("student_profiles")
        .select("user_id, full_name, student_number, users(id, email)")
        .ilike("student_number", `%${studentQuery}%`)
        .limit(1)
        .maybeSingle()
      if (byNum) result = { id: (byNum.users as any)?.id, email: (byNum.users as any)?.email, student_profiles: byNum } as any
    }

    if (!result) {
      setError("Student not found.")
    } else {
      setStudent(result)
      setStep("book")
    }
    setLoading(false)
  }

  async function searchBook(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError("")
    const { data: books } = await supabase
      .from("books")
      .select("id, title, author, total_copies")
      .ilike("title", `%${bookQuery}%`)
      .eq("is_active", true)
      .limit(1)
      .maybeSingle()

    if (!books) {
      setError("Book not found.")
      setLoading(false)
      return
    }

    setBook(books)

    // Check for available copy
    const { data: copy } = await supabase
      .from("book_copies")
      .select("id, copy_number, shelf_id")
      .eq("book_id", books.id)
      .eq("status", "available")
      .limit(1)
      .maybeSingle()

    if (copy) {
      setAvailableCopy(copy)
      setNoAvailableCopy(false)
    } else {
      setAvailableCopy(null)
      setNoAvailableCopy(true)
    }

    // Get due date from system_settings
    const { data: settings } = await supabase
      .from("system_settings")
      .select("value")
      .eq("key", "max_borrow_days")
      .maybeSingle()

    const maxDays = parseInt(settings?.value || "14")
    const due = new Date()
    due.setDate(due.getDate() + maxDays)
    setDueDate(due.toISOString().split("T")[0])

    setStep("confirm")
    setLoading(false)
  }

  async function processBorrow() {
    setLoading(true)
    setError("")
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    // Update copy status
    await supabase.from("book_copies").update({ status: "on_loan" }).eq("id", availableCopy.id)

    // Create borrow record
    const { error } = await supabase.from("borrow_records").insert({
      user_id: student.id,
      book_copy_id: availableCopy.id,
      borrowed_at: new Date().toISOString(),
      due_date: dueDate,
      status: "active",
      processed_by: user.id,
    })

    if (error) {
      setError(error.message)
    } else {
      setBorrowResult({ dueDate })
      setStep("done")
    }
    setLoading(false)
  }

  async function createReservation() {
    setLoading(true)
    setError("")
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    // Get current queue length
    const { count } = await supabase
      .from("reservations")
      .select("*", { count: "exact", head: true })
      .eq("book_id", book.id)
      .eq("status", "pending")

    const { error } = await supabase.from("reservations").insert({
      user_id: student.id,
      book_id: book.id,
      status: "pending",
      queue_position: (count ?? 0) + 1,
      reserved_at: new Date().toISOString(),
    })

    if (error) {
      setError(error.message)
    } else {
      setReservationCreated(true)
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <StaffSidebar />
      <main className="flex-1 p-8">
      <div className="mb-6">
        <Link href="/staff/borrows" className="text-sm text-gray-500 hover:text-[#1e3a5f] mb-2 inline-block">← Back to Borrows</Link>
        <h1 className="text-2xl font-bold text-[#1e3a5f]">Process Borrow</h1>
        <p className="text-gray-500 text-sm mt-1">Search a student and book to process a borrow</p>
      </div>

      {/* Step Indicator */}
      <div className="flex items-center gap-2 mb-8">
        {["student", "book", "confirm"].map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
              step === s || (step === "done" && i <= 2) ? "bg-[#1e3a5f] text-white" :
              ["book", "confirm", "done"].includes(step) && i < ["student", "book", "confirm"].indexOf(step) ? "bg-green-500 text-white" :
              "bg-gray-200 text-gray-500"
            }`}>{i + 1}</div>
            <span className="text-sm text-gray-500 capitalize">{s}</span>
            {i < 2 && <div className="w-8 h-px bg-gray-300" />}
          </div>
        ))}
      </div>

      {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 text-sm">{error}</div>}

      {/* Step 1: Find Student */}
      {step === "student" && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-[#1e3a5f] mb-4">Find Student</h2>
          <form onSubmit={searchStudent} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email or Student Number</label>
              <input type="text" value={studentQuery} onChange={(e) => setStudentQuery(e.target.value)} required
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] text-sm"
                placeholder="student@school.edu or 2024-00001" />
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-[#1e3a5f] text-white py-2.5 rounded-lg font-medium hover:bg-[#162d4a] transition-colors disabled:opacity-50 text-sm">
              {loading ? "Searching..." : "Search Student"}
            </button>
          </form>
        </div>
      )}

      {/* Step 2: Find Book */}
      {step === "book" && student && (
        <div className="space-y-4">
          <div className="bg-green-50 border border-green-200 rounded-xl p-4">
            <p className="text-sm font-medium text-green-800">Student found</p>
            <p className="text-green-700 text-sm">{(student.student_profiles as any)?.full_name || student.email}</p>
            <p className="text-xs text-green-600">{student.email}</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-[#1e3a5f] mb-4">Find Book</h2>
            <form onSubmit={searchBook} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Book Title</label>
                <input type="text" value={bookQuery} onChange={(e) => setBookQuery(e.target.value)} required
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] text-sm"
                  placeholder="Search by title..." />
              </div>
              <button type="submit" disabled={loading}
                className="w-full bg-[#1e3a5f] text-white py-2.5 rounded-lg font-medium hover:bg-[#162d4a] transition-colors disabled:opacity-50 text-sm">
                {loading ? "Searching..." : "Search Book"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Step 3: Confirm / No copies */}
      {step === "confirm" && book && (
        <div className="space-y-4">
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-sm">
            <p className="font-medium text-green-800">Student: {(student.student_profiles as any)?.full_name || student.email}</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-[#1e3a5f] mb-1">{book.title}</h2>
            <p className="text-gray-500 text-sm mb-4">{book.author}</p>
            {!noAvailableCopy ? (
              <div className="space-y-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm">
                  <p className="text-blue-800">✓ Available copy found: <strong>{availableCopy?.copy_number}</strong></p>
                  <p className="text-blue-700 mt-1">Due date: <strong>{new Date(dueDate).toLocaleDateString("en-PH", { year: "numeric", month: "long", day: "numeric" })}</strong></p>
                </div>
                <button onClick={processBorrow} disabled={loading}
                  className="w-full bg-[#1e3a5f] text-white py-3 rounded-lg font-medium hover:bg-[#162d4a] transition-colors disabled:opacity-50">
                  {loading ? "Processing..." : "Confirm Borrow"}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800">
                  No available copies of this book. All copies are currently on loan.
                </div>
                {!reservationCreated ? (
                  <button onClick={createReservation} disabled={loading}
                    className="w-full bg-[#f0a500] text-white py-3 rounded-lg font-medium hover:bg-[#d4940a] transition-colors disabled:opacity-50">
                    {loading ? "Creating..." : "Create Reservation Instead"}
                  </button>
                ) : (
                  <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
                    Reservation created successfully! The student will be notified when a copy becomes available.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Done */}
      {step === "done" && borrowResult && (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">✓</span>
          </div>
          <h2 className="text-xl font-bold text-[#1e3a5f] mb-2">Borrow Processed!</h2>
          <p className="text-gray-500 text-sm mb-1">
            <strong>{(student.student_profiles as any)?.full_name || student.email}</strong> has borrowed <strong>{book.title}</strong>
          </p>
          <p className="text-gray-500 text-sm mb-6">
            Due date: <strong>{new Date(borrowResult.dueDate).toLocaleDateString("en-PH", { year: "numeric", month: "long", day: "numeric" })}</strong>
          </p>
          <button onClick={() => {
            setStep("student")
            setStudent(null)
            setBook(null)
            setAvailableCopy(null)
            setStudentQuery("")
            setBookQuery("")
            setBorrowResult(null)
            setNoAvailableCopy(false)
            setReservationCreated(false)
          }}
            className="bg-[#1e3a5f] text-white px-6 py-2.5 rounded-lg font-medium hover:bg-[#162d4a] transition-colors text-sm">
            Process Another Borrow
          </button>
        </div>
      )}
      </main>
    </div>
  )
}
