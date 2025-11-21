import express from 'express'
import cors from 'cors'
import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'
import authRoutes from './routes/auth'
import subjectRoutes from './routes/subjects'
import questionRoutes from './routes/questions'
import examRoutes from './routes/exams'
import userRoutes from './routes/users'
import messageRoutes from './routes/messages'
import noteRoutes from './routes/notes'
import eventRoutes from './routes/events'
import announcementRoutes from './routes/announcements'
import reportRoutes from './routes/reports'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3001

// Supabase client (service role for backend)
const supabaseUrl = 'https://ltekwhxptqbxoxkbblwd.supabase.co'
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx0ZWt3aHhwdHFieG94a2JibHdkIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MzcwMzUxMSwiZXhwIjoyMDc5Mjc5NTExfQ.OJQAcC8agyTjsnqQNpGia4foQdbcH-ipYlI_UBFNuic'

export const supabase = createClient(supabaseUrl, supabaseServiceKey)

// Middleware
app.use(cors())
app.use(express.json())

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/subjects', subjectRoutes)
app.use('/api/questions', questionRoutes)
app.use('/api/exams', examRoutes)
app.use('/api/users', userRoutes)
app.use('/api/messages', messageRoutes)
app.use('/api/notes', noteRoutes)
app.use('/api/events', eventRoutes)
app.use('/api/announcements', announcementRoutes)
app.use('/api/reports', reportRoutes)

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() })
})

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})