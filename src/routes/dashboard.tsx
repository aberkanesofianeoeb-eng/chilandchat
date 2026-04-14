import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import type { RaffleState } from './api/raffle'

export const Route = createFileRoute('/dashboard')({
  component: DashboardPage,
})

const MAX = 20

function DashboardPage() {
  const [state, setState] = useState<RaffleState | null>(null)
  const [loading, setLoading] = useState(true)
  const [resetting, setResetting] = useState(false)
  const [origin, setOrigin] = useState('')

  useEffect(() => {
    setOrigin(window.location.origin)
  }, [])

  async function fetchState() {
    try {
      const res = await fetch('/api/raffle')
      const data: RaffleState = await res.json()
      setState(data)
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchState()
    const interval = setInterval(fetchState, 3000)
    return () => clearInterval(interval)
  }, [])

  async function handleReset() {
    if (
      !confirm(
        'Are you sure you want to reset the raffle? All data will be cleared.',
      )
    )
      return
    setResetting(true)
    await fetch('/api/raffle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'reset' }),
    })
    await fetchState()
    setResetting(false)
  }

  const registrationUrl = origin ? `${origin}/` : '/'
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(registrationUrl)}&bgcolor=ffffff&color=4c1d95&margin=10`

  const count = state?.participants.length ?? 0
  const raffleComplete = state?.raffleComplete ?? false
  const pct = Math.round((count / MAX) * 100)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-violet-700 to-indigo-700 text-white px-6 py-5 shadow-lg">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">
              Chill&amp;Chat Speaking Club
            </h1>
            <p className="text-violet-200 text-sm mt-0.5">
              Raffle Admin Dashboard
            </p>
          </div>
          <button
            onClick={handleReset}
            disabled={resetting}
            className="bg-white/10 hover:bg-white/20 border border-white/20 text-white text-sm font-medium px-4 py-2 rounded-lg transition disabled:opacity-50"
          >
            {resetting ? 'Resetting…' : '🔄 Reset Raffle'}
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        {loading ? (
          <div className="text-center text-gray-400 py-20 text-lg">
            Loading…
          </div>
        ) : (
          <>
            {/* Status Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-xl shadow-sm p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-violet-100 flex items-center justify-center text-2xl">
                  👥
                </div>
                <div>
                  <p className="text-sm text-gray-500">Registered</p>
                  <p className="text-3xl font-extrabold text-gray-900">
                    {count}
                    <span className="text-lg text-gray-400 font-normal">
                      /{MAX}
                    </span>
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm p-5 flex items-center gap-4">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl ${raffleComplete ? 'bg-emerald-100' : 'bg-amber-100'}`}
                >
                  {raffleComplete ? '✅' : '⏳'}
                </div>
                <div>
                  <p className="text-sm text-gray-500">Status</p>
                  <p
                    className={`text-lg font-bold ${raffleComplete ? 'text-emerald-600' : 'text-amber-600'}`}
                  >
                    {raffleComplete ? 'Raffle Complete' : 'Waiting for participants'}
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm p-5 flex items-center gap-4">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl ${state?.winner ? 'bg-yellow-100' : 'bg-gray-100'}`}
                >
                  🏆
                </div>
                <div>
                  <p className="text-sm text-gray-500">Winner</p>
                  <p className="text-lg font-bold text-gray-800 truncate max-w-[140px]">
                    {state?.winner ?? '—'}
                  </p>
                </div>
              </div>
            </div>

            {/* Progress bar */}
            <div className="bg-white rounded-xl shadow-sm p-5">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700">
                  Registration Progress
                </span>
                <span className="text-sm font-semibold text-violet-700">
                  {count}/{MAX} ({pct}%)
                </span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                <div
                  className="h-3 rounded-full transition-all duration-500"
                  style={{
                    width: `${pct}%`,
                    background:
                      'linear-gradient(90deg, #7c3aed 0%, #4f46e5 100%)',
                  }}
                />
              </div>
            </div>

            {/* QR Code + Participant List */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* QR Code */}
              <div className="bg-white rounded-xl shadow-sm p-6 flex flex-col items-center justify-center gap-3">
                <p className="text-sm font-semibold text-gray-700 text-center">
                  Scan to Register
                </p>
                {origin ? (
                  <img
                    src={qrUrl}
                    alt="Registration QR Code"
                    width={180}
                    height={180}
                    className="rounded-lg border border-gray-100"
                  />
                ) : (
                  <div className="w-[180px] h-[180px] bg-gray-100 rounded-lg" />
                )}
                <a
                  href={registrationUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-violet-600 hover:underline text-center break-all"
                >
                  {registrationUrl}
                </a>
              </div>

              {/* Participant List */}
              <div className="lg:col-span-2 bg-white rounded-xl shadow-sm p-6">
                <h2 className="text-base font-bold text-gray-800 mb-4">
                  Participants
                </h2>
                {count === 0 ? (
                  <p className="text-gray-400 text-sm">
                    No participants yet. Share the QR code!
                  </p>
                ) : (
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {state!.participants.map((p, i) => {
                      const isWinner =
                        state!.winner?.toLowerCase() === p.toLowerCase()
                      return (
                        <li
                          key={i}
                          className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition ${
                            isWinner
                              ? 'bg-yellow-50 border-2 border-yellow-400 text-yellow-800'
                              : 'bg-gray-50 border border-gray-200 text-gray-700'
                          }`}
                        >
                          <span className="w-6 h-6 rounded-full bg-violet-100 text-violet-700 text-xs font-bold flex items-center justify-center shrink-0">
                            {i + 1}
                          </span>
                          <span className="truncate flex-1">{p}</span>
                          {isWinner && (
                            <span className="shrink-0 text-base">🏆</span>
                          )}
                        </li>
                      )
                    })}
                  </ul>
                )}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  )
}
