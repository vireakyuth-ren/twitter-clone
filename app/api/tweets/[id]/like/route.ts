import { NextResponse } from "next/server"
import { isValidObjectId } from "mongoose"
import { auth } from "@/auth"
import dbConnect from "@/lib/mongoose"
import Tweet from "@/models/Tweet"

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params
  if (!isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid tweet id" }, { status: 400 })
  }

  await dbConnect()
  const userId = session.user.id

  const existing = await Tweet.findById(id).select("likes").lean<{ likes?: unknown[] }>()
  if (!existing) {
    return NextResponse.json({ error: "Tweet not found" }, { status: 404 })
  }

  const alreadyLiked = (existing.likes ?? []).some((l) => String(l) === userId)

  const updated = await Tweet.findByIdAndUpdate(
    id,
    alreadyLiked ? { $pull: { likes: userId } } : { $addToSet: { likes: userId } },
    { new: true }
  )
    .select("likes")
    .lean<{ likes?: unknown[] }>()

  return NextResponse.json({ likes: (updated?.likes ?? []).map(String) })
}