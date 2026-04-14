import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import type { RaffleState } from './api/raffle'

export const Route = createFileRoute('/result')({
  validateSearch: (search: Record<string, unknown>) => ({
    name: String(search.name ?? ''),
  }),
  component: ResultPage,
})

function ResultPage() {
  const { name } = Route.useSearch()
  const [state, setState] = useState<RaffleState | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function poll() {
      while (!cancelled) {
        try {
          const res = await fetch('/api/raffle')
          const data: RaffleState = await res.json()
          if (!cancelled) setState(data)
          if (data.raffleComplete) break
        } catch {
          // ignore transient errors
        }
        await new Promise((r) => setTimeout(r, 2000))
      }
      if (!cancelled) setLoading(false)
    }

    poll()

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (state?.raffleComplete) setLoading(false)
  }, [state])

  const isRegistered = state?.participants.some(
    (p) => p.toLowerCase() === name.toLowerCase(),
  )
  const isWinner =
    state?.winner?.toLowerCase() === name.toLowerCase()
  const raffleComplete = state?.raffleComplete ?? false
  const count = state?.participants.length ?? 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 flex items-center justify-center p-4">
      <div className="w-full max-w-md text-center">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-extrabold text-white">
            Chill&amp;Chat Speaking Club
          </h1>
        </div>

        {!raffleComplete ? (
          /* Waiting state */
          <div className="bg-white rounded-2xl shadow-2xl p-8">
            <div className="text-5xl mb-4 animate-pulse">⏳</div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">
              You&apos;re registered, {name}!
            </h2>
            <p className="text-gray-500 text-sm mb-4">
              Waiting for all participants to join…
            </p>
            <div className="bg-violet-50 rounded-xl px-4 py-3 text-violet-700 font-semibold text-lg">
              {count} / 20 registered
            </div>
            <p className="text-gray-400 text-xs mt-4">
              This page will update automatically.
            </p>
          </div>
        ) : !isRegistered ? (
          /* Name not found */
          <div className="bg-white rounded-2xl shadow-2xl p-8">
            <div className="text-5xl mb-4">🤔</div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">
              Name not found
            </h2>
            <p className="text-gray-500 text-sm mb-6">
              &quot;{name}&quot; was not found in the raffle.
            </p>
            <Link
              to="/"
              className="inline-block py-3 px-6 bg-violet-600 hover:bg-violet-700 text-white font-semibold rounded-xl transition"
            >
              Go back
            </Link>
          </div>
        ) : isWinner ? (
          /* Winner */
          <div className="bg-white rounded-2xl shadow-2xl p-8">
            <div className="text-6xl mb-4">🏆</div>
            <h2 className="text-2xl font-extrabold text-gray-800 mb-1">
              {name}
            </h2>
            <p className="text-2xl font-bold text-emerald-600 mb-4">
              Congrats, you won a free session!
            </p>
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 text-emerald-700 text-sm">
              🎉 Show this screen to claim your prize!
            </div>
          </div>
        ) : (
          /* Loser */
          <div className="bg-white rounded-2xl shadow-2xl p-8">
            <div className="text-6xl mb-4">😔</div>
            <h2 className="text-2xl font-extrabold text-gray-800 mb-1">
              {name}
            </h2>
            <p className="text-xl font-semibold text-gray-600 mb-4">
              Sorry, you didn&apos;t win a free session. Try next time!
            </p>
            <div className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-500 text-sm">
              The winner was <strong>{state?.winner}</strong>. Better luck next
              time!
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
