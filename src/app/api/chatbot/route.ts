import { createClient } from "@/utils/supabase/server"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  const { message, sessionId, userId } = await request.json()
  const supabase = await createClient()

  const { data: books } = await supabase
    .from("books")
    .select(`
      id, title, author, subject, description,
      categories(name),
      book_copies(id, status, copy_number, shelves(shelf_code, section_name, row_label, column_label, position_detail, floor))
    `)
    .eq("is_active", true)

  const { data: keywords } = await supabase
    .from("shelf_keywords")
    .select("keyword, shelf_id, shelves(shelf_code)")

  let userFines = null
  let userBorrows = null
  let userReservations = null

  if (userId) {
    const { data: fines } = await supabase
      .from("fines")
      .select("amount, amount_paid, status, borrow_records(due_date)")
      .eq("user_id", userId)
      .eq("status", "unpaid")
    userFines = fines

    const { data: borrows } = await supabase
      .from("borrow_records")
      .select("due_date, status, book_copies(books(title))")
      .eq("user_id", userId)
      .eq("status", "active")
    userBorrows = borrows

    const { data: reservations } = await supabase
      .from("reservations")
      .select("queue_position, status, books(title)")
      .eq("user_id", userId)
      .eq("status", "pending")
    userReservations = reservations
  }

  const libraryContext = `
You are a helpful library assistant for a college library system.
You help students find books, check availability, and answer questions about their account.

LIBRARY DATA:
${JSON.stringify(books, null, 2)}

SHELF KEYWORDS:
${JSON.stringify(keywords, null, 2)}

${userId ? `
STUDENT ACCOUNT DATA:
Active Borrows: ${JSON.stringify(userBorrows)}
Unpaid Fines: ${JSON.stringify(userFines)}
Pending Reservations: ${JSON.stringify(userReservations)}
` : ""}

INSTRUCTIONS:
- When a student asks where a book is, look at book_copies and find the shelf details
- Tell them the shelf_code, section_name, row_label, column_label, and position_detail
- Example response: "Science 101 is located at Shelf 1A, Science Section, Top Row, Left Column, near the entrance."
- If all copies are on loan, say so and mention their queue position if they have a reservation
- If asked about fines, report the total unpaid amount
- If asked about borrows, list the books and their due dates
- Be friendly, concise, and helpful
- If you cannot find the book, say so politely
`

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY!,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      system: libraryContext,
      messages: [{ role: "user", content: message }],
    }),
  })

  const data = await response.json()
  
  if (!response.ok) {
    console.error("Anthropic API Error:", JSON.stringify(data, null, 2))
  }

  const aiResponse = data.content?.[0]?.text || "Sorry, I could not process your request."

  if (userId) {
    await supabase.from("chatbot_logs").insert({
      user_id: userId,
      session_id: sessionId,
      query: message,
      ai_response: aiResponse,
      intent: "book_query",
    })
  }

  return NextResponse.json({ response: aiResponse })
}
