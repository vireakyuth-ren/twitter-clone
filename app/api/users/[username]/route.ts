import { NextResponse } from "next/server"
import { auth } from "@/auth"
import dbConnect from "@/lib/mongoose"
import User from "@/models/User"
import Tweet from "@/models/Tweet"

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ username: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { username } = await params

  await dbConnect()
  const user = await User.findOne({ username })
    .select("username name image createdAt")
    .lean()

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 })
  }

  const tweets = await Tweet.find({ author: user._id })
    .sort({ createdAt: -1 })
    .limit(50)
    .populate("author", "username name image")
    .lean()

  return NextResponse.json({ user, tweets })
}