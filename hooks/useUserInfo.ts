"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"

export type UserInfo = {
  _id?: string
  name?: string | null
  email?: string | null
  image?: string | null
  username?: string
}

type InfoStatus = "loading" | "loaded" | "unauthenticated"

export default function useUserInfo() {
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null)
  const [status, setStatus] = useState<InfoStatus>("loading")
  const { data: session, status: sessionStatus } = useSession()

  const userId = session?.user?.id

  function getUserInfo() {
    if (sessionStatus === "unauthenticated") {
      setStatus("unauthenticated")
      return
    }
    if (sessionStatus !== "authenticated" || !userId) return

    fetch("/api/users")
  .then((res) => {
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return res.json()
  })
  .then((json) => {
    setUserInfo(json.user)
    setStatus("loaded")
  })
  .catch((err) => console.error("getUserInfo failed:", err))
  }

  useEffect(() => {
    getUserInfo()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionStatus, userId])

  return { userInfo, status, getUserInfo }
}