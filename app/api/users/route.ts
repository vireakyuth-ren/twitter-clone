import { NextResponse } from "next/server"
import { auth } from "@/auth"
import dbConnect from "@/lib/mongoose"
import User from "@/models/User"

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  await dbConnect()
  const user = await User.findById(session.user.id).lean()
  return NextResponse.json({ user })
}

export async function PUT(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { username } = await req.json()
  if (typeof username !== "string" || !/^[a-zA-Z0-9]{3,20}$/.test(username)) {
    return NextResponse.json(
      { error: "Username must be 3-20 letters or numbers" },
      { status: 400 }
    )
  }

  await dbConnect()
  const taken = await User.findOne({ username, _id: { $ne: session.user.id } })
  if (taken) {
    return NextResponse.json({ error: "Username already taken" }, { status: 409 })
  }

  const user = await User.findByIdAndUpdate(
    session.user.id,
    { username },
    { new: true }
  ).lean()
  return NextResponse.json({ user })
}