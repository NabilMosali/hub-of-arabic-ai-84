import React, { useState } from 'react';
import { ExternalLink, Star, Crown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';

// Helper function to get domain from URL
const getDomain = (url: string) => {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
};

// Known tool logos for popular AI tools
const toolLogos: Record<string, string> = {
  // Major AI Tools
  'ChatGPT': 'https://upload.wikimedia.org/wikipedia/commons/0/04/ChatGPT_logo.svg',
  'Claude': 'https://upload.wikimedia.org/wikipedia/commons/5/51/Anthropic_logo.svg',
  'Gemini': 'https://upload.wikimedia.org/wikipedia/commons/8/8a/Google_Gemini_logo.svg',
  'Midjourney': 'https://upload.wikimedia.org/wikipedia/commons/e/e6/Midjourney_Emblem.png',
  'DALL-E': 'https://upload.wikimedia.org/wikipedia/commons/0/04/ChatGPT_logo.svg',
  'Sora': 'https://upload.wikimedia.org/wikipedia/commons/0/04/ChatGPT_logo.svg',
  
  // Productivity & Writing
  'Notion AI': 'https://upload.wikimedia.org/wikipedia/commons/4/45/Notion_app_logo.png',
  'Grammarly': 'https://static.grammarly.com/assets/files/efe57d016d9efff36da7884c193b646b/favicon.ico',
  'GrammarlyGO': 'https://static.grammarly.com/assets/files/efe57d016d9efff36da7884c193b646b/favicon.ico',
  'Jasper': 'https://www.jasper.ai/favicon.ico',
  'Copy.ai': 'https://www.copy.ai/favicon.ico',
  'Writesonic': 'https://writesonic.com/favicon.ico',
  'Rytr': 'https://rytr.me/favicon.ico',
  'QuillBot': 'https://quillbot.com/favicon.ico',
  
  // Code & Development
  'GitHub Copilot': 'https://github.githubassets.com/favicons/favicon.svg',
  'Replit AI': 'https://replit.com/public/icons/favicon-196.png',
  'Tabnine': 'https://www.tabnine.com/favicon.ico',
  'Codeium': 'https://codeium.com/favicon.ico',
  'Cursor': 'https://cursor.sh/favicon.ico',
  
  // Design & Image
  'Figma AI': 'https://static.figma.com/app/icon/1/favicon.ico',
  'Canva': 'https://static.canva.com/static/images/favicon.ico',
  'Remove.bg': 'https://www.remove.bg/favicon.ico',
  'Leonardo AI': 'https://leonardo.ai/favicon.ico',
  'Stable Diffusion': 'https://stability.ai/favicon.ico',
  'Adobe Firefly': 'https://www.adobe.com/favicon.ico',
  
  // Search & Research
  'Perplexity AI': 'https://www.perplexity.ai/favicon.ico',
  'You.com': 'https://you.com/favicon.ico',
  'Phind': 'https://www.phind.com/favicon.ico',
  'SciSpace': 'https://scispace.com/favicon.ico',
  
  // Voice & Audio
  'ElevenLabs': 'https://elevenlabs.io/favicon.ico',
  'Murf AI': 'https://murf.ai/favicon.ico',
  'Descript': 'https://www.descript.com/favicon.ico',
  'Auphonic': 'https://auphonic.com/favicon.ico',
  
  // Video
  'Runway': 'https://runwayml.com/favicon.ico',
  'Synthesia': 'https://www.synthesia.io/favicon.ico',
  'HeyGen': 'https://www.heygen.com/favicon.ico',
  'Pika': 'https://pika.art/favicon.ico',
  
  // Chatbots & Assistants
  'Character.AI': 'https://character.ai/favicon.ico',
  'Pi': 'https://pi.ai/favicon.ico',
  'Poe': 'https://poe.com/favicon.ico',
  'Chai': 'https://chai.ml/favicon.ico',
  'MyShell': 'https://myshell.ai/favicon.ico',
  
  // Business & Marketing
  'HubSpot AI': 'https://www.hubspot.com/favicon.ico',
  'Salesforce Einstein': 'https://www.salesforce.com/favicon.ico',
  'Drift': 'https://www.drift.com/favicon.ico',
  
  // Other Popular Tools
  'Nanonets': 'https://nanonets.com/favicon.ico',
  'WeWeb': 'https://www.weweb.io/favicon.ico',
  'Zapier AI': 'https://zapier.com/favicon.ico',
  'Make': 'https://www.make.com/favicon.ico',
  'n8n': 'https://n8n.io/favicon.ico',
};

// Helper to guess domain from tool name
const guessToolDomain = (name: string): string => {
  const lowerName = name.toLowerCase().replace(/\s+/g, '');
  // Common patterns
  const domainGuesses = [
    `${lowerName}.com`,
    `${lowerName}.ai`,
    `${lowerName}.io`,
    `www.${lowerName}.com`,
  ];
  return domainGuesses[0];
};

// Component to handle tool image with multiple fallbacks
const ToolImage: React.FC<{ tool: { name: string; website: string; logo?: string; image?: string } }> = ({ tool }) => {
  const [imageIndex, setImageIndex] = useState(0);
  const rawDomain = getDomain(tool.website);
  
  // If domain is aitoolsbot.com, try to guess the real domain from tool name
  const isInvalidDomain = rawDomain.includes('aitoolsbot');
  const domain = isInvalidDomain ? guessToolDomain(tool.name) : rawDomain;
  
  // Check for known logo first
  const knownLogo = toolLogos[tool.name];
  
  // Build image sources array, prioritizing known logos
  const imageSources = [
    ...(knownLogo ? [knownLogo] : []),
    ...(tool.logo && tool.logo.startsWith('http') && !tool.logo.startsWith('data:') && !tool.logo.includes('aitoolsbot') ? [tool.logo] : []),
    ...(tool.image && tool.image.startsWith('http') && !tool.image.startsWith('data:') && !tool.image.includes('aitoolsbot') ? [tool.image] : []),
    `https://logo.clearbit.com/${domain}`,
    `https://www.google.com/s2/favicons?domain=${domain}&sz=256`,
    `https://icons.duckduckgo.com/ip3/${domain}.ico`,
    `https://api.faviconkit.com/${domain}/256`,
    // Also try .ai and .io domains as fallback
    ...(isInvalidDomain ? [
      `https://logo.clearbit.com/${tool.name.toLowerCase().replace(/\s+/g, '')}.ai`,
      `https://logo.clearbit.com/${tool.name.toLowerCase().replace(/\s+/g, '')}.io`,
      `https://www.google.com/s2/favicons?domain=${tool.name.toLowerCase().replace(/\s+/g, '')}.ai&sz=256`,
      `https://www.google.com/s2/favicons?domain=${tool.name.toLowerCase().replace(/\s+/g, '')}.io&sz=256`,
    ] : []),
  ];

  const handleError = () => {
    if (imageIndex < imageSources.length - 1) {
      setImageIndex(prev => prev + 1);
    }
  };

  if (imageIndex >= imageSources.length || imageSources.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-primary via-accent to-secondary flex items-center justify-center shadow-lg">
          <span className="text-white font-bold text-2xl">{tool.name.charAt(0).toUpperCase()}</span>
        </div>
      </div>
    );
  }

  return (
    <img
      src={imageSources[imageIndex]}
      alt={`${tool.name} logo`}
      className="w-full h-full object-contain p-4 group-hover:scale-110 transition-transform duration-300"
      loading="lazy"
      onError={handleError}
    />
  );
};

