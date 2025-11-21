import express from 'express'
import { supabase } from '../server'

const router = express.Router()

// Get messages for user
router.get('/:userId', async (req, res) => {
  try {
    const { userId } = req.params

    const { data, error } = await supabase
      .from('messages')
      .select('*, sender:sender_id(*), receiver:receiver_id(*)')
      .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
      .order('created_at', { ascending: false })

    if (error) {
      return res.status(500).json({ error: error.message })
    }

    res.json(data)
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Send message
router.post('/', async (req, res) => {
  try {
    const { sender_id, receiver_id, content } = req.body

    const { data, error } = await supabase
      .from('messages')
      .insert([{ sender_id, receiver_id, content }])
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