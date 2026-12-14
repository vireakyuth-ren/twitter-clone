"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import UsernameForm from "@/components/UsernameForm"
import useUserInfo from "@/hooks/useUserInfo"

export default function Home() {
  
  const { userInfo, status:userInfoStatus } = useUserInfo()
  const router = useRouter()
  useEffect(() => {
    if (userInfoStatus === "unauthenticated") {
      router.replace("/login")
    }
  }, [userInfoStatus, router])

  if (userInfoStatus !== "loaded") {
    return <div>Loading...</div>
  }

  if (!userInfo?.username) {
    return <UsernameForm />
  }

  return <div className="max-w-lg mx-auto border-l border-r border-twitterBorder min-h-screen">
    <h1 className="text-lg font bold">Home</h1>
    <form action=""></form>
  </div>
}