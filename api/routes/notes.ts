import express from 'express'
import { supabase } from '../server'

const router = express.Router()

// Get notes for user
router.get('/:userId', async (req, res) => {
  try {
    const { userId } = req.params

    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) {
      return res.status(500).json({ error: error.message })
    }

    res.json(data)
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Create note
router.post('/', async (req, res) => {
  try {
    const { user_id, title, content, color } = req.body

    const { data, error } = await supabase
      .from('notes')
      .insert([{ user_id, title, content, color }])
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