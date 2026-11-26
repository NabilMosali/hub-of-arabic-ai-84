import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { AuthProvider } from "@/contexts/AuthContext";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Index from "./pages/Index";
import AITools from "./pages/AITools";
import Automation from "./pages/Automation";
import AIAgents from "./pages/AIAgents";
import About from "./pages/About";
import Blog from "./pages/Blog";
import News from "./pages/News";
import Videos from "./pages/Videos";
import Models from "./pages/Models";
import Agents from "./pages/Agents";
import Contact from "./pages/Contact";
import Join from "./pages/Join";
import Admin from "./pages/Admin";
import Articles from "./pages/Articles";
import Auth from "./pages/Auth";
import Services from "./pages/Services";
import AIHubServices from "./pages/AIHubServices";
import FreeAIChat from "./pages/FreeAIChat";
import BorihiHub from "./pages/BorihiHub";
import BackgroundRemover from "./pages/services/BackgroundRemover";
import VoiceStudio from "./pages/services/VoiceStudio";
import YoutubeTranscript from "./pages/services/YoutubeTranscript";
import DocumentTools from "./pages/services/DocumentTools";
import BookTranslator from "./pages/services/BookTranslator";
import AgentPage from "./pages/services/AIAgent";
import SkillsStudio from "./pages/services/SkillsStudio";
import UserSettings from "./pages/services/UserSettings";
import Gallery from "./pages/Gallery";
import Portfolio from "./pages/Portfolio";
import Impact2025 from "./pages/Impact2025";
import ProtectedRoute from "./components/ProtectedRoute";
import NotFound from "./pages/NotFound";
import ToolDetails from "./pages/ToolDetails";
import ArticleDetails from "./pages/ArticleDetails";
import NewsDetails from "./pages/NewsDetails";
import CourseDetails from './pages/CourseDetails';
import Courses from "./pages/Courses";
import Categories from "./pages/Categories";
import EngineeringPrompts from "./pages/EngineeringPrompts";
import BusinessSolutions from "./pages/BusinessSolutions";
import PromptServices from "./pages/PromptServices";
import ImageTools from "./pages/ImageTools";
import TextTools from "./pages/TextTools";
import VideoTools from "./pages/VideoTools";
import ProductTools from "./pages/ProductTools";
import PromptMaker from "./pages/PromptMaker";
import SharedPrompt from "./pages/SharedPrompt";
import AIImageStudio from "./pages/AIImageStudio";
import PromptPacks from "./pages/PromptPacks";
import ChatbotDashboard from "./pages/ChatbotDashboard";
import AutomationDashboard from "./pages/AutomationDashboard";
import Announcements from "./pages/Announcements";
import WebsiteAnalyzer from "./pages/WebsiteAnalyzer";
import SocialMediaAnalyzer from "./pages/SocialMediaAnalyzer";
import MediaBuyer from "./pages/MediaBuyer";
import AIAgentsPlatform from "./pages/AIAgentsPlatform";
import SkillsStore from "./pages/SkillsStore";
import WakilHub from "./pages/WakilHub";
import ClaudeGuide from "./pages/ClaudeGuide";
import WebsiteBuilder from "./pages/WebsiteBuilder";
import SkillCategories from "./pages/SkillCategories";
import SkillDetails from "./pages/SkillDetails";
import { SkillCreators, SkillAnalytics, SkillDocs, SkillMCP, SkillsNav } from "./pages/SkillsHubPages";
import ChatAssistant from "./components/common/ChatAssistant";
import WhatsAppButton from "./components/common/WhatsAppButton";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <LanguageProvider>
        <AuthProvider>
          <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <div className="min-h-screen flex flex-col overflow-x-hidden w-full max-w-full">
              <Header />
              <main className="flex-1 overflow-x-hidden">
                <Routes>
                  <Route path="/" element={<Index />} />
                  <Route path="/tools" element={<AITools />} />
                  <Route path="/categories" element={<Categories />} />
                  <Route path="/automation" element={<Automation />} />
                  <Route path="/ai-agents" element={<AIAgents />} />
                  <Route path="/blog" element={<Blog />} />
                  <Route path="/articles" element={<Articles />} />
                  <Route path="/news" element={<News />} />
                  <Route path="/videos" element={<Videos />} />
                  <Route path="/models" element={<Models />} />
                  <Route path="/agents" element={<Agents />} />
                  <Route path="/services" element={<Services />} />
                  <Route path="/services/ai-hub-services" element={<AIHubServices />} />
                  <Route path="/services/free-ai-chat" element={<FreeAIChat />} />
                  <Route path="/services/ai-services-hub" element={<BorihiHub />} />
                  <Route path="/services/background-remover" element={<BackgroundRemover />} />
                  <Route path="/services/voice-studio" element={<VoiceStudio />} />
                  <Route path="/services/youtube-transcript" element={<YoutubeTranscript />} />
                  <Route path="/services/document-tools" element={<DocumentTools />} />
                  <Route path="/services/book-translator" element={<BookTranslator />} />
                  <Route path="/services/ai-agent" element={<AgentPage />} />
                  <Route path="/services/skills-studio" element={<SkillsStudio />} />
                  <Route path="/services/user-settings" element={<UserSettings />} />
                  <Route path="/gallery" element={<Gallery />} />
                  <Route path="/portfolio" element={<Portfolio />} />
                  <Route path="/impact-2025" element={<Impact2025 />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/courses" element={<Courses />} />
                  <Route path="/courses/:id" element={<CourseDetails />} />
                  <Route path="/announcements" element={<Announcements />} />
                  <Route path="/prompts" element={<EngineeringPrompts />} />
                  <Route path="/prompt-services" element={<PromptServices />} />
                  <Route path="/image-tools" element={<ImageTools />} />
                  <Route path="/text-tools" element={<TextTools />} />
                  <Route path="/video-tools" element={<VideoTools />} />
                  <Route path="/product-tools" element={<ProductTools />} />
                  <Route path="/prompt-maker" element={<PromptMaker />} />
                  <Route path="/prompt-packs" element={<PromptPacks />} />
                  <Route path="/shared/:shareId" element={<SharedPrompt />} />
                  <Route path="/image-studio" element={<AIImageStudio />} />
                  <Route path="/solutions" element={<BusinessSolutions />} />
                  <Route path="/website-analyzer" element={<WebsiteAnalyzer />} />
                  <Route path="/social-media-analyzer" element={<SocialMediaAnalyzer />} />
                  <Route path="/media-buyer" element={<MediaBuyer />} />
                  <Route path="/ai-agents-platform" element={<AIAgentsPlatform />} />
                  <Route path="/chatbot-dashboard" element={<ChatbotDashboard />} />
                  <Route path="/automation-dashboard" element={<AutomationDashboard />} />
<Route path="/skills-store" element={<SkillsStore />} />
                  <Route path="/wakil" element={<WakilHub />} />
                  <Route path="/claude" element={<ClaudeGuide />} />
                  <Route path="/website-builder" element={<WebsiteBuilder />} />
                  <Route path="/skills-store/categories" element={<SkillCategories />} />
                  <Route path="/skills-store/occupations" element={<SkillCategories />} />
                  <Route path="/skills-store/creators" element={<SkillCreators />} />
                  <Route path="/skills-store/analytics" element={<SkillAnalytics />} />
                  <Route path="/skills-store/docs" element={<SkillDocs />} />
                  <Route path="/skills-store/mcp" element={<SkillMCP />} />
                  <Route path="/skills-store/:id" element={<SkillDetails />} />
                  <Route path="/join" element={<Join />} />
                  <Route path="/auth" element={<Auth />} />
                  <Route path="/control-hub-2024" element={
                    <ProtectedRoute requireAdmin={true} allowModerator={true}>
                      <Admin />
                    </ProtectedRoute>
                  } />
                  <Route path="/tools/:id" element={<ToolDetails />} />
                  <Route path="/articles/:id" element={<ArticleDetails />} />
                  <Route path="/blog/:id" element={<ArticleDetails />} />
                  <Route path="/news/:id" element={<NewsDetails />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </main>
              <Footer />
            </div>
            <ChatAssistant />
            <WhatsAppButton />
          </BrowserRouter>
          </TooltipProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
