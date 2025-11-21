import express from 'express'
import { supabase } from '../server'

const router = express.Router()

// Get all subjects
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('subjects')
      .select('*')
      .order('title')

    if (error) {
      return res.status(500).json({ error: error.message })
    }

    res.json(data)
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Get subject with topics and questions
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params

    // Get subject
    const { data: subject, error: subjectError } = await supabase
      .from('subjects')
      .select('*')
      .eq('id', id)
      .single()

    if (subjectError) {
      return res.status(500).json({ error: subjectError.message })
    }

    if (!subject) {
      return res.status(404).json({ error: 'Subject not found' })
    }

    // Get topics
    const { data: topics, error: topicsError } = await supabase
      .from('topics')
      .select('*')
      .eq('subject_id', id)
      .order('title')

    if (topicsError) {
      return res.status(500).json({ error: topicsError.message })
    }

    // Get questions count
    const { count, error: countError } = await supabase
      .from('questions')
      .select('*', { count: 'exact', head: true })
      .eq('subject_id', id)

    if (countError) {
      return res.status(500).json({ error: countError.message })
    }

    res.json({
      ...subject,
      topics: topics || [],
      questionCount: count || 0,
    })
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Create subject (admin only)
router.post('/', async (req, res) => {
  try {
    const { title, description, icon, color } = req.body

    const { data, error } = await supabase
      .from('subjects')
      .insert([{ title, description, icon, color }])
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

// Update subject (admin only)
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params
    const { title, description, icon, color } = req.body

    const { data, error } = await supabase
      .from('subjects')
      .update({ title, description, icon, color })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      return res.status(500).json({ error: error.message })
    }

    if (!data) {
      return res.status(404).json({ error: 'Subject not found' })
    }

    res.json(data)
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Delete subject (admin only)
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params

    const { error } = await supabase
      .from('subjects')
      .delete()
      .eq('id', id)

    if (error) {
      return res.status(500).json({ error: error.message })
    }

    res.json({ message: 'Subject deleted successfully' })
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

export default router