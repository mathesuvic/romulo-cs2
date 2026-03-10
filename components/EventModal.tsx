'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { CalendarEvent } from '@/types'

interface Props {
  event: CalendarEvent
  onClose: () => void
  onRefresh: () => void
}

const MONTHS = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho',
  'Julho','Agosto','Setembro','Outubro','Novembro','Dezembro']
const WEEKDAYS = ['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado']

export default function EventModal({ event, onClose, onRefresh }: Props) {
  const [showJoinForm, setShowJoinForm] = useState(false)
  const [joinForm, setJoinForm] = useState({ name: '', phone: '', email: '' })
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)

  const participants = event.participants || []
  const dateObj = new Date(event.date + 'T00:00:00')

  async function handleJoin() {
    if (!joinForm.name || !joinForm.phone) return
    setSaving(true)
    await supabase.from('participants').insert([{
      event_id: event.id,
      name: joinForm.name,
      phone: joinForm.phone,
      email: joinForm.email || null,
    }])
    setSaving(false)
    setSuccess(true)
    setTimeout(() => onRefresh(), 2000)
  }

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-[#1c1c1c] border border-gray-700/50 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">

        {/* HEADER COLORIDO */}
        <div className={`p-5 border-b border-gray-700/50
          ${event.type === 'available' ? 'bg-gradient-to-r from-orange-500/10 to-transparent' : 'bg-gradient-to-r from-blue-500/10 to-transparent'}
        `}>
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
              {/* BADGES */}
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium border
                  ${event.type === 'available'
                    ? 'bg-orange-500/20 text-orange-400 border-orange-500/30'
                    : 'bg-blue-500/20 text-blue-400 border-blue-500/30'}
                `}>
                  {event.type === 'available' ? '👑 Criado pelo Rômulo' : `👤 Sugerido por ${event.created_by}`}
                </span>
                <span className={`text-xs px-2 py-0.5 rounded-full border
                  ${event.status === 'confirmed' ? 'bg-green-500/20 text-green-400 border-green-500/30' :
                    event.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' :
                    'bg-red-500/20 text-red-400 border-red-500/30'}
                `}>
                  {event.status === 'confirmed' ? '✅ Confirmado' :
                   event.status === 'pending' ? '⏳ Aguardando Rômulo' : '❌ Rejeitado'}
                </span>
              </div>

              <h2 className="text-xl font-bold text-white mb-2">{event.title}</h2>

              <div className="space-y-1 text-sm text-gray-400">
                <p>📅 {WEEKDAYS[dateObj.getDay()]}, {dateObj.getDate()} de {MONTHS[dateObj.getMonth()]} de {dateObj.getFullYear()}</p>
                <p>🕐 {event.time.substring(0,5)} · {event.duration >= 60 ? `${Math.floor(event.duration/60)}h${event.duration%60 > 0 ? event.duration%60+'min':''}` : `${event.duration}min`}</p>
                {event.description && <p>💬 {event.description}</p>}
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-white hover:bg-gray-700 rounded-lg transition-all text-xl flex-shrink-0"
            >
              ×
            </button>
          </div>
        </div>

        <div className="p-5 space-y-4 max-h-[50vh] overflow-y-auto">

          {/* PARTICIPANTES */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
              {participants.length === 0 ? 'Ninguém confirmou ainda' : `👥 ${participants.length} vão jogar`}
            </p>
            {participants.length > 0 && (
              <div className="space-y-2">
                {participants.map(p => (
                  <div key={p.id} className="flex items-center gap-3 bg-gray-800/40 rounded-xl px-3 py-2.5">
                    <div className="w-9 h-9 rounded-full bg-orange-500/20 border border-orange-500/30 flex items-center justify-center text-orange-400 font-bold text-sm flex-shrink-0">
                      {p.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">{p.name}</p>
                      <p className="text-xs text-gray-500">{p.phone}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* AÇÃO: CONFIRMAR PRESENÇA */}
          {event.status === 'confirmed' && !success && (
            <>
              {!showJoinForm ? (
                <button
                  onClick={() => setShowJoinForm(true)}
                  className="w-full py-3 bg-orange-500 hover:bg-orange-600 rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-2"
                >
                  🎮 Vou jogar!
                </button>
              ) : (
                <div className="space-y-3 border border-gray-700/50 rounded-xl p-4 bg-[#161616]">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-gray-300">Confirmar presença</p>
                    <button onClick={() => setShowJoinForm(false)} className="text-gray-600 hover:text-gray-400 text-sm">cancelar</button>
                  </div>
                  <input
                    type="text"
                    placeholder="Seu nome *"
                    value={joinForm.name}
                    onChange={e => setJoinForm({...joinForm, name: e.target.value})}
                    className="w-full bg-[#111] border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-orange-500"
                  />
                  <input
                    type="tel"
                    placeholder="WhatsApp *"
                    value={joinForm.phone}
                    onChange={e => setJoinForm({...joinForm, phone: e.target.value})}
                    className="w-full bg-[#111] border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-orange-500"
                  />
                  <input
                    type="email"
                    placeholder="E-mail (opcional)"
                    value={joinForm.email}
                    onChange={e => setJoinForm({...joinForm, email: e.target.value})}
                    className="w-full bg-[#111] border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-orange-500"
                  />
                  <button
                    onClick={handleJoin}
                    disabled={saving || !joinForm.name || !joinForm.phone}
                    className="w-full py-3 bg-orange-500 hover:bg-orange-600 disabled:opacity-40 rounded-xl text-sm font-bold transition-colors"
                  >
                    {saving ? '⏳ Confirmando...' : '✅ Confirmar presença!'}
                  </button>
                </div>
              )}
            </>
          )}

          {event.status === 'pending' && (
            <div className="text-center py-3 border border-yellow-500/20 bg-yellow-500/5 rounded-xl">
              <p className="text-yellow-400 text-sm font-medium">⏳ Aguardando confirmação do Rômulo</p>
              <p className="text-gray-500 text-xs mt-1">Ele precisa confirmar antes de aceitar presenças</p>
            </div>
          )}

          {event.status === 'rejected' && (
            <div className="text-center py-3 border border-red-500/20 bg-red-500/5 rounded-xl">
              <p className="text-red-400 text-sm font-medium">❌ Rômulo não pode nesse horário</p>
            </div>
          )}

          {/* SUCESSO */}
          {success && (
            <div className="text-center py-6">
              <div className="text-5xl mb-3">🎉</div>
              <p className="font-bold text-green-400 text-lg">Presença confirmada!</p>
              <p className="text-gray-500 text-sm mt-1">Até lá! 🎮</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
