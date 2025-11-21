import express from 'express'
import { supabase } from '../server'

const router = express.Router()

// Get all reports (admin only)
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('question_reports')
      .select('*, question:question_id(*), user:user_id(*)')
      .order('created_at', { ascending: false })

    if (error) {
      return res.status(500).json({ error: error.message })
    }

    res.json(data)
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Create report
router.post('/', async (req, res) => {
  try {
    const { question_id, user_id, reason } = req.body

    const { data, error } = await supabase
      .from('question_reports')
      .insert([{ question_id, user_id, reason, status: 'pending' }])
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

// Update report status (admin only)
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params
    const { status } = req.body

    const { data, error } = await supabase
      .from('question_reports')
      .update({ status })
      .eq('id', id)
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