import express from 'express'
import { supabase } from '../server'

const router = express.Router()

// Get questions for a subject
router.get('/subject/:subjectId', async (req, res) => {
  try {
    const { subjectId } = req.params
    const { limit = 50 } = req.query

    const { data, error } = await supabase
      .from('questions')
      .select('*')
      .eq('subject_id', subjectId)
      .limit(Number(limit))

    if (error) {
      return res.status(500).json({ error: error.message })
    }

    res.json(data)
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Get single question
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params

    const { data, error } = await supabase
      .from('questions')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      return res.status(500).json({ error: error.message })
    }

    if (!data) {
      return res.status(404).json({ error: 'Question not found' })
    }

    res.json(data)
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Create question (admin only)
router.post('/', async (req, res) => {
  try {
    const { subject_id, text, options, correct_answer, explanation, difficulty_level } = req.body

    const { data, error } = await supabase
      .from('questions')
      .insert([{
        subject_id,
        text,
        options,
        correct_answer,
        explanation,
        difficulty_level: difficulty_level || 1,
      }])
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

// Update question (admin only)
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params
    const { subject_id, text, options, correct_answer, explanation, difficulty_level } = req.body

    const { data, error } = await supabase
      .from('questions')
      .update({
        subject_id,
        text,
        options,
        correct_answer,
        explanation,
        difficulty_level,
      })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      return res.status(500).json({ error: error.message })
    }

    if (!data) {
      return res.status(404).json({ error: 'Question not found' })
    }

    res.json(data)
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Delete question (admin only)
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params

    const { error } = await supabase
      .from('questions')
      .delete()
      .eq('id', id)

    if (error) {
      return res.status(500).json({ error: error.message })
    }

    res.json({ message: 'Question deleted successfully' })
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

export default router