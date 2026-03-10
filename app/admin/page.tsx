'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { CalendarEvent, Participant } from '@/types'

const ADMIN_PASSWORD = 'romulo2025'
const MONTHS = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez']

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState(false)
  const [password, setPassword] = useState('')
  const [tab, setTab] = useState<'pending' | 'confirmed' | 'all'>('pending')
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => { if (authenticated) fetchEvents() }, [authenticated])

  async function fetchEvents() {
    setLoading(true)
    const { data } = await supabase
      .from('events')
      .select('*, participants(*)')
      .order('date', { ascending: true })
      .order('time', { ascending: true })
    if (data) setEvents(data)
    setLoading(false)
  }

  async function updateStatus(id: string, status: string) {
    await supabase.from('events').update({ status }).eq('id', id)
    await fetchEvents()
  }

  async function deleteEvent(id: string) {
    if (!confirm('Deletar este evento?')) return
    await supabase.from('events').delete().eq('id', id)
    await fetchEvents()
  }

  function formatDate(dateStr: string) {
    const d = new Date(dateStr + 'T00:00:00')
    return `${d.getDate()} ${MONTHS[d.getMonth()]}`
  }

  const pending = events.filter(e => e.status === 'pending')
  const confirmed = events.filter(e => e.status === 'confirmed')
  const filtered = tab === 'pending' ? pending : tab === 'confirmed' ? confirmed : events

  const statusStyle: Record<string, string> = {
    confirmed: 'bg-green-500/20 text-green-400 border-green-500/30',
    pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    rejected: 'bg-red-500/20 text-red-400 border-red-500/30',
    cancelled: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
  }

  const statusLabel: Record<string, string> = {
    confirmed: '✅ Confirmado',
    pending: '⏳ Pendente',
    rejected: '❌ Rejeitado',
    cancelled: '🚫 Cancelado',
  }

  // LOGIN
  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center px-4">
        <div className="bg-[#111] border border-gray-800 rounded-2xl p-8 w-full max-w-sm">
          <div className="text-center mb-6">
            <div className="text-5xl mb-3">👑</div>
            <h1 className="text-2xl font-bold text-white">Painel do Rômulo</h1>
            <p className="text-gray-500 text-sm mt-1">Área administrativa</p>
          </div>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && (password === ADMIN_PASSWORD ? setAuthenticated(true) : alert('Senha incorreta!'))}
            className="w-full bg-[#0a0a0a] border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500 mb-4 transition-colors"
            placeholder="Senha"
            autoFocus
          />
          <button
            onClick={() => password === ADMIN_PASSWORD ? setAuthenticated(true) : alert('Senha incorreta!')}
            className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 rounded-xl transition-colors"
          >
            Entrar
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">

      {/* HEADER */}
      <header className="border-b border-gray-800 px-6 py-4 flex items-center justify-between sticky top-0 bg-[#0a0a0a] z-10">
        <div className="flex items-center gap-3">
          <span className="text-2xl">👑</span>
          <div>
            <h1 className="font-bold text-white">Painel do Rômulo</h1>
            <p className="text-gray-500 text-xs">Gerenciamento de eventos CS2</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {loading && <span className="text-gray-600 text-sm">⏳</span>}
          <a href="/" className="text-gray-500 hover:text-white text-sm border border-gray-700 px-3 py-1.5 rounded-lg transition-colors">
            🗓️ Ver calendário
          </a>
          <button onClick={fetchEvents} className="text-gray-500 hover:text-white text-sm border border-gray-700 px-3 py-1.5 rounded-lg transition-colors">
            🔄
          </button>
          <button onClick={() => setAuthenticated(false)} className="text-gray-500 hover:text-red-400 text-sm transition-colors">
            Sair
          </button>
        </div>
      </header>

      {/* STATS */}
      <div className="grid grid-cols-3 gap-4 px-6 py-6">
        <div className="bg-[#111] border border-yellow-500/20 rounded-xl p-4 text-center">
          <div className="text-3xl font-bold text-yellow-400">{pending.length}</div>
          <div className="text-gray-500 text-sm mt-1">Aguardando resposta</div>
        </div>
        <div className="bg-[#111] border border-green-500/20 rounded-xl p-4 text-center">
          <div className="text-3xl font-bold text-green-400">{confirmed.length}</div>
          <div className="text-gray-500 text-sm mt-1">Confirmados</div>
        </div>
        <div className="bg-[#111] border border-orange-500/20 rounded-xl p-4 text-center">
          <div className="text-3xl font-bold text-orange-400">
            {events.reduce((acc, e) => acc + (e.participants?.length || 0), 0)}
          </div>
          <div className="text-gray-500 text-sm mt-1">Total de presenças</div>
        </div>
      </div>

      {/* TABS */}
      <div className="flex border-b border-gray-800 px-6">
        {[
          { key: 'pending', label: '⏳ Aguardando', count: pending.length },
          { key: 'confirmed', label: '✅ Confirmados', count: confirmed.length },
          { key: 'all', label: '📋 Todos', count: events.length },
        ].map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key as typeof tab)}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2
              ${tab === t.key ? 'border-orange-500 text-orange-400' : 'border-transparent text-gray-500 hover:text-gray-300'}
            `}
          >
            {t.label}
            {t.count > 0 && (
              <span className={`text-xs px-1.5 py-0.5 rounded-full
                ${tab === t.key ? 'bg-orange-500 text-white' : 'bg-gray-700 text-gray-300'}
              `}>
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* EVENTS LIST */}
      <div className="p-6 max-w-4xl mx-auto space-y-3">
        {filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-600">
            <div className="text-5xl mb-4">
              {tab === 'pending' ? '🎉' : '📅'}
            </div>
            <p>{tab === 'pending' ? 'Nenhuma sugestão aguardando!' : 'Nenhum evento aqui.'}</p>
          </div>
        ) : (
          filtered.map(event => (
            <div
              key={event.id}
              className={`bg-[#111] border rounded-xl p-5 transition-all
                ${event.status === 'pending' ? 'border-yellow-500/20' :
                  event.status === 'confirmed' ? 'border-green-500/20' :
                  'border-gray-800'}
              `}
            >
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="flex-1 min-w-0">
                  {/* BADGES */}
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${statusStyle[event.status]}`}>
                      {statusLabel[event.status]}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full border
                      ${event.type === 'available'
                        ? 'bg-orange-500/20 text-orange-400 border-orange-500/30'
                        : 'bg-blue-500/20 text-blue-400 border-blue-500/30'}
                    `}>
                      {event.type === 'available' ? '👑 Rômulo' : '👤 Amigo'}
                    </span>
                  </div>

                  <h3 className="font-bold text-white text-lg mb-1">{event.title}</h3>

                  <div className="flex items-center gap-4 text-sm text-gray-400 flex-wrap">
                    <span>📅 {formatDate(event.date)}</span>
                    <span>🕐 {event.time.substring(0,5)}</span>
                    <span>⏱️ {event.duration}min</span>
                    {event.type === 'suggested' && <span>por <strong className="text-white">{event.created_by}</strong></span>}
                  </div>

                  {event.description && (
                    <p className="text-gray-500 text-sm mt-2 italic">"{event.description}"</p>
                  )}

                  {/* PARTICIPANTES */}
                  {(event.participants?.length ?? 0) > 0 && (
                    <div className="mt-3 flex items-center gap-2 flex-wrap">
                      <span className="text-xs text-gray-500">👥 Presenças:</span>
                      {event.participants!.map(p => (
                        <span key={p.id} className="text-xs bg-gray-800 px-2 py-1 rounded-full text-gray-300">
                          {p.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* AÇÕES */}
                <div className="flex flex-col gap-2">
                  {event.status === 'pending' && (
                    <>
                      <button
                        onClick={() => updateStatus(event.id, 'confirmed')}
                        className="bg-green-500/10 border border-green-500/30 hover:bg-green-500/20 text-green-400 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap"
                      >
                        ✅ Confirmar
                      </button>
                      <button
                        onClick={() => updateStatus(event.id, 'rejected')}
                        className="bg-red-500/10 border border-red-500/30 hover:bg-red-500/20 text-red-400 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap"
                      >
                        ❌ Rejeitar
                      </button>
                    </>
                  )}
                  {event.status === 'confirmed' && (
                    <button
                      onClick={() => updateStatus(event.id, 'cancelled')}
                      className="bg-gray-500/10 border border-gray-500/30 hover:bg-gray-500/20 text-gray-400 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap"
                    >
                      🚫 Cancelar
                    </button>
                  )}
                  <button
                    onClick={() => deleteEvent(event.id)}
                    className="bg-red-500/5 border border-red-500/20 hover:bg-red-500/10 text-red-500/70 hover:text-red-400 px-4 py-2 rounded-lg text-sm transition-colors whitespace-nowrap"
                  >
                    🗑️ Deletar
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
