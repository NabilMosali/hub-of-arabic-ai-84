import { useState, useEffect } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { useToast } from '@/hooks/use-toast'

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
  pricing: string
  arabic_support: boolean
  rating?: number
  image?: string
  featured: boolean
  created_at: string
  country?: string
  features?: string[]
  users?: string
  supported_languages?: string[]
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
  content?: string
  content_ar?: string
  summary?: string
  summary_ar?: string
  source: string
  category: string
  url?: string
  image?: string
  published: boolean
  trending?: boolean
  urgent?: boolean
  created_at: string
}

export type JoinApplication = {
  id: string
  full_name: string
  email: string
  phone?: string
  role: string
  experience?: string
  skills?: string[]
  portfolio_url?: string
  motivation?: string
  availability?: string
  agree_to_terms: boolean
  status: string
  created_at: string
  updated_at: string
}

export type NewsletterSubscription = {
  id: string
  email: string
  name?: string
  subscribed_at: string
  is_active: boolean
  unsubscribed_at?: string
  preferences?: Record<string, any>
}

export function useArticles() {
  const [articles, setArticles] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  const fetchArticles = async () => {
    try {
      const { data, error } = await supabase
        .from('articles')
        .select('*')
        .order('created_at', { ascending: false })
      
      if (error) throw error
      setArticles(data || [])
    } catch (error) {
      toast({
        title: "خطأ في تحميل المقالات",
        description: "حدث خطأ أثناء تحميل المقالات",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  const addArticle = async (article: Omit<Article, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error } = await supabase
        .from('articles')
        .insert([article])
        .select()
      
      if (error) throw error
      
      setArticles(prev => [data[0], ...prev])
      toast({
        title: "تم إضافة المقال",
        description: "تم إضافة المقال بنجاح"
      })
      return data[0]
    } catch (error) {
      toast({
        title: "خطأ في إضافة المقال",
        description: "حدث خطأ أثناء إضافة المقال",
        variant: "destructive"
      })
      throw error
    }
  }

  const updateArticle = async (id: string, updates: Partial<Article>) => {
    try {
      const { data, error } = await supabase
        .from('articles')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
      
      if (error) throw error
      
      setArticles(prev => prev.map(article => 
        article.id === id ? data[0] : article
      ))
      toast({
        title: "تم تحديث المقال",
        description: "تم تحديث المقال بنجاح"
      })
    } catch (error) {
      toast({
        title: "خطأ في تحديث المقال",
        description: "حدث خطأ أثناء تحديث المقال",
        variant: "destructive"
      })
      throw error
    }
  }

  const deleteArticle = async (id: string) => {
    try {
      const { error } = await supabase
        .from('articles')
        .delete()
        .eq('id', id)
      
      if (error) throw error
      
      setArticles(prev => prev.filter(article => article.id !== id))
      toast({
        title: "تم حذف المقال",
        description: "تم حذف المقال بنجاح"
      })
    } catch (error) {
      toast({
        title: "خطأ في حذف المقال",
        description: "حدث خطأ أثناء حذف المقال",
        variant: "destructive"
      })
      throw error
    }
  }

  useEffect(() => {
    fetchArticles()
  }, [])

  return {
    articles,
    loading,
    addArticle,
    updateArticle,
    deleteArticle,
    refetch: fetchArticles
  }
}

export function useAITools() {
  const [tools, setTools] = useState<AITool[]>([])
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  const fetchTools = async () => {
    try {
      const { data, error } = await supabase
        .from('ai_tools')
        .select('*')
        .order('created_at', { ascending: false })
      
      if (error) throw error
      setTools(data || [])
    } catch (error) {
      toast({
        title: "خطأ في تحميل الأدوات",
        description: "حدث خطأ أثناء تحميل أدوات الذكاء الاصطناعي",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  const addTool = async (tool: Omit<AITool, 'id' | 'created_at'>) => {
    try {
      const { data, error } = await supabase
        .from('ai_tools')
        .insert([tool])
        .select()
      
      if (error) throw error
      
      setTools(prev => [data[0], ...prev])
      toast({
        title: "تم إضافة الأداة",
        description: "تم إضافة أداة الذكاء الاصطناعي بنجاح"
      })
      return data[0]
    } catch (error) {
      toast({
        title: "خطأ في إضافة الأداة",
        description: "حدث خطأ أثناء إضافة الأداة",
        variant: "destructive"
      })
      throw error
    }
  }

  const updateTool = async (id: string, updates: Partial<AITool>) => {
    try {
      const { data, error } = await supabase
        .from('ai_tools')
        .update(updates)
        .eq('id', id)
        .select()
      
      if (error) throw error
      
      setTools(prev => prev.map(tool => 
        tool.id === id ? data[0] : tool
      ))
      toast({
        title: "تم تحديث الأداة",
        description: "تم تحديث الأداة بنجاح"
      })
    } catch (error) {
      toast({
        title: "خطأ في تحديث الأداة",
        description: "حدث خطأ أثناء تحديث الأداة",
        variant: "destructive"
      })
      throw error
    }
  }

  const deleteTool = async (id: string) => {
    try {
      const { error } = await supabase
        .from('ai_tools')
        .delete()
        .eq('id', id)
      
      if (error) throw error
      
      setTools(prev => prev.filter(tool => tool.id !== id))
      toast({
        title: "تم حذف الأداة",
        description: "تم حذف الأداة بنجاح"
      })
    } catch (error) {
      toast({
        title: "خطأ في حذف الأداة",
        description: "حدث خطأ أثناء حذف الأداة",
        variant: "destructive"
      })
      throw error
    }
  }

  useEffect(() => {
    fetchTools()
  }, [])

  return {
    tools,
    loading,
    addTool,
    updateTool,
    deleteTool,
    refetch: fetchTools
  }
}

export function useVideos() {
  const [videos, setVideos] = useState<Video[]>([])
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  const fetchVideos = async () => {
    try {
      const { data, error } = await supabase
        .from('videos')
        .select('*')
        .order('created_at', { ascending: false })
      
      if (error) throw error
      setVideos(data || [])
    } catch (error) {
      toast({
        title: "خطأ في تحميل الفيديوهات",
        description: "حدث خطأ أثناء تحميل الفيديوهات",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  const addVideo = async (video: Omit<Video, 'id' | 'created_at'>) => {
    try {
      const { data, error } = await supabase
        .from('videos')
        .insert([video])
        .select()
      
      if (error) throw error
      
      setVideos(prev => [data[0], ...prev])
      toast({
        title: "تم إضافة الفيديو",
        description: "تم إضافة الفيديو بنجاح"
      })
      return data[0]
    } catch (error) {
      toast({
        title: "خطأ في إضافة الفيديو",
        description: "حدث خطأ أثناء إضافة الفيديو",
        variant: "destructive"
      })
      throw error
    }
  }

  const updateVideo = async (id: string, updates: Partial<Video>) => {
    try {
      const { data, error } = await supabase
        .from('videos')
        .update(updates)
        .eq('id', id)
        .select()
      
      if (error) throw error
      
      setVideos(prev => prev.map(video => 
        video.id === id ? data[0] : video
      ))
      toast({
        title: "تم تحديث الفيديو",
        description: "تم تحديث الفيديو بنجاح"
      })
    } catch (error) {
      toast({
        title: "خطأ في تحديث الفيديو",
        description: "حدث خطأ أثناء تحديث الفيديو",
        variant: "destructive"
      })
      throw error
    }
  }

  const deleteVideo = async (id: string) => {
    try {
      const { error } = await supabase
        .from('videos')
        .delete()
        .eq('id', id)
      
      if (error) throw error
      
      setVideos(prev => prev.filter(video => video.id !== id))
      toast({
        title: "تم حذف الفيديو",
        description: "تم حذف الفيديو بنجاح"
      })
    } catch (error) {
      toast({
        title: "خطأ في حذف الفيديو",
        description: "حدث خطأ أثناء حذف الفيديو",
        variant: "destructive"
      })
      throw error
    }
  }

  useEffect(() => {
    fetchVideos()
  }, [])

  return {
    videos,
    loading,
    addVideo,
    updateVideo,
    deleteVideo,
    refetch: fetchVideos
  }
}

export function useNews() {
  const [news, setNews] = useState<NewsItem[]>([])
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  const fetchNews = async () => {
    try {
      const { data, error } = await supabase
        .from('news')
        .select('*')
        .order('created_at', { ascending: false })
      
      if (error) throw error
      setNews(data || [])
    } catch (error) {
      toast({
        title: "خطأ في تحميل الأخبار",
        description: "حدث خطأ أثناء تحميل الأخبار",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  const addNews = async (newsItem: Omit<NewsItem, 'id' | 'created_at'>) => {
    try {
      const { data, error } = await supabase
        .from('news')
        .insert([newsItem])
        .select()
      
      if (error) throw error
      
      setNews(prev => [data[0], ...prev])
      toast({
        title: "تم إضافة الخبر",
        description: "تم إضافة الخبر بنجاح"
      })
      return data[0]
    } catch (error) {
      toast({
        title: "خطأ في إضافة الخبر",
        description: "حدث خطأ أثناء إضافة الخبر",
        variant: "destructive"
      })
      throw error
    }
  }

  const updateNews = async (id: string, updates: Partial<NewsItem>) => {
    try {
      const { data, error } = await supabase
        .from('news')
        .update(updates)
        .eq('id', id)
        .select()
      
      if (error) throw error
      
      setNews(prev => prev.map(item => 
        item.id === id ? data[0] : item
      ))
      toast({
        title: "تم تحديث الخبر",
        description: "تم تحديث الخبر بنجاح"
      })
    } catch (error) {
      toast({
        title: "خطأ في تحديث الخبر",
        description: "حدث خطأ أثناء تحديث الخبر",
        variant: "destructive"
      })
      throw error
    }
  }

  const deleteNews = async (id: string) => {
    try {
      const { error } = await supabase
        .from('news')
        .delete()
        .eq('id', id)
      
      if (error) throw error
      
      setNews(prev => prev.filter(item => item.id !== id))
      toast({
        title: "تم حذف الخبر",
        description: "تم حذف الخبر بنجاح"
      })
    } catch (error) {
      toast({
        title: "خطأ في حذف الخبر",
        description: "حدث خطأ أثناء حذف الخبر",
        variant: "destructive"
      })
      throw error
    }
  }

  useEffect(() => {
    fetchNews()
  }, [])

  return {
    news,
    loading,
    addNews,
    updateNews,
    deleteNews,
    refetch: fetchNews
  }
}