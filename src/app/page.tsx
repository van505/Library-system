"use client"

import { useState, useEffect, useRef } from "react"
import { createClient } from "@/utils/supabase/client"
import Link from "next/link"
import { Send, Bot, User } from "lucide-react"

interface Message {
  role: "user" | "assistant"
  content: string
}

interface Book {
  id: string
  title: string
  author: string
  categories: { name: string } | null
}

export default function LandingPage() {
  const supabase = createClient()
  const [books, setBooks] = useState<Book[]>([])
  const [search, setSearch] = useState("")
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hi! I'm the Library Assistant. Ask me about book locations, availability, or what books we have on a topic!",
    },
  ])
  const [input, setInput] = useState("")
  const [chatLoading, setChatLoading] = useState(false)
  const [sessionId] = useState(() => crypto.randomUUID())
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => { fetchBooks() }, [])
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  async function fetchBooks() {
    const { data } = await supabase
      .from("books")
      .select("id, title, author, categories(name)")
      .eq("is_active", true)
      .order("created_at", { ascending: false })
    if (data) setBooks(data as any)
  }

  async function handleSend() {
    if (!input.trim() || chatLoading) return
    const userMessage = input.trim()
    setInput("")
    setMessages((prev) => [...prev, { role: "user", content: userMessage }])
    setChatLoading(true)

    try {
      const res = await fetch("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage, sessionId }),
      })
      const data = await res.json()
      setMessages((prev) => [...prev, { role: "assistant", content: data.response }])
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", content: "Sorry, something went wrong." }])
    }
    setChatLoading(false)
  }

  const filteredBooks = books.filter((b) =>
    b.title.toLowerCase().includes(search.toLowerCase()) ||
    b.author.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="bg-[#1e3a5f] sticky top-0 z-50 shadow-lg">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-[#f0a500] rounded-full w-9 h-9 flex items-center justify-center">
              <span className="text-white font-bold">L</span>
            </div>
            <span className="text-white font-bold text-lg">Library System</span>
          </div>
          <div className="flex gap-3">
            <Link href="/login"
              className="border border-white text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-white hover:text-[#1e3a5f] transition-colors">
              Login
            </Link>
            <Link href="/register"
              className="bg-[#f0a500] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#d4940a] transition-colors">
              Register
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="bg-gradient-to-br from-[#1e3a5f] to-[#2a4f7c] text-white py-24 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-2 text-sm mb-6">
            <span className="w-2 h-2 bg-[#f0a500] rounded-full"></span>
            School Library Management System
          </div>
          <h1 className="text-5xl font-bold mb-6 leading-tight">
            Your Gateway to<br />
            <span className="text-[#f0a500]">Knowledge & Learning</span>
          </h1>
          <p className="text-blue-200 text-lg mb-10 max-w-2xl mx-auto">
            Browse our extensive collection of books, track your borrows, and get instant answers from our AI library assistant.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link href="/register"
              className="bg-[#f0a500] text-white px-8 py-3 rounded-xl font-semibold hover:bg-[#d4940a] transition-colors text-lg">
              Get Started
            </Link>
            <Link href="/login"
              className="border-2 border-white text-white px-8 py-3 rounded-xl font-semibold hover:bg-white hover:text-[#1e3a5f] transition-colors text-lg">
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Book Catalog */}
      <section className="py-20 px-6 bg-gray-50" id="catalog">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-[#1e3a5f] mb-3">Book Catalog</h2>
            <p className="text-gray-500">Browse our collection of {books.length} books</p>
          </div>
          <div className="mb-8">
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title or author..."
              className="w-full max-w-md mx-auto block px-5 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] text-sm shadow-sm" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredBooks.map((book) => (
              <div key={book.id} className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 hover:shadow-md transition-shadow">
                <div className="w-10 h-10 bg-[#1e3a5f] rounded-lg flex items-center justify-center mb-3">
                  <span className="text-white font-bold text-lg">{book.title[0]}</span>
                </div>
                <h3 className="font-semibold text-gray-800 text-sm leading-tight mb-1 line-clamp-2">{book.title}</h3>
                <p className="text-gray-500 text-xs mb-2">{book.author}</p>
                {book.categories && (
                  <span className="inline-block bg-blue-50 text-blue-700 text-xs px-2 py-1 rounded-full">
                    {book.categories.name}
                  </span>
                )}
                <div className="mt-3">
                  <Link href="/register"
                    className="block text-center text-xs text-[#1e3a5f] border border-[#1e3a5f] rounded-lg py-1.5 hover:bg-[#1e3a5f] hover:text-white transition-colors font-medium">
                    Borrow → Register
                  </Link>
                </div>
              </div>
            ))}
            {filteredBooks.length === 0 && (
              <div className="col-span-4 text-center text-gray-400 py-12">No books found.</div>
            )}
          </div>
        </div>
      </section>

      {/* AI Chatbot Section */}
      <section className="py-20 px-6 bg-white" id="chatbot">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-[#1e3a5f] mb-3">AI Library Assistant</h2>
            <p className="text-gray-500">Ask about book locations, availability, or anything about our collection</p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 shadow-lg overflow-hidden">
            <div className="bg-[#1e3a5f] px-6 py-4 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#f0a500] flex items-center justify-center">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-white font-medium text-sm">Library Assistant</p>
                <p className="text-blue-300 text-xs">AI-powered · Always available</p>
              </div>
            </div>

            <div className="h-80 overflow-y-auto p-6 space-y-4 bg-gray-50">
              {messages.map((msg, i) => (
                <div key={i} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  {msg.role === "assistant" && (
                    <div className="w-7 h-7 rounded-full bg-[#1e3a5f] flex items-center justify-center flex-shrink-0">
                      <Bot className="w-3.5 h-3.5 text-white" />
                    </div>
                  )}
                  <div className={`max-w-sm px-4 py-3 rounded-2xl text-sm whitespace-pre-line ${
                    msg.role === "user"
                      ? "bg-[#1e3a5f] text-white rounded-tr-none"
                      : "bg-white text-gray-800 rounded-tl-none border border-gray-200 shadow-sm"
                  }`}>
                    {msg.content}
                  </div>
                  {msg.role === "user" && (
                    <div className="w-7 h-7 rounded-full bg-[#f0a500] flex items-center justify-center flex-shrink-0">
                      <User className="w-3.5 h-3.5 text-white" />
                    </div>
                  )}
                </div>
              ))}
              {chatLoading && (
                <div className="flex gap-3 justify-start">
                  <div className="w-7 h-7 rounded-full bg-[#1e3a5f] flex items-center justify-center">
                    <Bot className="w-3.5 h-3.5 text-white" />
                  </div>
                  <div className="bg-white border border-gray-200 px-4 py-3 rounded-2xl rounded-tl-none shadow-sm">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="border-t border-gray-200 p-4 bg-white">
              <div className="flex gap-3">
                <input type="text" value={input} onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                  placeholder="Ask about a book or topic..."
                  className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] text-sm" />
                <button onClick={handleSend} disabled={chatLoading || !input.trim()}
                  className="bg-[#1e3a5f] text-white px-4 py-2.5 rounded-xl hover:bg-[#162d4a] transition-colors disabled:opacity-50">
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#1e3a5f] text-blue-200 py-10 px-6 text-center">
        <p className="text-sm">© {new Date().getFullYear()} Library Management System. All rights reserved.</p>
        <div className="flex gap-6 justify-center mt-4">
          <Link href="/login" className="text-blue-300 hover:text-white text-sm transition-colors">Login</Link>
          <Link href="/register" className="text-blue-300 hover:text-white text-sm transition-colors">Register</Link>
        </div>
      </footer>
    </div>
  )
}

