import express from 'express'
import { supabase } from '../server'

const router = express.Router()

// Get all announcements
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('announcements')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      return res.status(500).json({ error: error.message })
    }

    res.json(data)
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Create announcement (admin only)
router.post('/', async (req, res) => {
  try {
    const { title, type } = req.body

    const { data, error } = await supabase
      .from('announcements')
      .insert([{ title, type }])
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