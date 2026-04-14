import { createFileRoute } from '@tanstack/react-router'
import { getStore } from '@netlify/blobs'

const MAX_PARTICIPANTS = 20

export interface RaffleState {
  participants: string[]
  winner: string | null
  raffleComplete: boolean
}

function defaultState(): RaffleState {
  return { participants: [], winner: null, raffleComplete: false }
}

async function getState(): Promise<RaffleState> {
  const store = getStore({ name: 'raffle', consistency: 'strong' })
  const state = await store.get('state', { type: 'json' })
  return (state as RaffleState) ?? defaultState()
}

export const Route = createFileRoute('/api/raffle')({
  server: {
    handlers: {
      GET: async () => {
        const state = await getState()
        return Response.json(state)
      },

      POST: async ({ request }) => {
        const body = await request.json()
        const store = getStore({ name: 'raffle', consistency: 'strong' })

        if (body.action === 'reset') {
          await store.setJSON('state', defaultState())
          return Response.json({ success: true })
        }

        if (body.action === 'register') {
          const name: string = (body.name ?? '').trim()

          if (!name) {
            return Response.json(
              { error: 'Name is required' },
              { status: 400 },
            )
          }

          const state = await getState()

          if (state.raffleComplete) {
            return Response.json(
              { error: 'The raffle is already complete.' },
              { status: 400 },
            )
          }

          if (state.participants.length >= MAX_PARTICIPANTS) {
            return Response.json(
              { error: 'Registration is full (20/20).' },
              { status: 400 },
            )
          }

          const isDuplicate = state.participants.some(
            (p) => p.toLowerCase() === name.toLowerCase(),
          )
          if (isDuplicate) {
            return Response.json(
              { error: 'This name is already registered.' },
              { status: 400 },
            )
          }

          state.participants.push(name)

          if (state.participants.length === MAX_PARTICIPANTS) {
            const idx = Math.floor(Math.random() * MAX_PARTICIPANTS)
            state.winner = state.participants[idx]
            state.raffleComplete = true
          }

          await store.setJSON('state', state)
          return Response.json({ success: true, state })
        }

        return Response.json({ error: 'Invalid action' }, { status: 400 })
      },
    },
  },
})
