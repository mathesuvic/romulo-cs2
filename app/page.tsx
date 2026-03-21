'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { CalendarEvent } from '@/types'
import DayModal from '@/components/DayModal'
import EventModal from '@/components/EventModal'

const MONTHS = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho',
  'Julho','Agosto','Setembro','Outubro','Novembro','Dezembro']
const WEEKDAYS = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb']

export default function Home() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [selectedDay, setSelectedDay] = useState<Date | null>(null)
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)
  const [showDayModal, setShowDayModal] = useState(false)
  const [showEventModal, setShowEventModal] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchEvents() }, [currentDate])

  async function fetchEvents() {
    setLoading(true)
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()
    const firstDay = new Date(year, month, 1).toISOString().split('T')[0]
    const lastDay = new Date(year, month + 1, 0).toISOString().split('T')[0]

    const { data } = await supabase
      .from('events')
      .select('*, participants(*)')
      .gte('date', firstDay)
      .lte('date', lastDay)
      .order('time', { ascending: true })

    if (data) setEvents(data)
    setLoading(false)
  }

  function getDaysInMonth() {
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()
    const firstDay = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const days: (Date | null)[] = []
    for (let i = 0; i < firstDay; i++) days.push(null)
    for (let i = 1; i <= daysInMonth; i++) days.push(new Date(year, month, i))
    return days
  }

  function getEventsForDay(date: Date) {
    const dateStr = `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`
    return events.filter(e => e.date === dateStr)
  }

  function isToday(date: Date) {
    const today = new Date()
    return date.toDateString() === today.toDateString()
  }

  function isPast(date: Date) {
    const today = new Date()
    today.setHours(0,0,0,0)
    return date < today
  }

  function handleDayClick(date: Date) {
    setSelectedDay(date)
    setShowDayModal(true)
  }

  function handleEventClick(e: React.MouseEvent, event: CalendarEvent) {
    e.stopPropagation()
    setSelectedEvent(event)
    setShowEventModal(true)
  }

  const days = getDaysInMonth()

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white flex flex-col">

      {/* HEADER */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-gray-800 bg-[#0f0f0f] sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🎮</span>
          <div>
            <span className="text-lg font-bold text-white">Rômulo</span>
            <span className="text-orange-500 font-bold text-lg"> CS2</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentDate(new Date())}
            className="px-4 py-1.5 text-sm border border-gray-700 rounded-lg hover:bg-gray-800 transition-colors text-gray-300"
          >
            Hoje
          </button>
          <button
            onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))}
            className="w-8 h-8 flex items-center justify-center hover:bg-gray-800 rounded-lg transition-colors text-gray-400 text-xl"
          >
            ‹
          </button>
          <button
            onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))}
            className="w-8 h-8 flex items-center justify-center hover:bg-gray-800 rounded-lg transition-colors text-gray-400 text-xl"
          >
            ›
          </button>
          <h2 className="text-base font-semibold text-white min-w-[160px] text-center">
            {MONTHS[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h2>
        </div>

        <a
          href="/admin"
          className="px-4 py-1.5 text-sm bg-orange-500/10 border border-orange-500/30 text-orange-400 rounded-lg hover:bg-orange-500/20 transition-colors"
        >
          🔧 Admin
        </a>
      </header>

      {/* CALENDAR GRID */}
      <div className="flex-1 px-4 py-4">

        {/* WEEKDAY HEADERS */}
        <div className="grid grid-cols-7 mb-1">
          {WEEKDAYS.map((day, i) => (
            <div key={day} className={`text-center text-xs font-semibold py-2 uppercase tracking-wider
              ${i === 0 ? 'text-red-400' : i === 6 ? 'text-blue-400' : 'text-gray-500'}
            `}>
              {day}
            </div>
          ))}
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-[60vh] text-gray-500">
            <div className="text-center">
              <div className="text-5xl mb-4">🎮</div>
              <p>Carregando calendário...</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-7 gap-1">
            {days.map((date, index) => {
              if (!date) return <div key={`empty-${index}`} className="h-32 rounded-xl" />

              const dayEvents = getEventsForDay(date)
              const today = isToday(date)
              const past = isPast(date)
              const isWeekend = date.getDay() === 0 || date.getDay() === 6

              return (
                <div
                  key={date.toISOString()}
                  onClick={() => handleDayClick(date)}
                  className={`
                    h-32 rounded-xl p-2 cursor-pointer border transition-all group
                    ${today
                      ? 'border-orange-500 bg-orange-500/5 shadow-lg shadow-orange-500/10'
                      : 'border-gray-800/60 hover:border-gray-600 hover:bg-gray-900/50'}
                    ${past && !today ? 'opacity-40' : ''}
                  `}
                >
                  {/* NUMBER */}
                  <div className="flex items-center justify-between mb-1.5">
                    <span className={`
                      w-7 h-7 flex items-center justify-center rounded-full text-sm font-medium
                      ${today ? 'bg-orange-500 text-white font-bold' :
                        isWeekend ? 'text-gray-400' : 'text-gray-300'}
                      group-hover:${!today ? 'bg-red-900/80' : ''}
                    `}>
                      {date.getDate()}
                    </span>
                    {dayEvents.length > 0 && (
                      <span className="text-xs text-gray-600">{dayEvents.length}</span>
                    )}
                  </div>

                  {/* EVENTS */}
                  <div className="space-y-1 overflow-hidden">
                    {dayEvents.slice(0, 3).map(event => (
                      <div
                        key={event.id}
                        onClick={(e) => handleEventClick(e, event)}
                        title={event.title}
                        className={`
                        text-xs px-1.5 py-0.5 rounded-md truncate font-medium cursor-pointer transition-all
                        ${event.status === 'cancelled'
                          ? 'bg-red-800/80 text-red-300 line-through hover:bg-red-800'
                          : event.type === 'available'
                            ? 'bg-orange-500 text-white hover:bg-orange-400'
                            : event.status === 'confirmed'
                              ? 'bg-green-600 text-white hover:bg-green-500'
                              : event.status === 'rejected'
                                ? 'bg-red-900/60 text-red-400 line-through'
                                : 'bg-blue-600 text-white hover:bg-blue-500'}
                      `}
                      >
                        {event.time.substring(0,5)} {event.title}
                      </div>
                    ))}
                    {dayEvents.length > 3 && (
                      <div className="text-xs text-gray-500 px-1">
                        +{dayEvents.length - 3} mais
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* LEGENDA */}
      <footer className="border-t border-gray-800 py-3 px-6">
        <div className="flex items-center justify-center gap-6 text-xs text-gray-500">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-orange-500 inline-block" />
            Rômulo disponível
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-blue-600 inline-block" />
            Sugestão (aguardando)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-green-600 inline-block" />
            Confirmado
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-red-900/80 inline-block" />
            Rejeitado
          </span>
        </div>
      </footer>

      {/* MODAIS */}
      {showDayModal && selectedDay && (
        <DayModal
          date={selectedDay}
          events={getEventsForDay(selectedDay)}
          onClose={() => setShowDayModal(false)}
          onEventClick={(event) => {
            setSelectedEvent(event)
            setShowDayModal(false)
            setShowEventModal(true)
          }}
          onRefresh={fetchEvents}
        />
      )}

      {showEventModal && selectedEvent && (
        <EventModal
          event={selectedEvent}
          onClose={() => setShowEventModal(false)}
          onRefresh={() => { fetchEvents(); setShowEventModal(false) }}
        />
      )}
    </div>
  )
}
