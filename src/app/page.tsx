"use client"

import Link from "next/link"
import { createClient } from "@/utils/supabase/client"
import { useEffect, useState } from "react"
import { BookOpen, Search, ArrowRight, BookMarked, User, Shield, Bot, X, Send } from "lucide-react"

export default function LandingPage() {
  const [stats, setStats] = useState({ books: 0, activeBorrows: 0 })
  const [searchQuery, setSearchQuery] = useState("")
  const [books, setBooks] = useState<any[]>([])
  
  // Floating chatbot
  const [isChatOpen, setIsChatOpen] = useState(false)
  const [chatMessage, setChatMessage] = useState("")
  const [chatHistory, setChatHistory] = useState<{role: 'user'|'assistant', content: string}[]>([])
  const [isChatLoading, setIsChatLoading] = useState(false)

  useEffect(() => {
    const supabase = createClient()

    Promise.all([
      supabase.from("books").select("*", { count: "exact", head: true }).eq("is_active", true),
      supabase.from("borrow_records").select("*", { count: "exact", head: true }).eq("status", "active"),
      supabase.from("books").select("*, categories(name)").eq("is_active", true).order("created_at", { ascending: false }).limit(6)
    ]).then(([booksRes, borrowsRes, recentBooksRes]) => {
      setStats({
        books: booksRes.count || 0,
        activeBorrows: borrowsRes.count || 0,
      })
      if (recentBooksRes.data) {
        setBooks(recentBooksRes.data)
      }
    })
  }, [])

  const filteredBooks = books.filter(b => 
    b.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    b.author.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!chatMessage.trim() || isChatLoading) return

    const userMessage = chatMessage.trim()
    setChatMessage("")
    setChatHistory(prev => [...prev, { role: "user", content: userMessage }])
    setIsChatLoading(true)

    try {
      const res = await fetch("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage }),
      })
      const data = await res.json()
      setChatHistory(prev => [...prev, { role: "assistant", content: data.response || "Something went wrong." }])
    } catch (err) {
      setChatHistory(prev => [...prev, { role: "assistant", content: "Sorry, I'm having trouble connecting right now." }])
    } finally {
      setIsChatLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans overflow-x-hidden">
      {/* Navigation */}
      <nav className="fixed w-full bg-white/80 backdrop-blur-md z-40 border-b border-gray-100 shadow-sm transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            <div className="flex items-center gap-3">
              <div className="bg-[#f0a500] p-2.5 rounded-xl shadow-sm">
                <BookOpen className="text-white w-6 h-6" />
              </div>
              <span className="text-2xl font-bold text-[#1e3a5f]">LibCore</span>
            </div>
            <div className="flex gap-4 items-center">
              <Link href="/login" className="text-[#1e3a5f] font-semibold hover:text-[#f0a500] transition-colors px-4 py-2">
                Sign In
              </Link>
              <Link href="/register" className="bg-[#1e3a5f] text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-[#162d4a] transition-all hover:shadow-md hover:-translate-y-0.5">
                Register
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative pt-32 pb-20 sm:pt-40 sm:pb-24 lg:pb-32 overflow-hidden bg-[#1e3a5f]">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-br from-[#1e3a5f] via-[#162d4a] to-[#0f1b2b]"></div>
          {/* Decorative elements */}
          <div className="absolute top-20 right-0 w-[800px] h-[800px] bg-white/5 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2"></div>
          <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-[#f0a500]/10 rounded-full blur-3xl -translate-x-1/2 translate-y-1/2"></div>
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight mb-6 leading-tight">
            Discover Your Next <br />
            <span className="text-[#f0a500]">Great Read.</span>
          </h1>
          <p className="mt-4 text-xl sm:text-2xl text-blue-100 max-w-3xl mx-auto font-light mb-10">
            A modern approach to library management. Access thousands of academic resources, books, and journals with ease.
          </p>
          
          <div className="max-w-2xl mx-auto bg-white p-2 rounded-2xl flex shadow-2xl focus-within:ring-4 focus-within:ring-[#f0a500]/30 transition-all">
            <div className="flex items-center pl-4 text-gray-400">
              <Search className="w-6 h-6" />
            </div>
            <input 
              type="text" 
              placeholder="Search by title, author, or keyword..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-4 focus:outline-none text-gray-800 text-lg bg-transparent"
            />
            <button className="bg-[#f0a500] hover:bg-[#d4940a] text-white px-8 py-3 rounded-xl font-bold transition-colors shadow-md">
              Search
            </button>
          </div>
          
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto divide-x divide-white/10 border-t border-white/10 pt-10">
            {[
              { label: "Total Books", value: `${stats.books}+` },
              { label: "Active Borrows", value: stats.activeBorrows },
              { label: "Digital Resources", value: "5,000+" },
              { label: "Happy Students", value: "2,000+" },
            ].map((stat) => (
              <div key={stat.label} className="px-4">
                <p className="text-4xl font-bold text-white mb-1">{stat.value}</p>
                <p className="text-sm text-blue-200 uppercase tracking-widest font-semibold">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Featured Catalog */}
      <div className="py-24 bg-[#f8fafc]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl font-extrabold text-[#1e3a5f]">Recently Added</h2>
              <p className="mt-2 text-[#64748b]">Explore the latest additions to our collection.</p>
            </div>
            <Link href="/login" className="hidden sm:flex items-center text-[#f0a500] font-bold hover:text-[#d4940a] transition-colors group">
              View all catalog <ArrowRight className="ml-2 w-5 h-5 transform group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredBooks.map((book) => (
              <div key={book.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all p-6 group">
                <div className="flex justify-between items-start mb-4">
                  <div className="bg-[#1e3a5f]/5 p-3 rounded-xl group-hover:bg-[#1e3a5f] transition-colors">
                    <BookOpen className="w-6 h-6 text-[#1e3a5f] group-hover:text-white transition-colors" />
                  </div>
                  <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold uppercase tracking-wider rounded-lg">Available</span>
                </div>
                <h3 className="text-xl font-bold text-[#1e293b] mb-2 line-clamp-1">{book.title}</h3>
                <p className="text-[#64748b] text-sm mb-4">{book.author}</p>
                <div className="inline-block px-3 py-1 bg-gray-100 text-gray-600 text-xs rounded-lg mb-4 font-medium uppercase tracking-wider">
                  {(book.categories as any)?.name || "Uncategorized"}
                </div>
                <p className="text-[#64748b] text-sm line-clamp-2 mb-6 leading-relaxed">
                  {book.description || "No preview available for this book. Visit the library for more details."}
                </p>
                <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#1e3a5f]">{book.total_copies} Copies</span>
                  <Link href="/login" className="text-sm font-bold text-[#f0a500] hover:text-[#d4940a] uppercase tracking-wide">
                    Reserve
                  </Link>
                </div>
              </div>
            ))}
            {filteredBooks.length === 0 && (
              <div className="col-span-full py-12 text-center text-gray-500">
                No books found matching your search.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Features Overview */}
      <div className="py-24 bg-white border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-extrabold text-[#1e3a5f] mb-16">All-in-One Library Experience</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              { icon: User, title: "Student Portal", desc: "Manage reservations, track borrows, and check your fines seamlessly." },
              { icon: Shield, title: "Staff & Admin", desc: "Powerful tools for librarians to manage catalog, users, and detailed analytics." },
              { icon: Bot, title: "AI Assistant", desc: "Ask our intelligent chatbot for book recommendations and shelf locations." },
            ].map((feat) => (
              <div key={feat.title} className="flex flex-col items-center">
                <div className="bg-[#f0a500]/10 p-5 rounded-2xl mb-6">
                  <feat.icon className="w-10 h-10 text-[#f0a500]" />
                </div>
                <h3 className="text-xl font-bold text-[#1e293b] mb-3">{feat.title}</h3>
                <p className="text-[#64748b] leading-relaxed max-w-xs">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-[#0f1b2b] pt-16 pb-8 text-center text-blue-200 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 flex flex-col items-center">
          <BookMarked className="w-10 h-10 text-[#f0a500] mb-6" />
          <p className="max-w-md mx-auto mb-8 text-sm opacity-80 leading-relaxed">
            LibCore LMS provides a complete digital ecosystem for modern academic libraries. 
          </p>
          <div className="border-t border-white/10 w-full max-w-3xl pt-8">
            <p className="text-sm font-medium opacity-60">
              &copy; {new Date().getFullYear()} Library Management System. Built with Next.js & Supabase.
            </p>
          </div>
        </div>
      </footer>

      {/* Floating Chatbot Widget */}
      <div className="fixed bottom-6 right-6 z-50">
        {isChatOpen ? (
          <div className="bg-white w-80 sm:w-96 h-[500px] rounded-2xl shadow-2xl flex flex-col border border-gray-100 overflow-hidden animate-in slide-in-from-bottom-5 fade-in duration-300">
            {/* Header */}
            <div className="bg-[#1e3a5f] text-white p-4 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="bg-[#f0a500] p-1.5 rounded-lg">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-sm">Library AI</h3>
                  <p className="text-[10px] text-blue-200">Online & ready to help</p>
                </div>
              </div>
              <button onClick={() => setIsChatOpen(false)} className="text-white/70 hover:text-white transition-colors p-1">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            {/* Messages body */}
            <div className="flex-1 bg-gray-50 p-4 overflow-y-auto flex flex-col gap-4">
              <div className="flex gap-2.5 max-w-[85%] self-start">
                <div className="w-8 h-8 rounded-full bg-[#1e3a5f] flex items-center justify-center flex-shrink-0">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div className="bg-white border border-gray-100 p-3 rounded-2xl rounded-tl-sm shadow-sm text-sm text-gray-700">
                  Hi there! 👋 I'm your library assistant. You can ask me about book availability, library policies, or shelf locations. How can I help today?
                </div>
              </div>

              {chatHistory.map((msg, i) => (
                <div key={i} className={`flex gap-2.5 max-w-[85%] ${msg.role === 'user' ? 'self-end flex-row-reverse' : 'self-start'}`}>
                  {msg.role === 'assistant' ? (
                    <div className="w-8 h-8 rounded-full bg-[#1e3a5f] flex items-center justify-center flex-shrink-0">
                      <Bot className="w-4 h-4 text-white" />
                    </div>
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-[#f0a500] flex items-center justify-center flex-shrink-0">
                      <User className="w-4 h-4 text-white" />
                    </div>
                  )}
                  <div className={`p-3 text-sm shadow-sm ${
                    msg.role === 'user' 
                      ? 'bg-[#1e3a5f] text-white rounded-2xl rounded-tr-sm' 
                      : 'bg-white border border-gray-100 rounded-2xl rounded-tl-sm text-gray-700'
                  }`}>
                    {msg.content}
                  </div>
                </div>
              ))}
              
              {isChatLoading && (
                <div className="flex gap-2.5 max-w-[85%] self-start">
                  <div className="w-8 h-8 rounded-full bg-[#1e3a5f] flex items-center justify-center flex-shrink-0">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                  <div className="bg-white border border-gray-100 p-3 rounded-2xl rounded-tl-sm shadow-sm flex items-center gap-1.5">
                    <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{animationDelay: '0.15s'}}></div>
                    <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{animationDelay: '0.3s'}}></div>
                  </div>
                </div>
              )}
            </div>

            {/* Input Form */}
            <form onSubmit={handleChatSubmit} className="p-3 bg-white border-t border-gray-100 flex gap-2">
              <input
                type="text"
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                placeholder="Ask something..."
                className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] transition-all"
                disabled={isChatLoading}
              />
              <button 
                type="submit" 
                disabled={isChatLoading || !chatMessage.trim()}
                className="bg-[#1e3a5f] text-white p-2.5 rounded-xl hover:bg-[#162d4a] transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
              >
                <Send className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </button>
            </form>
          </div>
        ) : (
          <button 
            onClick={() => setIsChatOpen(true)}
            className="bg-[#1e3a5f] text-white p-4 rounded-full shadow-xl hover:shadow-2xl hover:scale-110 transition-all group flex items-center justify-center relative"
          >
            <Bot className="w-7 h-7 group-hover:rotate-12 transition-transform" />
            {/* Notification dot */}
            <span className="absolute top-1 right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#f0a500] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-[#f0a500]"></span>
            </span>
          </button>
        )}
      </div>
    </div>
  )
}
