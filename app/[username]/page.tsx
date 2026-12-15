"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import Layout from "@/components/Layout"
import TweetCard, { Avatar, type TweetType } from "@/components/TweetCard"
import useUserInfo from "@/hooks/useUserInfo"

type ProfileUser = {
  _id: string
  username: string
  name?: string | null
  image?: string | null
  createdAt?: string
}

export default function ProfilePage() {
  const params = useParams<{ username: string }>()
  const username = decodeURIComponent(String(params.username))
  const router = useRouter()
  const { userInfo, status } = useUserInfo()

  const [profile, setProfile] = useState<ProfileUser | null>(null)
  const [tweets, setTweets] = useState<TweetType[]>([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login")
    }
  }, [status, router])

  useEffect(() => {
    if (status !== "loaded") return

    setLoading(true)
    setNotFound(false)

    fetch(`/api/users/${encodeURIComponent(username)}`)
      .then(async (res) => {
        if (res.status === 404) {
          setNotFound(true)
          return
        }
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const json = await res.json()
        setProfile(json.user)
        setTweets(json.tweets)
      })
      .catch((err) => console.error("load profile failed:", err))
      .finally(() => setLoading(false))
  }, [status, username])

  function handleLikesChange(tweetId: string, likes: string[]) {
    setTweets((prev) => prev.map((t) => (t._id === tweetId ? { ...t, likes } : t)))
  }

  if (status !== "loaded") {
    return <div>Loading...</div>
  }

  return (
    <Layout>
      <div className="sticky top-0 flex items-center gap-6 border-b border-twitterBorder bg-black/80 p-4 backdrop-blur">
        <Link href="/" className="text-xl text-white hover:text-gray-400">
          ←
        </Link>
        <div>
          <h1 className="text-xl font-bold text-white">
            {profile?.name ?? profile?.username ?? username}
          </h1>
          <p className="text-sm text-gray-500">{tweets.length} tweets</p>
        </div>
      </div>

      {loading && <p className="p-6 text-center text-gray-500">Loading...</p>}

      {!loading && notFound && (
        <p className="p-6 text-center text-gray-500">
          This account doesn’t exist.
        </p>
      )}

      {!loading && profile && (
        <>
          <div className="border-b border-twitterBorder px-4 py-6">
            <Avatar
              image={profile.image}
              label={profile.name ?? profile.username}
              size="h-24 w-24"
            />
            <h2 className="mt-3 text-xl font-bold text-white">
              {profile.name ?? profile.username}
            </h2>
            <p className="text-gray-500">@{profile.username}</p>
            {profile.createdAt && (
              <p className="mt-2 text-sm text-gray-500">
                Joined{" "}
                {new Date(profile.createdAt).toLocaleDateString(undefined, {
                  month: "long",
                  year: "numeric",
                })}
              </p>
            )}
          </div>

          {tweets.length === 0 && (
            <p className="p-6 text-center text-gray-500">No tweets yet.</p>
          )}

          {tweets.map((tweet) => (
            <TweetCard
              key={tweet._id}
              tweet={tweet}
              currentUserId={userInfo?._id}
              onLikesChange={handleLikesChange}
            />
          ))}
        </>
      )}
    </Layout>
  )
}