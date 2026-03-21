'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { CalendarEvent } from '@/types'

interface Props {
  date: Date
  events: CalendarEvent[]
  onClose: () => void
  onEventClick: (event: CalendarEvent) => void
  onRefresh: () => void
}

const WEEKDAYS = ['Domingo','Segunda-feira','Terça-feira','Quarta-feira','Quinta-feira','Sexta-feira','Sábado']
const MONTHS = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho',
  'Julho','Agosto','Setembro','Outubro','Novembro','Dezembro']

// Calcula duração em minutos entre dois horários "HH:MM"
function calcDuration(start: string, end: string): number {
  if (!start || !end) return 0
  const [sh, sm] = start.split(':').map(Number)
  const [eh, em] = end.split(':').map(Number)
  const diff = (eh * 60 + em) - (sh * 60 + sm)
  return diff > 0 ? diff : 0
}

// Formata duração em texto legível
function formatDuration(minutes: number): string {
  if (minutes <= 0) return ''
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m}min`
  if (m === 0) return `${h}h`
  return `${h}h ${m}min`
}

export default function DayModal({ date, events, onClose, onEventClick, onRefresh }: Props) {
  const [showForm, setShowForm] = useState(false)
  const [isRomulo, setIsRomulo] = useState<boolean | null>(null)
  const [form, setForm] = useState({
    title: '',
    time: '',
    end_time: '',
    description: '',
    name: ''
  })
  const [saving, setSaving] = useState(false)

  const isPast = () => {
    const today = new Date(); today.setHours(0,0,0,0)
    return date < today
  }

  const duration = calcDuration(form.time, form.end_time)
  const durationText = formatDuration(duration)
  const endTimeInvalid = form.time && form.end_time && duration <= 0

  async function handleSave() {
    if (!form.title || !form.time || !form.end_time) return
    if (!isRomulo && !form.name) return
    if (duration <= 0) return
    setSaving(true)

    const y = date.getFullYear()
    const m = String(date.getMonth()+1).padStart(2,'0')
    const d = String(date.getDate()).padStart(2,'0')
    const dateStr = `${y}-${m}-${d}`

    await supabase.from('events').insert([{
      title: form.title,
      date: dateStr,
      time: form.time,
      end_time: form.end_time,
      duration: duration,
      description: form.description || null,
      created_by: isRomulo ? 'romulo' : form.name,
      type: isRomulo ? 'available' : 'suggested',
      status: isRomulo ? 'confirmed' : 'pending',
    }])

    setSaving(false)
    setShowForm(false)
    setIsRomulo(null)
    setForm({ title: '', time: '', end_time: '', description: '', name: '' })
    onRefresh()
  }

  const statusStyle: Record<string, string> = {
    confirmed: 'bg-green-500/20 text-green-400 border-green-500/30',
    pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    rejected: 'bg-red-500/20 text-red-400 border-red-500/30',
    cancelled: 'bg-red-900/30 text-red-400 border-red-800/50',
  }

  const statusLabel: Record<string, string> = {
    confirmed: '✅ Confirmado',
    pending: '⏳ Aguardando',
    rejected: '❌ Rejeitado',
    cancelled: '🚫 Cancelado',
  }

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-[#1c1c1c] border border-gray-700/50 rounded-2xl w-full max-w-md shadow-2xl">

        {/* HEADER */}
        <div className="flex items-center justify-between p-5 border-b border-gray-700/50">
          <div>
            <p className="text-gray-500 text-sm">{WEEKDAYS[date.getDay()]}</p>
            <h2 className="text-xl font-bold text-white">
              {date.getDate()} de {MONTHS[date.getMonth()]}
              <span className="text-gray-500 font-normal text-base ml-2">{date.getFullYear()}</span>
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-white hover:bg-gray-700 rounded-lg transition-all text-xl"
          >
            ×
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[65vh] overflow-y-auto">

          {/* EVENTOS DO DIA */}
          {events.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                {events.length} evento{events.length > 1 ? 's' : ''} neste dia
              </p>
              {events.map(event => (
                <button
                  key={event.id}
                  onClick={() => onEventClick(event)}
                  className={`w-full text-left p-4 rounded-xl border transition-all hover:scale-[1.01]
                    ${event.status === 'cancelled'
                      ? 'border-red-800/50 bg-red-950/30 hover:bg-red-950/50'
                      : event.type === 'available'
                        ? 'border-orange-500/30 bg-orange-500/5 hover:bg-orange-500/10'
                        : 'border-blue-500/30 bg-blue-500/5 hover:bg-blue-500/10'}
                  `}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">

                      {/* TÍTULO */}
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-sm font-semibold truncate
                          ${event.status === 'cancelled' ? 'text-gray-500 line-through' : 'text-white'}
                        `}>
                          {event.title}
                        </span>
                      </div>

                      {/* HORÁRIO E CRIADOR */}
                      <div className="flex items-center gap-3 text-xs text-gray-400">
                        <span>🕐 {event.time.substring(0,5)}{event.end_time ? ` - ${event.end_time.substring(0,5)}` : ''}</span>
                        <span>{event.type === 'available' ? '👑 Rômulo' : `👤 ${event.created_by}`}</span>
                      </div>

                      {/* PARTICIPANTES */}
                      {(event.participants?.length ?? 0) > 0 && event.status !== 'cancelled' && (
                        <p className="text-xs text-green-400 mt-1">
                          👥 {event.participants!.length} vão jogar
                        </p>
                      )}

                      {/* JUSTIFICATIVA DE CANCELAMENTO */}
                      {event.status === 'cancelled' && event.cancel_reason && (
                        <div className="mt-2 flex items-start gap-1.5">
                          <span className="text-red-500 text-xs mt-0.5">🚫</span>
                          <p className="text-xs text-red-400/90 italic leading-relaxed">
                            "{event.cancel_reason}"
                          </p>
                        </div>
                      )}

                    </div>

                    {/* BADGE STATUS */}
                    <span className={`text-xs px-2 py-1 rounded-full border whitespace-nowrap flex-shrink-0 ${statusStyle[event.status]}`}>
                      {statusLabel[event.status]}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* ADICIONAR EVENTO */}
          {!isPast() && (
            <>
              {!showForm ? (
                <button
                  onClick={() => setShowForm(true)}
                  className="w-full py-3 border border-dashed border-gray-700 rounded-xl text-gray-500 hover:border-orange-500/50 hover:text-orange-400 transition-all text-sm flex items-center justify-center gap-2"
                >
                  <span className="text-lg">+</span> Adicionar evento
                </button>
              ) : (
                <div className="border border-gray-700/50 rounded-xl p-4 space-y-3 bg-[#161616]">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-gray-300">Novo evento</p>
                    <button
                      onClick={() => { setShowForm(false); setIsRomulo(null) }}
                      className="text-gray-600 hover:text-gray-400 text-sm"
                    >
                      cancelar
                    </button>
                  </div>

                  {/* QUEM É */}
                  {isRomulo === null ? (
                    <div>
                      <p className="text-xs text-gray-500 mb-2">Você é:</p>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => setIsRomulo(true)}
                          className="py-3 rounded-xl border border-orange-500/40 bg-orange-500/10 hover:bg-orange-500/20 text-sm font-semibold text-orange-400 transition-all"
                        >
                          👑 Rômulo
                        </button>
                        <button
                          onClick={() => setIsRomulo(false)}
                          className="py-3 rounded-xl border border-blue-500/40 bg-blue-500/10 hover:bg-blue-500/20 text-sm font-semibold text-blue-400 transition-all"
                        >
                          👤 Amigo
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      {/* TAG DE QUEM É + BOTÃO TROCAR */}
                      <div className="flex items-center gap-2 text-xs mb-1">
                        <span className={`px-2 py-0.5 rounded-full
                          ${isRomulo ? 'bg-orange-500/20 text-orange-400' : 'bg-blue-500/20 text-blue-400'}
                        `}>
                          {isRomulo ? '👑 Rômulo' : '👤 Amigo'}
                        </span>
                        <button onClick={() => setIsRomulo(null)} className="text-gray-600 hover:text-gray-400">
                          trocar
                        </button>
                      </div>

                      {/* NOME (só para amigos) */}
                      {!isRomulo && (
                        <input
                          type="text"
                          placeholder="Seu nome *"
                          value={form.name}
                          onChange={e => setForm({...form, name: e.target.value})}
                          className="w-full bg-[#111] border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-colors"
                        />
                      )}

                      {/* TÍTULO */}
                      <input
                        type="text"
                        placeholder="Título do evento *"
                        value={form.title}
                        onChange={e => setForm({...form, title: e.target.value})}
                        className="w-full bg-[#111] border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-orange-500 transition-colors"
                      />

                      {/* HORÁRIO INÍCIO E FIM */}
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-xs text-gray-600 mb-1 block">Início *</label>
                          <input
                            type="time"
                            value={form.time}
                            onChange={e => setForm({...form, time: e.target.value})}
                            className="w-full bg-[#111] border border-gray-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-orange-500 transition-colors"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-gray-600 mb-1 block">Fim *</label>
                          <input
                            type="time"
                            value={form.end_time}
                            onChange={e => setForm({...form, end_time: e.target.value})}
                            className={`w-full bg-[#111] border rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none transition-colors
                              ${endTimeInvalid ? 'border-red-500 focus:border-red-500' : 'border-gray-700 focus:border-orange-500'}
                            `}
                          />
                        </div>
                      </div>

                      {/* FEEDBACK DE DURAÇÃO */}
                      {form.time && form.end_time && (
                        <div className={`text-xs px-3 py-2 rounded-lg text-center
                          ${endTimeInvalid
                            ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                            : 'bg-orange-500/10 text-orange-400 border border-orange-500/20'}
                        `}>
                          {endTimeInvalid
                            ? '⚠️ Horário de fim deve ser depois do início'
                            : `⏱️ Duração: ${durationText}`}
                        </div>
                      )}

                      {/* DESCRIÇÃO */}
                      <textarea
                        placeholder="Descrição (opcional)"
                        value={form.description}
                        onChange={e => setForm({...form, description: e.target.value})}
                        className="w-full bg-[#111] border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-orange-500 transition-colors resize-none"
                        rows={2}
                      />

                      {/* BOTÃO SALVAR */}
                      <button
                        onClick={handleSave}
                        disabled={saving || !form.title || !form.time || !form.end_time || duration <= 0 || (!isRomulo && !form.name)}
                        className="w-full py-3 bg-orange-500 hover:bg-orange-600 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl text-sm font-bold transition-colors"
                      >
                        {saving ? '⏳ Salvando...' : isRomulo ? '✅ Criar horário disponível' : '📨 Sugerir horário'}
                      </button>

                      {!isRomulo && (
                        <p className="text-xs text-gray-600 text-center">
                          Rômulo precisará confirmar sua sugestão
                        </p>
                      )}
                    </>
                  )}
                </div>
              )}
            </>
          )}

          {isPast() && events.length === 0 && (
            <p className="text-center text-gray-600 text-sm py-4">Dia já passou</p>
          )}

        </div>
      </div>
    </div>
  )
}
