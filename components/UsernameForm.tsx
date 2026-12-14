"use client"

import useUserInfo from "@/hooks/useUserInfo"
import { useEffect, useState, type FormEvent } from "react"

export default function UsernameForm() {
  const { userInfo, status } = useUserInfo()
  const [username, setUsername] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    if (status !== "loaded" || username !== "") return
    const base = userInfo?.email?.split("@")[0] ?? ""
    setUsername(base.replace(/[^a-zA-Z0-9]/g, ""))
  }, [status, userInfo]) // eslint-disable-line react-hooks/exhaustive-deps

  async function handleFormSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError("")

    const res = await fetch("/api/users", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username }),
    })

    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      setError(data.error ?? "Something went wrong")
      return
    }
    window.location.href = "/"
  }

  return (
    <div className="flex h-screen items-center justify-center">
      <form className="text-center" onSubmit={handleFormSubmit}>
        <h1 className="text-xl mb-2">Pick a username</h1>
        <input
          type="text"
          placeholder="username"
          className="block mb-1 bg-twitterBorder px-3 py-2 rounded-full"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        {error && <p className="text-red-500 text-sm mb-1">{error}</p>}
        <button className="block bg-twitterBlue text-white w-full rounded-full py-2" type="submit">
          Continue
        </button>
      </form>
    </div>
  )
}