"use client"

import { useEffect, useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import Layout from "@/components/Layout"
import UsernameForm from "@/components/UsernameForm"
import TweetCard, { Avatar, type TweetType } from "@/components/TweetCard"
import useUserInfo from "@/hooks/useUserInfo"

export default function Home() {
  const { userInfo, status: userInfoStatus } = useUserInfo()
  const router = useRouter()

  const [tweets, setTweets] = useState<TweetType[]>([])
  const [text, setText] = useState("")
  const [posting, setPosting] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (userInfoStatus === "unauthenticated") {
      router.replace("/login")
    }
  }, [userInfoStatus, router])

  useEffect(() => {
    if (userInfoStatus !== "loaded" || !userInfo?.username) return

    fetch("/api/tweets")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then((json) => setTweets(json.tweets))
      .catch((err) => console.error("load tweets failed:", err))
  }, [userInfoStatus, userInfo?.username])

  function handleLikesChange(tweetId: string, likes: string[]) {
    setTweets((prev) => prev.map((t) => (t._id === tweetId ? { ...t, likes } : t)))
  }

  async function handlePost(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!text.trim() || posting) return

    setPosting(true)
    setError("")

    try {
      const res = await fetch("/api/tweets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        setError(data.error ?? "Something went wrong")
        return
      }

      const json = await res.json()
      setTweets((prev) => [json.tweet, ...prev])
      setText("")
    } finally {
      setPosting(false)
    }
  }

  if (userInfoStatus !== "loaded") {
    return <div>Loading...</div>
  }

  if (!userInfo?.username) {
    return <UsernameForm />
  }

  return (
    <Layout>
      <h1 className="sticky top-0 border-b border-twitterBorder bg-black/80 p-4 text-xl font-bold text-white backdrop-blur">
        Home
      </h1>

      <form onSubmit={handlePost} className="border-b border-twitterBorder px-4 py-3">
        <div className="flex gap-3">
          <Avatar
            image={userInfo.image}
            label={userInfo.name ?? userInfo.username ?? "?"}
          />
          <div className="grow">
            <textarea
              className="w-full resize-none border-none bg-transparent pt-2 text-xl text-white placeholder-gray-500 focus:outline-none focus:ring-0"
              rows={2}
              maxLength={280}
              placeholder="What's happening?"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </div>
        </div>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <div className="flex items-center justify-end gap-3">
          <span className="text-sm text-gray-500">{text.length}/280</span>
          <button
            type="submit"
            disabled={!text.trim() || posting}
            className="rounded-full bg-twitterBlue px-5 py-2 font-bold text-white disabled:opacity-50"
          >
            Post
          </button>
        </div>
      </form>

      {tweets.length === 0 && (
        <p className="p-6 text-center text-gray-500">No tweets yet. Be the first!</p>
      )}

      {tweets.map((tweet) => (
        <TweetCard
          key={tweet._id}
          tweet={tweet}
          currentUserId={userInfo._id}
          onLikesChange={handleLikesChange}
        />
      ))}
    </Layout>
  )
}