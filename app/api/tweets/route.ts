import { NextResponse } from "next/server"
import { auth } from "@/auth"
import dbConnect from "@/lib/mongoose"
import Tweet from "@/models/Tweet"
import "@/models/User"

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  await dbConnect()
  const tweets = await Tweet.find()
    .sort({ createdAt: -1 })
    .limit(50)
    .populate("author", "username name image")
    .lean()

  return NextResponse.json({ tweets })
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await req.json().catch(() => ({}))
  const text = typeof body.text === "string" ? body.text.trim() : ""
  if (text.length < 1 || text.length > 280) {
    return NextResponse.json(
      { error: "Tweet must be 1-280 characters" },
      { status: 400 }
    )
  }

  await dbConnect()
  const created = await Tweet.create({ author: session.user.id, text })
  const tweet = await created.populate("author", "username name image")

  return NextResponse.json({ tweet }, { status: 201 })
}