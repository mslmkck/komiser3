import express from 'express'
import { supabase } from '../server'

const router = express.Router()

// Login endpoint
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      return res.status(401).json({ error: error.message })
    }

    // Get user profile
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('id', data.user.id)
      .single()

    if (userError) {
      return res.status(500).json({ error: userError.message })
    }

    res.json({
      user: userData,
      session: data.session,
    })
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Register endpoint
router.post('/register', async (req, res) => {
  try {
    const { email, password, name } = req.body

    // Create auth user
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    })

    if (authError) {
      return res.status(400).json({ error: authError.message })
    }

    // Create user profile
    if (!authData.user) {
      return res.status(500).json({ error: 'User creation failed' })
    }

    const { data: userData, error: userError } = await supabase
      .from('users')
      .insert([
        {
          id: authData.user.id,
          email,
          name,
          role: 'student',
        },
      ])
      .select()
      .single()

    if (userError) {
      return res.status(500).json({ error: userError.message })
    }

    res.json({
      user: userData,
      session: authData.session,
    })
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Logout endpoint
router.post('/logout', async (req, res) => {
  try {
    const { error } = await supabase.auth.signOut()
    if (error) {
      return res.status(500).json({ error: error.message })
    }
    res.json({ message: 'Logged out successfully' })
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Get current user
router.get('/me', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '')
    if (!token) {
      return res.status(401).json({ error: 'No token provided' })
    }

    const { data: { user }, error } = await supabase.auth.getUser(token)
    
    if (error) {
      return res.status(401).json({ error: error.message })
    }

    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }

    // Get user profile
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .single()

    if (userError) {
      return res.status(500).json({ error: userError.message })
    }

    res.json({ user: userData })
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

export default router