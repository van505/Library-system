"use client"

import { useState, useRef, useEffect } from "react"
import { createClient } from "@/utils/supabase/client"
import Link from "next/link"
import { Send, Bot, User } from "lucide-react"

interface Message {
  role: "user" | "assistant"
  content: string
}

export default function StudentChatbotPage() {
  const supabase = createClient()
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hi! I am the Library Assistant. You can ask me things like:\n• Where is Science 101?\n• Is Introduction to Programming available?\n• What are my current fines?\n• What books do you have on Mathematics?",
    },
  ])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [sessionId] = useState(() => crypto.randomUUID())
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  async function handleSend() {
    if (!input.trim() || loading) return
    const userMessage = input.trim()
    setInput("")
    setMessages((prev) => [...prev, { role: "user", content: userMessage }])
    setLoading(true)

    try {
      const { data: { user } } = await supabase.auth.getUser()
      const res = await fetch("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMessage,
          sessionId,
          userId: user?.id,
        }),
      })
      const data = await res.json()
      setMessages((prev) => [...prev, { role: "assistant", content: data.response }])
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", content: "Sorry, something went wrong. Please try again." }])
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <aside className="w-64 bg-[#1e3a5f] min-h-screen flex flex-col">
        <div className="px-6 py-6 border-b border-blue-800">
          <div className="flex items-center gap-3">
            <div className="bg-[#f0a500] rounded-full w-10 h-10 flex items-center justify-center">
              <span className="text-white font-bold text-lg">L</span>
            </div>
            <div>
              <p className="text-white font-bold text-sm">Library System</p>
              <p className="text-blue-300 text-xs">Student Portal</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 px-4 py-6 space-y-1">
          {[
            { label: "Dashboard", href: "/student" },
            { label: "Browse Books", href: "/student/books" },
            { label: "My Borrows", href: "/student/borrows" },
            { label: "My Reservations", href: "/student/reservations" },
            { label: "My Fines", href: "/student/fines" },
            { label: "Chatbot", href: "/student/chatbot" },
          ].map((item) => (
            <Link key={item.href} href={item.href}
              className="block px-4 py-2.5 rounded-lg text-blue-100 hover:bg-blue-800 hover:text-white text-sm transition-colors">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="px-4 py-4 border-t border-blue-800">
          <a href="/api/auth/signout"
            className="block w-full text-center px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm transition-colors">
            Sign Out
          </a>
        </div>
      </aside>

      <main className="flex-1 flex flex-col p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#1e3a5f]">Library Chatbot</h1>
          <p className="text-gray-500 text-sm mt-1">Ask me anything about books, locations, or your account</p>
        </div>

        <div className="flex-1 bg-white rounded-xl border border-gray-200 flex flex-col" style={{ height: "60vh" }}>
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((msg, i) => (
              <div key={i} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                {msg.role === "assistant" && (
                  <div className="w-8 h-8 rounded-full bg-[#1e3a5f] flex items-center justify-center flex-shrink-0">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                )}
                <div className={`max-w-md px-4 py-3 rounded-2xl text-sm whitespace-pre-line ${
                  msg.role === "user"
                    ? "bg-[#1e3a5f] text-white rounded-tr-none"
                    : "bg-gray-100 text-gray-800 rounded-tl-none"
                }`}>
                  {msg.content}
                </div>
                {msg.role === "user" && (
                  <div className="w-8 h-8 rounded-full bg-[#f0a500] flex items-center justify-center flex-shrink-0">
                    <User className="w-4 h-4 text-white" />
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex gap-3 justify-start">
                <div className="w-8 h-8 rounded-full bg-[#1e3a5f] flex items-center justify-center">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div className="bg-gray-100 px-4 py-3 rounded-2xl rounded-tl-none">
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

          <div className="border-t border-gray-200 p-4">
            <div className="flex gap-3">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                placeholder="Ask about a book location, availability..."
                className="flex-1 px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] text-sm"
              />
              <button onClick={handleSend} disabled={loading || !input.trim()}
                className="bg-[#1e3a5f] text-white px-4 py-2.5 rounded-lg hover:bg-[#162d4a] transition-colors disabled:opacity-50">
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
