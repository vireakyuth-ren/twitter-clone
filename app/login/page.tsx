"use client"

import { getProviders, signIn, useSession } from "next-auth/react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"

type Providers = Awaited<ReturnType<typeof getProviders>>

export default function LoginPage() {
  const [providers, setProviders] = useState<Providers>(null)
  const { status } = useSession()
  const router = useRouter()

  useEffect(() => {
    getProviders().then(setProviders)
  }, [])

  useEffect(() => {
    if (status === "authenticated") {
      router.replace("/")
    }
  }, [status, router])

  if (status === "loading" || status === "authenticated") {
    return <div>Loading...</div>
  }

  return (
    <div className="flex items-center justify-center h-screen">
      {Object.values(providers ?? {}).map((provider) => (
        <div key={provider.id}>
          <button
            className="bg-twitterWhite pl-3 pr-5 py-2 text-black rounded-full flex items-center"
            onClick={() => signIn(provider.id, { callbackUrl: "/" })}
          >
            <img src={`/${provider.id}.png`} alt="" className="h-8 pr-2" />
            Sign in with {provider.name}
          </button>
        </div>
      ))}
    </div>
  )
}