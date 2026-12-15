"use client"

import Link from "next/link"
import { useState } from "react"
import { Heart } from "lucide-react"

export type TweetAuthor = {
  username?: string
  name?: string | null
  image?: string | null
}

export type TweetType = {
  _id: string
  text: string
  createdAt: string
  likes?: string[]
  author: TweetAuthor | null
}

export function timeAgo(date: string) {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000)
  if (seconds < 60) return "now"
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h`
  return new Date(date).toLocaleDateString()
}

export function Avatar({
  image,
  label,
  size = "h-12 w-12",
}: {
  image?: string | null
  label: string
  size?: string
}) {
  return (
    <div
      className={`flex ${size} shrink-0 items-center justify-center overflow-hidden rounded-full bg-purple-700 text-white`}
    >
      {image ? (
        <img
          src={image}
          alt="Profile"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
      ) : (
        <span className="text-xl">{label.charAt(0).toUpperCase()}</span>
      )}
    </div>
  )
}

export default function TweetCard({
  tweet,
  currentUserId,
  onLikesChange,
}: {
  tweet: TweetType
  currentUserId?: string
  onLikesChange: (tweetId: string, likes: string[]) => void
}) {
  const [busy, setBusy] = useState(false)

  const likes = tweet.likes ?? []
  const liked = !!currentUserId && likes.includes(currentUserId)
  const displayName = tweet.author?.name ?? tweet.author?.username ?? "Unknown"

  async function toggleLike() {
    if (busy) return
    setBusy(true)
    try {
      const res = await fetch(`/api/tweets/${tweet._id}/like`, { method: "POST" })
      if (!res.ok) return
      const json = await res.json()
      onLikesChange(tweet._id, json.likes)
    } finally {
      setBusy(false)
    }
  }

  return (
    <article className="flex gap-3 border-b border-twitterBorder px-4 py-3">
      <Avatar image={tweet.author?.image} label={displayName} />
      <div className="min-w-0 grow">
        <div className="flex gap-2 text-sm">
          {tweet.author?.username ? (
            <Link
              href={`/${tweet.author.username}`}
              className="font-bold text-white hover:underline"
            >
              {displayName}
            </Link>
          ) : (
            <span className="font-bold text-white">{displayName}</span>
          )}
          <span className="text-gray-500">
            @{tweet.author?.username ?? "unknown"} · {timeAgo(tweet.createdAt)}
          </span>
        </div>

        <p className="whitespace-pre-wrap break-words text-white">{tweet.text}</p>

        <button
          onClick={toggleLike}
          disabled={busy}
          className={`mt-2 flex items-center gap-2 text-sm ${
            liked ? "text-pink-500" : "text-gray-500 hover:text-pink-500"
          }`}
        >
          <Heart size={18} fill={liked ? "currentColor" : "none"} />
          <span>{likes.length}</span>
        </button>
      </div>
    </article>
  )
}