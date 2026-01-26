import React from 'react';
import { cn } from '@/lib/utils';

interface FormattedContentProps {
  content: string;
  className?: string;
  isRTL?: boolean;
}

// تنظيف المحتوى من النصوص غير المطلوبة حسب اللغة
const cleanContentByLanguage = (content: string, isRTL: boolean): string => {
  if (!content) return '';
  
  // إزالة روابط الصور markdown
  let cleaned = content.replace(/!\[[^\]]*\]\([^)]+\)/g, '');
  
  // إزالة روابط markdown الفارغة
  cleaned = cleaned.replace(/\[[^\]]*\]\([^)]+\)/g, (match) => {
    const textMatch = match.match(/\[([^\]]*)\]/);
    return textMatch ? textMatch[1] : '';
  });
  
  if (isRTL) {
    // للغة العربية: احتفظ فقط بالنصوص العربية
    // إزالة السطور التي تبدأ بنص إنجليزي طويل (أكثر من 20 حرف متتالي بدون عربي)
    const lines = cleaned.split('\n');
    const arabicLines = lines.filter(line => {
      const trimmed = line.trim();
      if (!trimmed) return true; // احتفظ بالأسطر الفارغة
      // احتفظ بالسطر إذا كان يحتوي على نص عربي
      return /[\u0600-\u06FF]/.test(trimmed);
    });
    cleaned = arabicLines.join('\n');
  } else {
    // للغة الإنجليزية: احتفظ فقط بالنصوص الإنجليزية
    const lines = cleaned.split('\n');
    const englishLines = lines.filter(line => {
      const trimmed = line.trim();
      if (!trimmed) return true; // احتفظ بالأسطر الفارغة
      // إزالة السطور العربية البحتة
      const hasArabic = /[\u0600-\u06FF]/.test(trimmed);
      const hasLatin = /[a-zA-Z]{3,}/.test(trimmed);
      // احتفظ بالسطر إذا كان يحتوي على نص إنجليزي أو لا يحتوي على عربي
      return hasLatin || !hasArabic;
    });
    cleaned = englishLines.join('\n');
  }
  
  // تنظيف الأسطر الفارغة المتكررة
  cleaned = cleaned.replace(/\n{3,}/g, '\n\n').trim();
  
  return cleaned;
};

// تحويل النص العادي إلى HTML منسق باحترافية
const formatContent = (content: string): string => {
  if (!content) return '';
  
  // إذا كان المحتوى يحتوي بالفعل على HTML، نظفه وحسّنه
  if (content.includes('<p>') || content.includes('<h') || content.includes('<ul>')) {
    return enhanceHTML(content);
  }
  
  // تحويل النص العادي إلى HTML منسق
  const paragraphs = content.split(/\n\n+/);
  
  const formattedParagraphs = paragraphs.map((paragraph, index) => {
    const trimmedPara = paragraph.trim();
    if (!trimmedPara) return '';
    
    // اكتشاف العناوين (نصوص قصيرة بدون نقطة في النهاية)
    if (trimmedPara.length < 100 && !trimmedPara.endsWith('.') && !trimmedPara.endsWith('،') && !trimmedPara.includes('\n')) {
      if (index === 0) {
        return ''; // تخطي العنوان الأول لأنه معروض بالفعل
      }
      return `<h2 class="formatted-heading">${trimmedPara}</h2>`;
    }
    
    // اكتشاف القوائم النقطية
    const lines = trimmedPara.split('\n');
    const bulletPatterns = [/^[-•●○◦▪▸►➤✓✔☐☑★☆→⬥◆◇▶]/u, /^[0-9]+[.)\-]/];
    const isBulletList = lines.length > 1 && lines.every(line => 
      bulletPatterns.some(pattern => pattern.test(line.trim())) || line.trim() === ''
    );
    
    if (isBulletList) {
      const isNumbered = lines[0] && /^[0-9]+[.)\-]/.test(lines[0].trim());
      const listItems = lines
        .filter(line => line.trim())
        .map(line => {
          const cleanLine = line.trim().replace(/^[-•●○◦▪▸►➤✓✔☐☑★☆→⬥◆◇▶0-9.)\-]+\s*/, '');
          return `<li>${cleanLine}</li>`;
        })
        .join('');
      
      return isNumbered 
        ? `<ol class="formatted-list formatted-list-numbered">${listItems}</ol>`
        : `<ul class="formatted-list formatted-list-bullet">${listItems}</ul>`;
    }
    
    // اكتشاف الاقتباسات
    if (trimmedPara.startsWith('"') && trimmedPara.endsWith('"')) {
      return `<blockquote class="formatted-quote">${trimmedPara.slice(1, -1)}</blockquote>`;
    }
    
    // فقرة عادية
    return `<p class="formatted-paragraph">${trimmedPara}</p>`;
  });
  
  return formattedParagraphs.filter(Boolean).join('');
};