interface AITool {
  id: string;
  name: string;
  description: string;
  category: string;
  pricing: 'free' | 'paid' | 'freemium' | string;
  website: string;
  logo?: string;
  image?: string;
  rating?: number;
  users?: string;
  supportedLanguages?: string[];
  features?: string[];
  country?: string;
  addedDate?: string;
  featured?: boolean;
}

interface AIToolCardProps {
  tool: AITool;
  featured?: boolean;
}

const AIToolCard: React.FC<AIToolCardProps> = ({ tool, featured = false }) => {
  const { t, isRTL } = useLanguage();

  const getPricingLabel = (pricing: string) => {
    const p = pricing.toLowerCase();
    if (p.includes('free') && p.includes('paid')) return isRTL ? 'مجاني + مدفوع' : 'Freemium';
    if (p.includes('freemium')) return isRTL ? 'مجاني + مدفوع' : 'Freemium';
    if (p === 'free' || p.includes('مجاني')) return isRTL ? 'مجاني' : 'Free';
    if (p === 'paid' || p.includes('مدفوع')) return isRTL ? 'مدفوع' : 'Paid';
    if (p.includes('trial') || p.includes('تجربة')) return isRTL ? 'تجربة مجانية' : 'Free Trial';
    return pricing;
  };

  const getPricingColor = (pricing: string) => {
    const p = pricing.toLowerCase();
    if (p.includes('free') && !p.includes('paid') && !p.includes('freemium') && !p.includes('trial')) {
      return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
    }
    if (p.includes('freemium') || (p.includes('free') && p.includes('paid'))) {
      return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
    }
    if (p.includes('paid')) {
      return 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400';
    }
    if (p.includes('trial')) {
      return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400';
    }
    return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300';
  };

  const isFeatured = featured || tool.featured;

  return (
    <div className={`group relative bg-card border rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 ${
      isFeatured ? 'border-primary/50 shadow-lg shadow-primary/10' : 'border-border hover:border-primary/30'
    }`}>
      {/* Featured Badge */}
      {isFeatured && (
        <div className="absolute top-3 left-3 rtl:right-3 rtl:left-auto z-10">
          <Badge className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white border-0 shadow-lg">
            <Crown className="h-3 w-3 mr-1 rtl:ml-1 rtl:mr-0" />
            {isRTL ? 'مميز' : 'Featured'}
          </Badge>
        </div>
      )}

      {/* Rating */}
      {tool.rating && (
        <div className="absolute top-3 right-3 rtl:left-3 rtl:right-auto z-10">
          <div className="flex items-center gap-1 bg-background/90 backdrop-blur-sm rounded-lg px-2 py-1 shadow-sm">
            <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
            <span className="text-xs font-semibold">{tool.rating}</span>
          </div>
        </div>
      )}

      {/* Tool Logo */}
      <div className="h-32 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 flex items-center justify-center overflow-hidden">
        <ToolImage tool={tool} />
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Category Badge */}
        <div className="flex justify-center mb-3">
          <Badge variant="secondary" className="text-xs font-medium bg-primary/10 text-primary border-0">
            {tool.category}
          </Badge>
        </div>

        {/* Tool Name - Always in English */}
        <h3 className="font-bold text-lg text-center text-foreground group-hover:text-primary transition-colors mb-2 line-clamp-1" dir="ltr">
          {tool.name}
        </h3>

        {/* Description */}
        <p className="text-muted-foreground text-sm text-center mb-4 line-clamp-2 min-h-[40px]">
          {tool.description || (isRTL ? 'أداة ذكاء اصطناعي متقدمة' : 'Advanced AI tool')}
        </p>

        {/* Pricing Badge */}
        <div className="flex justify-center mb-4">
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getPricingColor(tool.pricing)}`}>
            {getPricingLabel(tool.pricing)}
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 text-xs font-medium hover:bg-primary/5 hover:border-primary/50"
            asChild
          >
            <a
              href={tool.website}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1"
            >
              <span>{isRTL ? 'زيارة' : 'Visit'}</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </Button>
          <Button
            size="sm"
            className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-medium"
            asChild
          >
            <Link to={`/tools/${tool.id}`}>
              {isRTL ? 'التفاصيل' : 'Details'}
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AIToolCard;
