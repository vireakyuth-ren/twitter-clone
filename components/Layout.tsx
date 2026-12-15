"use client"

import Link from "next/link"
import { signOut } from "next-auth/react"
import { Home, Search, Bell, Mail, User } from "lucide-react"
import useUserInfo from "@/hooks/useUserInfo"

export default function Layout({ children }: { children: React.ReactNode }) {
  const { userInfo } = useUserInfo()

  const navItems = [
    { label: "Home", href: "/", icon: Home },
    { label: "Explore", href: "#", icon: Search },
    { label: "Notifications", href: "#", icon: Bell },
    { label: "Messages", href: "#", icon: Mail },
    {
      label: "Profile",
      href: userInfo?.username ? `/${userInfo.username}` : "#",
      icon: User,
    },
  ]

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-7xl justify-center">
      {/* Left sidebar */}
      <header className="sticky top-0 flex h-screen w-20 shrink-0 flex-col justify-between self-start px-2 py-3 xl:w-72">
        <nav className="flex flex-col items-center gap-1 xl:items-start">
          {navItems.map(({ label, href, icon: Icon }) => (
            <Link
              key={label}
              href={href}
              className="flex items-center gap-5 rounded-full p-3 text-xl text-white hover:bg-white/10"
            >
              <Icon size={28} />
              <span className="hidden xl:inline">{label}</span>
            </Link>
          ))}
          <Link
            href="/"
            className="mt-4 hidden w-full rounded-full bg-twitterBlue py-3 text-center text-lg font-bold text-white xl:block"
          >
            Post
          </Link>
        </nav>

        <button
          onClick={() => signOut({ redirectTo: "/login" })}
          className="rounded-full p-3 text-left text-white hover:bg-white/10"
        >
          <span className="hidden xl:inline">Sign out</span>
          <span className="xl:hidden">⎋</span>
        </button>
      </header>

      {/* Center feed */}
      <main className="min-h-screen w-full max-w-[600px] border-x border-twitterBorder">
        {children}
      </main>

      {/* Right sidebar */}
      <aside className="sticky top-0 hidden w-80 shrink-0 self-start px-6 py-3 lg:block">
        <input
          type="text"
          placeholder="Search"
          className="w-full rounded-full bg-white/10 px-5 py-3 text-white placeholder-gray-500 focus:outline-none"
        />
        <div className="mt-4 rounded-2xl bg-white/5 p-4">
          <h2 className="mb-2 text-xl font-bold text-white">Who to follow</h2>
          <p className="text-gray-500">Suggestions will show up here.</p>
        </div>
      </aside>
    </div>
  )
}