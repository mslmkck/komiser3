import express from 'express'
import { supabase } from '../server'

const router = express.Router()

// Get events for user
router.get('/:userId', async (req, res) => {
  try {
    const { userId } = req.params

    const { data, error } = await supabase
      .from('calendar_events')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: true })

    if (error) {
      return res.status(500).json({ error: error.message })
    }

    res.json(data)
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Create event
router.post('/', async (req, res) => {
  try {
    const { user_id, title, date, time, type, description } = req.body

    const { data, error } = await supabase
      .from('calendar_events')
      .insert([{ user_id, title, date, time, type, description }])
      .select()
      .single()

    if (error) {
      return res.status(500).json({ error: error.message })
    }

    res.json(data)
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

export default router