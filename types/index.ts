export interface CalendarEvent {
  id: string
  title: string
  date: string
  time: string
  end_time?: string | null
  duration: number
  description?: string
  created_by: string
  type: 'available' | 'suggested'
  status: 'pending' | 'confirmed' | 'rejected' | 'cancelled'
  cancel_reason?: string | null
  created_at: string
  participants?: Participant[]
}

export interface Participant {
  id: string
  event_id: string
  name: string
  phone: string
  email?: string
  confirmed_at: string
}
