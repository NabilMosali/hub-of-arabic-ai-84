import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Types for our database tables
export type Article = {
  id: string
  title: string
  title_ar: string
  content: string
  content_ar: string
  excerpt: string
  excerpt_ar: string
  author: string
  category: string
  image: string
  published: boolean
  created_at: string
  updated_at: string
}

export type AITool = {
  id: string
  name: string
  name_ar: string
  description: string
  description_ar: string
  category: string
  website: string
  pricing: 'Free' | 'Paid' | 'Freemium'
  arabic_support: boolean
  rating: number
  image: string
  featured: boolean
  created_at: string
}

export type Video = {
  id: string
  title: string
  title_ar: string
  description: string
  description_ar: string
  youtube_url: string
  thumbnail: string
  duration: string
  category: string
  published: boolean
  created_at: string
}

export type NewsItem = {
  id: string
  title: string
  title_ar: string
  content: string
  content_ar: string
  source: string
  url: string
  image: string
  published: boolean
  created_at: string
}