// تحسين HTML الموجود
const enhanceHTML = (html: string): string => {
  let enhanced = html;
  
  // تحسين الفقرات
  enhanced = enhanced.replace(/<p>/g, '<p class="formatted-paragraph">');
  
  // تحسين العناوين
  enhanced = enhanced.replace(/<h2>/g, '<h2 class="formatted-heading">');
  enhanced = enhanced.replace(/<h3>/g, '<h3 class="formatted-subheading">');
  enhanced = enhanced.replace(/<h4>/g, '<h4 class="formatted-subheading-small">');
  
  // تحسين القوائم
  enhanced = enhanced.replace(/<ul>/g, '<ul class="formatted-list formatted-list-bullet">');
  enhanced = enhanced.replace(/<ol>/g, '<ol class="formatted-list formatted-list-numbered">');
  
  // تحسين الاقتباسات
  enhanced = enhanced.replace(/<blockquote>/g, '<blockquote class="formatted-quote">');
  
  // إضافة تنسيق للروابط
  enhanced = enhanced.replace(/<a /g, '<a class="formatted-link" ');
  
  // تحسين الصور
  enhanced = enhanced.replace(/<img /g, '<img class="formatted-image" ');
  
  return enhanced;
};

const FormattedContent: React.FC<FormattedContentProps> = ({ content, className, isRTL = false }) => {
  // تنظيف المحتوى حسب اللغة ثم تنسيقه
  const cleanedContent = cleanContentByLanguage(content, isRTL);
  const formattedHTML = formatContent(cleanedContent);
  
  return (
    <div 
      className={cn(
        "formatted-content",
        isRTL && "rtl-content",
        className
      )}
    >
      <style>
        {`
          .formatted-content {
            font-size: 1.125rem;
            line-height: 2;
            color: hsl(var(--foreground));
          }
          
          .rtl-content {
            font-family: 'Tajawal', 'Cairo', 'Noto Kufi Arabic', sans-serif;
            text-align: right;
            direction: rtl;
          }
          
          .formatted-paragraph {
            margin-bottom: 1.5rem;
            color: hsl(var(--foreground) / 0.9);
            text-align: justify;
            text-justify: inter-word;
          }
          
          .rtl-content .formatted-paragraph {
            text-align: right;
          }
          
          .formatted-heading {
            font-size: 1.75rem;
            font-weight: 700;
            margin-top: 2.5rem;
            margin-bottom: 1.25rem;
            color: hsl(var(--foreground));
            position: relative;
            padding-bottom: 0.75rem;
          }
          
          .formatted-heading::after {
            content: '';
            position: absolute;
            bottom: 0;
            right: 0;
            width: 60px;
            height: 3px;
            background: linear-gradient(90deg, hsl(var(--primary)), hsl(var(--primary) / 0.3));
            border-radius: 3px;
          }
          
          .rtl-content .formatted-heading::after {
            right: 0;
            left: auto;
          }
          
          .formatted-subheading {
            font-size: 1.5rem;
            font-weight: 600;
            margin-top: 2rem;
            margin-bottom: 1rem;
            color: hsl(var(--foreground));
          }
          
          .formatted-subheading-small {
            font-size: 1.25rem;
            font-weight: 600;
            margin-top: 1.5rem;
            margin-bottom: 0.75rem;
            color: hsl(var(--foreground));
          }
          
          .formatted-list {
            margin: 1.5rem 0;
            padding: 0;
            list-style: none;
          }
          
          .formatted-list li {
            position: relative;
            padding-right: 2rem;
            padding-left: 0.5rem;
            margin-bottom: 0.875rem;
            line-height: 1.8;
          }
          
          .rtl-content .formatted-list li {
            padding-right: 2rem;
            padding-left: 0.5rem;
          }
          
          .formatted-list-bullet li::before {
            content: '';
            position: absolute;
            right: 0;
            top: 0.65em;
            width: 8px;
            height: 8px;
            background: linear-gradient(135deg, hsl(var(--primary)), hsl(var(--primary) / 0.6));
            border-radius: 50%;
            box-shadow: 0 0 8px hsl(var(--primary) / 0.3);
          }
          
          .ltr .formatted-list-bullet li::before,
          :not(.rtl-content) .formatted-list-bullet li::before {
            left: 0;
            right: auto;
          }
          
          .formatted-list-numbered {
            counter-reset: list-counter;
          }
          
          .formatted-list-numbered li {
            counter-increment: list-counter;
          }
          
          .formatted-list-numbered li::before {
            content: counter(list-counter);
            position: absolute;
            right: 0;
            top: 0;
            width: 28px;
            height: 28px;
            background: linear-gradient(135deg, hsl(var(--primary)), hsl(var(--primary) / 0.7));
            color: hsl(var(--primary-foreground));
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 0.875rem;
            font-weight: 600;
            box-shadow: 0 2px 8px hsl(var(--primary) / 0.25);
          }
          
          .formatted-quote {
            margin: 2rem 0;
            padding: 1.5rem 2rem;
            background: linear-gradient(135deg, hsl(var(--muted)), hsl(var(--muted) / 0.5));
            border-right: 4px solid hsl(var(--primary));
            border-radius: 0 12px 12px 0;
            font-style: italic;
            color: hsl(var(--foreground) / 0.85);
            position: relative;
          }
          
          .rtl-content .formatted-quote {
            border-right: none;
            border-left: 4px solid hsl(var(--primary));
            border-radius: 12px 0 0 12px;
          }
          
          .formatted-quote::before {
            content: '"';
            position: absolute;
            top: -10px;
            right: 20px;
            font-size: 4rem;
            color: hsl(var(--primary) / 0.2);
            font-family: Georgia, serif;
            line-height: 1;
          }
          
          .rtl-content .formatted-quote::before {
            right: auto;
            left: 20px;
          }
          
          .formatted-link {
            color: hsl(var(--primary));
            text-decoration: underline;
            text-underline-offset: 3px;
            transition: all 0.2s ease;
          }
          
          .formatted-link:hover {
            color: hsl(var(--primary) / 0.8);
            text-decoration-thickness: 2px;
          }
          
          .formatted-image {
            max-width: 100%;
            height: auto;
            border-radius: 12px;
            margin: 2rem 0;
            box-shadow: 0 8px 30px hsl(var(--foreground) / 0.1);
          }
          
          /* تنسيق إضافي للنصوص المهمة */
          .formatted-content strong,
          .formatted-content b {
            font-weight: 700;
            color: hsl(var(--foreground));
          }
          
          .formatted-content em,
          .formatted-content i {
            font-style: italic;
            color: hsl(var(--foreground) / 0.9);
          }
          
          /* تنسيق للكود */
          .formatted-content code {
            background: hsl(var(--muted));
            padding: 0.2em 0.4em;
            border-radius: 4px;
            font-size: 0.9em;
            font-family: 'JetBrains Mono', 'Fira Code', monospace;
          }
          
          .formatted-content pre {
            background: hsl(var(--muted));
            padding: 1.5rem;
            border-radius: 12px;
            overflow-x: auto;
            margin: 1.5rem 0;
          }
          
          /* فاصل بين الأقسام */
          .formatted-content hr {
            border: none;
            height: 1px;
            background: linear-gradient(90deg, transparent, hsl(var(--border)), transparent);
            margin: 3rem 0;
          }
        `}
      </style>
      <div dangerouslySetInnerHTML={{ __html: formattedHTML }} />
    </div>
  );
};

export default FormattedContent;
