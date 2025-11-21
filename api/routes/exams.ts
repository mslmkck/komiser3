import express from 'express'
import { supabase } from '../server'

const router = express.Router()

// Get all practice exams
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('practice_exams')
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

// Get exam with questions
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params

    // Get exam
    const { data: exam, error: examError } = await supabase
      .from('practice_exams')
      .select('*')
      .eq('id', id)
      .single()

    if (examError) {
      return res.status(500).json({ error: examError.message })
    }

    if (!exam) {
      return res.status(404).json({ error: 'Exam not found' })
    }

    // Get exam questions
    const { data: examQuestions, error: eqError } = await supabase
      .from('practice_exam_questions')
      .select('*, questions(*)')
      .eq('exam_id', id)
      .order('question_order')

    if (eqError) {
      return res.status(500).json({ error: eqError.message })
    }

    res.json({
      ...exam,
      questions: examQuestions?.map(eq => eq.questions) || [],
    })
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Create exam (admin only)
router.post('/', async (req, res) => {
  try {
    const { title, description, duration, difficulty, question_count } = req.body

    const { data, error } = await supabase
      .from('practice_exams')
      .insert([{ title, description, duration, difficulty, question_count }])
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