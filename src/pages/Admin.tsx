import React, { useState } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'
import { useArticles, useAITools, useVideos, useNews, JoinApplication } from '@/hooks/useSupabase'
import { supabase } from '@/integrations/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { 
  BarChart3, 
  Users, 
  FileText, 
  Video, 
  Wrench, 
  Newspaper,
  Plus,
  Edit,
  Trash2,
  Eye,
  Search,
  Loader2
} from 'lucide-react'

export default function Admin() {
  const { language } = useLanguage()
  const [selectedTab, setSelectedTab] = useState('overview')
  const [searchTerm, setSearchTerm] = useState('')
  
  // Database hooks
  const { articles, loading: articlesLoading, addArticle, updateArticle, deleteArticle } = useArticles()
  const { tools, loading: toolsLoading, addTool, updateTool, deleteTool } = useAITools()
  const { videos, loading: videosLoading, addVideo, updateVideo, deleteVideo } = useVideos()
  const { news, loading: newsLoading, addNews, updateNews, deleteNews } = useNews()
  
  // Additional data
  const [joinApplications, setJoinApplications] = useState<JoinApplication[]>([])
  const [newsletterSubscriptions, setNewsletterSubscriptions] = useState<any[]>([])
  const [applicationsLoading, setApplicationsLoading] = useState(true)
  const [subscriptionsLoading, setSubscriptionsLoading] = useState(true)

  // Fetch join applications and newsletter subscriptions
  const fetchApplications = async () => {
    try {
      const { data, error } = await supabase
        .from('join_applications')
        .select('*')
        .order('created_at', { ascending: false })
      
      if (error) throw error
      setJoinApplications(data || [])
    } catch (error) {
      console.error('Error fetching applications:', error)
    } finally {
      setApplicationsLoading(false)
    }
  }

  const fetchSubscriptions = async () => {
    try {
      const { data, error } = await supabase
        .from('newsletter_subscriptions')
        .select('*')
        .order('subscribed_at', { ascending: false })
      
      if (error) throw error
      setNewsletterSubscriptions(data || [])
    } catch (error) {
      console.error('Error fetching subscriptions:', error)
    } finally {
      setSubscriptionsLoading(false)
    }
  }

  // Load data on component mount
  React.useEffect(() => {
    fetchApplications()
    fetchSubscriptions()
  }, [])
  
  // Form states
  const [isAddingArticle, setIsAddingArticle] = useState(false)
  const [isAddingTool, setIsAddingTool] = useState(false)
  const [isAddingVideo, setIsAddingVideo] = useState(false)
  const [isAddingNews, setIsAddingNews] = useState(false)
  const [editingItem, setEditingItem] = useState<any>(null)

  // Handle form submissions
  const handleAddArticle = async (formData: FormData) => {
    const articleData = {
      title: formData.get('title') as string,
      title_ar: formData.get('title_ar') as string,
      content: formData.get('content') as string,
      content_ar: formData.get('content_ar') as string,
      excerpt: formData.get('excerpt') as string,
      excerpt_ar: formData.get('excerpt_ar') as string,
      author: formData.get('author') as string,
      category: formData.get('category') as string,
      image: formData.get('image') as string,
      published: formData.get('published') === 'on'
    }
    
    await addArticle(articleData)
    setIsAddingArticle(false)
  }

  const handleAddTool = async (formData: FormData) => {
    const toolData = {
      name: formData.get('name') as string,
      name_ar: formData.get('name_ar') as string,
      description: formData.get('description') as string,
      description_ar: formData.get('description_ar') as string,
      category: formData.get('category') as string,
      website: formData.get('website') as string,
      pricing: formData.get('pricing') as 'Free' | 'Paid' | 'Freemium',
      arabic_support: formData.get('arabic_support') === 'on',
      rating: parseFloat(formData.get('rating') as string) || 0,
      image: formData.get('image') as string,
      featured: formData.get('featured') === 'on'
    }
    
    await addTool(toolData)
    setIsAddingTool(false)
  }

  const handleAddVideo = async (formData: FormData) => {
    const videoData = {
      title: formData.get('title') as string,
      title_ar: formData.get('title_ar') as string,
      description: formData.get('description') as string,
      description_ar: formData.get('description_ar') as string,
      youtube_url: formData.get('youtube_url') as string,
      thumbnail: formData.get('thumbnail') as string,
      duration: formData.get('duration') as string,
      category: formData.get('category') as string,
      published: formData.get('published') === 'on'
    }
    
    await addVideo(videoData)
    setIsAddingVideo(false)
  }

  const handleAddNews = async (formData: FormData) => {
    const newsData = {
      title: formData.get('title') as string,
      title_ar: formData.get('title_ar') as string,
      content: formData.get('content') as string,
      content_ar: formData.get('content_ar') as string,
      source: formData.get('source') as string,
      category: formData.get('category') as string || 'General',
      url: formData.get('url') as string,
      image: formData.get('image') as string,
      published: formData.get('published') === 'on'
    }
    
    await addNews(newsData)
    setIsAddingNews(false)
  }

  const statsCards = [
    {
      title: language === 'ar' ? 'إجمالي المقالات' : 'Total Articles',
      value: articles.length,
      icon: FileText,
      color: 'text-blue-600'
    },
    {
      title: language === 'ar' ? 'أدوات الذكاء الاصطناعي' : 'AI Tools',
      value: tools.length,
      icon: Wrench,
      color: 'text-green-600'
    },
    {
      title: language === 'ar' ? 'الفيديوهات' : 'Videos',
      value: videos.length,
      icon: Video,
      color: 'text-purple-600'
    },
    {
      title: language === 'ar' ? 'الأخبار' : 'News',
      value: news.length,
      icon: Newspaper,
      color: 'text-orange-600'
    }
  ]

  return (
    <div className="min-h-screen bg-background" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold gradient-text">
              {language === 'ar' ? 'لوحة التحكم' : 'Admin Dashboard'}
            </h1>
            <p className="text-muted-foreground">
              {language === 'ar' ? 'إدارة محتوى منصة AI HUB' : 'Manage AI HUB platform content'}
            </p>
          </div>
        </div>

        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
          <TabsList className="grid w-full grid-cols-7 mb-8">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              {language === 'ar' ? 'نظرة عامة' : 'Overview'}
            </TabsTrigger>
            <TabsTrigger value="articles" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              {language === 'ar' ? 'المقالات' : 'Articles'}
            </TabsTrigger>
            <TabsTrigger value="tools" className="flex items-center gap-2">
              <Wrench className="w-4 h-4" />
              {language === 'ar' ? 'الأدوات' : 'Tools'}
            </TabsTrigger>
            <TabsTrigger value="videos" className="flex items-center gap-2">
              <Video className="w-4 h-4" />
              {language === 'ar' ? 'الفيديوهات' : 'Videos'}
            </TabsTrigger>
            <TabsTrigger value="news" className="flex items-center gap-2">
              <Newspaper className="w-4 h-4" />
              {language === 'ar' ? 'الأخبار' : 'News'}
            </TabsTrigger>
            <TabsTrigger value="applications" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              {language === 'ar' ? 'طلبات الانضمام' : 'Applications'}
            </TabsTrigger>
            <TabsTrigger value="newsletter" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              {language === 'ar' ? 'القائمة البريدية' : 'Newsletter'}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {statsCards.map((card, index) => (
                <Card key={index} className="ai-card">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground mb-2">{card.title}</p>
                        <p className="text-3xl font-bold">{card.value}</p>
                      </div>
                      <card.icon className={`w-8 h-8 ${card.color}`} />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="ai-card">
                <CardHeader>
                  <CardTitle>
                    {language === 'ar' ? 'المقالات الأخيرة' : 'Recent Articles'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {articlesLoading ? (
                    <div className="flex justify-center p-4">
                      <Loader2 className="w-6 h-6 animate-spin" />
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {articles.slice(0, 5).map((article) => (
                        <div key={article.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                          <div className="space-y-1">
                            <h4 className="font-medium text-sm">
                              {language === 'ar' ? article.title_ar : article.title}
                            </h4>
                            <p className="text-xs text-muted-foreground">{article.author}</p>
                          </div>
                          <Badge variant={article.published ? 'default' : 'secondary'}>
                            {language === 'ar' 
                              ? (article.published ? 'منشور' : 'مسودة')
                              : (article.published ? 'Published' : 'Draft')
                            }
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="ai-card">
                <CardHeader>
                  <CardTitle>
                    {language === 'ar' ? 'الأدوات المميزة' : 'Featured Tools'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {toolsLoading ? (
                    <div className="flex justify-center p-4">
                      <Loader2 className="w-6 h-6 animate-spin" />
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {tools.filter(tool => tool.featured).slice(0, 5).map((tool) => (
                        <div key={tool.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                          <div className="space-y-1">
                            <h4 className="font-medium text-sm">
                              {language === 'ar' ? tool.name_ar : tool.name}
                            </h4>
                            <p className="text-xs text-muted-foreground">{tool.category}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">{tool.pricing}</Badge>
                            <span className="text-sm">★ {tool.rating}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="articles" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-foreground">
                {language === 'ar' ? 'إدارة المقالات' : 'Manage Articles'}
              </h2>
              <Dialog open={isAddingArticle} onOpenChange={setIsAddingArticle}>
                <DialogTrigger asChild>
                  <Button className="bg-primary hover:bg-primary/90">
                    <Plus className="w-4 h-4 mr-2" />
                    {language === 'ar' ? 'إضافة مقال' : 'Add Article'}
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>{language === 'ar' ? 'إضافة مقال جديد' : 'Add New Article'}</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={(e) => {
                    e.preventDefault()
                    const formData = new FormData(e.currentTarget)
                    handleAddArticle(formData)
                  }} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="title">Title (English)</Label>
                        <Input id="title" name="title" required />
                      </div>
                      <div>
                        <Label htmlFor="title_ar">العنوان (عربي)</Label>
                        <Input id="title_ar" name="title_ar" required />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="excerpt">Excerpt (English)</Label>
                        <Textarea id="excerpt" name="excerpt" rows={3} />
                      </div>
                      <div>
                        <Label htmlFor="excerpt_ar">المقتطف (عربي)</Label>
                        <Textarea id="excerpt_ar" name="excerpt_ar" rows={3} />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="content">Content (English)</Label>
                        <Textarea id="content" name="content" rows={6} />
                      </div>
                      <div>
                        <Label htmlFor="content_ar">المحتوى (عربي)</Label>
                        <Textarea id="content_ar" name="content_ar" rows={6} />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <Label htmlFor="author">Author</Label>
                        <Input id="author" name="author" defaultValue="Nabil Mosali" />
                      </div>
                      <div>
                        <Label htmlFor="category">Category</Label>
                        <Select name="category">
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="AI Models">AI Models</SelectItem>
                            <SelectItem value="Tools">Tools</SelectItem>
                            <SelectItem value="News">News</SelectItem>
                            <SelectItem value="Tutorials">Tutorials</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="image">Image URL</Label>
                        <Input id="image" name="image" type="url" />
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch id="published" name="published" />
                      <Label htmlFor="published">Publish immediately</Label>
                    </div>
                    <DialogFooter>
                      <Button type="button" variant="outline" onClick={() => setIsAddingArticle(false)}>
                        Cancel
                      </Button>
                      <Button type="submit">Add Article</Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <div className="flex items-center space-x-2 space-x-reverse">
              <Search className="w-4 h-4 text-muted-foreground" />
              <Input
                placeholder={language === 'ar' ? 'البحث في المقالات...' : 'Search articles...'}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-sm"
              />
            </div>

            <div className="grid gap-4">
              {articlesLoading ? (
                <div className="flex justify-center p-8">
                  <Loader2 className="w-8 h-8 animate-spin" />
                </div>
              ) : (
                articles.filter(article => 
                  article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  article.title_ar.includes(searchTerm)
                ).map((article) => (
                  <Card key={article.id} className="border border-border/50">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start">
                        <div className="space-y-2">
                          <h3 className="font-semibold text-foreground">
                            {language === 'ar' ? article.title_ar : article.title}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {language === 'ar' ? article.excerpt_ar : article.excerpt}
                          </p>
                          <div className="flex items-center space-x-2 space-x-reverse">
                            <Badge variant={article.published ? 'default' : 'secondary'}>
                              {language === 'ar' 
                                ? (article.published ? 'منشور' : 'مسودة')
                                : (article.published ? 'Published' : 'Draft')
                              }
                            </Badge>
                            <span className="text-sm text-muted-foreground">{article.category}</span>
                            <span className="text-sm text-muted-foreground">{article.author}</span>
                          </div>
                        </div>
                        <div className="flex space-x-2 space-x-reverse">
                          <Button variant="outline" size="sm" onClick={() => setEditingItem(article)}>
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="text-destructive hover:text-destructive"
                            onClick={() => deleteArticle(article.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="tools" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-foreground">
                {language === 'ar' ? 'إدارة أدوات الذكاء الاصطناعي' : 'Manage AI Tools'}
              </h2>
              <Dialog open={isAddingTool} onOpenChange={setIsAddingTool}>
                <DialogTrigger asChild>
                  <Button className="bg-primary hover:bg-primary/90">
                    <Plus className="w-4 h-4 mr-2" />
                    {language === 'ar' ? 'إضافة أداة' : 'Add Tool'}
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>{language === 'ar' ? 'إضافة أداة جديدة' : 'Add New Tool'}</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={(e) => {
                    e.preventDefault()
                    const formData = new FormData(e.currentTarget)
                    handleAddTool(formData)
                  }} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="name">Name (English)</Label>
                        <Input id="name" name="name" required />
                      </div>
                      <div>
                        <Label htmlFor="name_ar">الاسم (عربي)</Label>
                        <Input id="name_ar" name="name_ar" required />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="description">Description (English)</Label>
                        <Textarea id="description" name="description" rows={3} />
                      </div>
                      <div>
                        <Label htmlFor="description_ar">الوصف (عربي)</Label>
                        <Textarea id="description_ar" name="description_ar" rows={3} />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <Label htmlFor="category">Category</Label>
                        <Select name="category">
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Text Generation">Text Generation</SelectItem>
                            <SelectItem value="Image Generation">Image Generation</SelectItem>
                            <SelectItem value="Video Generation">Video Generation</SelectItem>
                            <SelectItem value="Audio Generation">Audio Generation</SelectItem>
                            <SelectItem value="Code Generation">Code Generation</SelectItem>
                            <SelectItem value="Data Analysis">Data Analysis</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="pricing">Pricing</Label>
                        <Select name="pricing">
                          <SelectTrigger>
                            <SelectValue placeholder="Select pricing" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Free">Free</SelectItem>
                            <SelectItem value="Paid">Paid</SelectItem>
                            <SelectItem value="Freemium">Freemium</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="rating">Rating (1-5)</Label>
                        <Input id="rating" name="rating" type="number" min="1" max="5" step="0.1" />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="website">Website URL</Label>
                        <Input id="website" name="website" type="url" />
                      </div>
                      <div>
                        <Label htmlFor="image">Image URL</Label>
                        <Input id="image" name="image" type="url" />
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-2">
                        <Switch id="arabic_support" name="arabic_support" />
                        <Label htmlFor="arabic_support">Arabic Support</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch id="featured" name="featured" />
                        <Label htmlFor="featured">Featured Tool</Label>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button type="button" variant="outline" onClick={() => setIsAddingTool(false)}>
                        Cancel
                      </Button>
                      <Button type="submit">Add Tool</Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid gap-4">
              {toolsLoading ? (
                <div className="flex justify-center p-8">
                  <Loader2 className="w-8 h-8 animate-spin" />
                </div>
              ) : (
                tools.map((tool) => (
                  <Card key={tool.id} className="border border-border/50">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start">
                        <div className="space-y-2">
                          <h3 className="font-semibold text-foreground">
                            {language === 'ar' ? tool.name_ar : tool.name}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {language === 'ar' ? tool.description_ar : tool.description}
                          </p>
                          <div className="flex items-center space-x-2 space-x-reverse">
                            <Badge>{tool.category}</Badge>
                            <Badge variant="outline">{tool.pricing}</Badge>
                            <span className="text-sm text-muted-foreground">★ {tool.rating}</span>
                            {tool.arabic_support && <Badge variant="secondary">Arabic</Badge>}
                            {tool.featured && <Badge className="bg-yellow-500">Featured</Badge>}
                          </div>
                        </div>
                        <div className="flex space-x-2 space-x-reverse">
                          <Button variant="outline" size="sm" onClick={() => setEditingItem(tool)}>
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="text-destructive hover:text-destructive"
                            onClick={() => deleteTool(tool.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="videos" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-foreground">
                {language === 'ar' ? 'إدارة الفيديوهات' : 'Manage Videos'}
              </h2>
              <Dialog open={isAddingVideo} onOpenChange={setIsAddingVideo}>
                <DialogTrigger asChild>
                  <Button className="bg-primary hover:bg-primary/90">
                    <Plus className="w-4 h-4 mr-2" />
                    {language === 'ar' ? 'إضافة فيديو' : 'Add Video'}
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>{language === 'ar' ? 'إضافة فيديو جديد' : 'Add New Video'}</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={(e) => {
                    e.preventDefault()
                    const formData = new FormData(e.currentTarget)
                    handleAddVideo(formData)
                  }} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="title">Title (English)</Label>
                        <Input id="title" name="title" required />
                      </div>
                      <div>
                        <Label htmlFor="title_ar">العنوان (عربي)</Label>
                        <Input id="title_ar" name="title_ar" required />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="description">Description (English)</Label>
                        <Textarea id="description" name="description" rows={3} />
                      </div>
                      <div>
                        <Label htmlFor="description_ar">الوصف (عربي)</Label>
                        <Textarea id="description_ar" name="description_ar" rows={3} />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <Label htmlFor="youtube_url">YouTube URL</Label>
                        <Input id="youtube_url" name="youtube_url" type="url" required />
                      </div>
                      <div>
                        <Label htmlFor="duration">Duration</Label>
                        <Input id="duration" name="duration" placeholder="10:30" />
                      </div>
                      <div>
                        <Label htmlFor="category">Category</Label>
                        <Select name="category">
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Tutorials">Tutorials</SelectItem>
                            <SelectItem value="Reviews">Reviews</SelectItem>
                            <SelectItem value="News">News</SelectItem>
                            <SelectItem value="Demos">Demos</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="thumbnail">Thumbnail URL</Label>
                      <Input id="thumbnail" name="thumbnail" type="url" />
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch id="published" name="published" />
                      <Label htmlFor="published">Publish immediately</Label>
                    </div>
                    <DialogFooter>
                      <Button type="button" variant="outline" onClick={() => setIsAddingVideo(false)}>
                        Cancel
                      </Button>
                      <Button type="submit">Add Video</Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid gap-4">
              {videosLoading ? (
                <div className="flex justify-center p-8">
                  <Loader2 className="w-8 h-8 animate-spin" />
                </div>
              ) : (
                videos.map((video) => (
                  <Card key={video.id} className="border border-border/50">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start">
                        <div className="space-y-2">
                          <h3 className="font-semibold text-foreground">
                            {language === 'ar' ? video.title_ar : video.title}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {language === 'ar' ? video.description_ar : video.description}
                          </p>
                          <div className="flex items-center space-x-2 space-x-reverse">
                            <Badge variant={video.published ? 'default' : 'secondary'}>
                              {language === 'ar' 
                                ? (video.published ? 'منشور' : 'مسودة')
                                : (video.published ? 'Published' : 'Draft')
                              }
                            </Badge>
                            <span className="text-sm text-muted-foreground">{video.duration}</span>
                            <span className="text-sm text-muted-foreground">{video.category}</span>
                          </div>
                        </div>
                        <div className="flex space-x-2 space-x-reverse">
                          <Button variant="outline" size="sm" onClick={() => setEditingItem(video)}>
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="text-destructive hover:text-destructive"
                            onClick={() => deleteVideo(video.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="news" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-foreground">
                {language === 'ar' ? 'إدارة الأخبار' : 'Manage News'}
              </h2>
              <Dialog open={isAddingNews} onOpenChange={setIsAddingNews}>
                <DialogTrigger asChild>
                  <Button className="bg-primary hover:bg-primary/90">
                    <Plus className="w-4 h-4 mr-2" />
                    {language === 'ar' ? 'إضافة خبر' : 'Add News'}
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>{language === 'ar' ? 'إضافة خبر جديد' : 'Add New News'}</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={(e) => {
                    e.preventDefault()
                    const formData = new FormData(e.currentTarget)
                    handleAddNews(formData)
                  }} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="title">Title (English)</Label>
                        <Input id="title" name="title" required />
                      </div>
                      <div>
                        <Label htmlFor="title_ar">العنوان (عربي)</Label>
                        <Input id="title_ar" name="title_ar" required />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="content">Content (English)</Label>
                        <Textarea id="content" name="content" rows={6} />
                      </div>
                      <div>
                        <Label htmlFor="content_ar">المحتوى (عربي)</Label>
                        <Textarea id="content_ar" name="content_ar" rows={6} />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="source">Source</Label>
                        <Input id="source" name="source" />
                      </div>
                      <div>
                        <Label htmlFor="url">Source URL</Label>
                        <Input id="url" name="url" type="url" />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="image">Image URL</Label>
                      <Input id="image" name="image" type="url" />
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch id="published" name="published" />
                      <Label htmlFor="published">Publish immediately</Label>
                    </div>
                    <DialogFooter>
                      <Button type="button" variant="outline" onClick={() => setIsAddingNews(false)}>
                        Cancel
                      </Button>
                      <Button type="submit">Add News</Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid gap-4">
              {newsLoading ? (
                <div className="flex justify-center p-8">
                  <Loader2 className="w-8 h-8 animate-spin" />
                </div>
              ) : (
                news.map((item) => (
                  <Card key={item.id} className="border border-border/50">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start">
                        <div className="space-y-2">
                          <h3 className="font-semibold text-foreground">
                            {language === 'ar' ? item.title_ar : item.title}
                          </h3>
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {language === 'ar' ? item.content_ar : item.content}
                          </p>
                          <div className="flex items-center space-x-2 space-x-reverse">
                            <Badge variant={item.published ? 'default' : 'secondary'}>
                              {language === 'ar' 
                                ? (item.published ? 'منشور' : 'مسودة')
                                : (item.published ? 'Published' : 'Draft')
                              }
                            </Badge>
                            <span className="text-sm text-muted-foreground">{item.source}</span>
                          </div>
                        </div>
                        <div className="flex space-x-2 space-x-reverse">
                          <Button variant="outline" size="sm" onClick={() => setEditingItem(item)}>
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="text-destructive hover:text-destructive"
                            onClick={() => deleteNews(item.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="applications" className="space-y-6">
            <h2 className="text-2xl font-bold text-foreground">
              {language === 'ar' ? 'طلبات الانضمام' : 'Join Applications'}
            </h2>
            <div className="grid gap-4">
              {applicationsLoading ? (
                <div className="flex justify-center p-8">
                  <Loader2 className="w-8 h-8 animate-spin" />
                </div>
              ) : (
                joinApplications.map((app) => (
                  <Card key={app.id} className="border border-border/50">
                    <CardContent className="p-6">
                      <div className="space-y-2">
                        <h3 className="font-semibold">{app.full_name}</h3>
                        <p className="text-sm text-muted-foreground">{app.email} | {app.role}</p>
                        <Badge variant={app.status === 'pending' ? 'secondary' : 'default'}>
                          {app.status}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="newsletter" className="space-y-6">
            <h2 className="text-2xl font-bold text-foreground">
              {language === 'ar' ? 'القائمة البريدية' : 'Newsletter Subscriptions'}
            </h2>
            <div className="grid gap-4">
              {subscriptionsLoading ? (
                <div className="flex justify-center p-8">
                  <Loader2 className="w-8 h-8 animate-spin" />
                </div>
              ) : (
                newsletterSubscriptions.map((sub) => (
                  <Card key={sub.id} className="border border-border/50">
                    <CardContent className="p-6">
                      <div className="space-y-2">
                        <h3 className="font-semibold">{sub.name || 'غير محدد'}</h3>
                        <p className="text-sm text-muted-foreground">{sub.email}</p>
                        <Badge variant={sub.is_active ? 'default' : 'secondary'}>
                          {sub.is_active ? 'نشط' : 'غير نشط'}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}