import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

const BLOG_URL = 'https://fikrai.net/%d8%a7%d9%84%d9%85%d8%af%d9%88%d9%86%d8%a9/';

// Known article URLs from the blog
const ARTICLE_URLS = [
  'https://fikrai.net/%d8%a3%d8%af%d9%88%d8%a7%d8%aa-%d8%aa%d9%84%d8%ae%d9%8a%d8%b5-pdf-%d8%a8%d8%a7%d9%84%d8%b0%d9%83%d8%a7%d8%a1-%d8%a7%d9%84%d8%a7%d8%b5%d8%b7%d9%86%d8%a7%d8%b9%d9%8a/',
  'https://fikrai.net/%d8%a7%d9%81%d8%b6%d9%84-%d8%a7%d8%af%d9%88%d8%a7%d8%aa-%d8%a7%d9%84%d8%b0%d9%83%d8%a7%d8%a1-%d8%a7%d9%84%d8%a7%d8%b5%d8%b7%d9%86%d8%a7%d8%b9%d9%8a-%d9%83%d8%aa%d8%a7%d8%a8%d8%a9/',
  'https://fikrai.net/%d8%a3%d9%81%d8%b6%d9%84-%d8%a3%d8%af%d9%88%d8%a7%d8%aa-%d8%a7%d9%84%d8%b0%d9%83%d8%a7%d8%a1-%d8%a7%d9%84%d8%a7%d8%b5%d8%b7%d9%86%d8%a7%d8%b9%d9%8a/',
  'https://fikrai.net/%d8%a8%d8%ad%d8%ab-%d8%b9%d9%86-%d8%a7%d9%84%d8%b0%d9%83%d8%a7%d8%a1-%d8%a7%d9%84%d8%a7%d8%b5%d8%b7%d9%86%d8%a7%d8%b9%d9%8a-%d8%a8%d8%a7%d9%84%d8%a7%d9%86%d8%ac%d9%84%d9%8a%d8%b2%d9%8a/',
  'https://fikrai.net/%d8%a8%d8%ad%d8%ab-%d8%b9%d9%86-%d8%a7%d9%84%d8%b0%d9%83%d8%a7%d8%a1-%d8%a7%d9%84%d8%a7%d8%b5%d8%b7%d9%86%d8%a7%d8%b9%d9%8a-%d9%81%d9%8a-%d8%a7%d9%84%d8%aa%d8%b9%d9%84%d9%8a%d9%85/',
  'https://fikrai.net/%d8%a7%d9%87%d9%85%d9%8a%d8%a9-%d8%a7%d9%84%d8%b0%d9%83%d8%a7%d8%a1-%d8%a7%d9%84%d8%a7%d8%b5%d8%b7%d9%86%d8%a7%d8%b9%d9%8a/',
];

async function fetchArticleContent(url: string): Promise<any | null> {
  try {
    console.log(`Fetching article: ${url}`);
    const response = await fetch(url);
    if (!response.ok) {
      console.error(`Failed to fetch ${url}: ${response.status}`);
      return null;
    }
    const html = await response.text();

    // Extract title from <h1> or <title>
    const titleMatch = html.match(/<h1[^>]*>(.*?)<\/h1>/s);
    let title = titleMatch ? titleMatch[1].replace(/<[^>]*>/g, '').trim() : '';
    
    // Fallback to og:title
    if (!title) {
      const ogTitleMatch = html.match(/<meta\s+property="og:title"\s+content="([^"]*)"/) ||
                           html.match(/<meta\s+content="([^"]*)"\s+property="og:title"/);
      title = ogTitleMatch ? ogTitleMatch[1] : 'مقال من فكر AI';
    }

    // Extract category from breadcrumb or category link
    const categoryMatch = html.match(/category\/[^"]*"[^>]*>([^<]+)</) ||
                          html.match(/<span class="elementor-post-info__terms-list-item">([^<]+)</) ;
    const category = categoryMatch ? categoryMatch[1].trim() : 'الذكاء الاصطناعي';

    // Extract author
    const authorMatch = html.match(/تأليف و كتابة[^<]*<[^>]*>[^<]*<[^>]*>([^<]+)/) ||
                        html.match(/author\/[^"]*"[^>]*>([^<]+)</);
    const author = authorMatch ? authorMatch[1].trim() : 'فكر AI';

    // Extract og:image
    const imageMatch = html.match(/<meta\s+property="og:image"\s+content="([^"]*)"/) ||
                       html.match(/<meta\s+content="([^"]*)"\s+property="og:image"/);
    const image = imageMatch ? imageMatch[1] : null;

    // Extract meta description for excerpt
    const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/) ||
                      html.match(/<meta\s+content="([^"]*)"\s+name="description"/);
    const excerpt = descMatch ? descMatch[1].trim() : title;

    // Extract main content - try to get the article body
    // Look for the main content area
    let content = '';
    
    // Try to extract from elementor widget containers or article body
    const contentAreaMatch = html.match(/<div[^>]*class="[^"]*elementor-widget-theme-post-content[^"]*"[^>]*>([\s\S]*?)<\/div>\s*<\/div>\s*<\/div>/);
    if (contentAreaMatch) {
      content = contentAreaMatch[1];
    } else {
      // Fallback: extract everything between certain markers
      const articleMatch = html.match(/<article[^>]*>([\s\S]*?)<\/article>/);
      if (articleMatch) {
        content = articleMatch[1];
      }
    }

    // Clean HTML to get readable text content
    content = content
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
      .replace(/<nav[^>]*>[\s\S]*?<\/nav>/gi, '')
      .replace(/<header[^>]*>[\s\S]*?<\/header>/gi, '')
      .replace(/<footer[^>]*>[\s\S]*?<\/footer>/gi, '')
      .replace(/<img[^>]*>/gi, '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/p>/gi, '\n\n')
      .replace(/<\/h[1-6]>/gi, '\n\n')
      .replace(/<h([1-6])[^>]*>/gi, (_, level) => '#'.repeat(parseInt(level)) + ' ')
      .replace(/<li[^>]*>/gi, '- ')
      .replace(/<\/li>/gi, '\n')
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#039;/g, "'")
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    if (!content || content.length < 100) {
      // If content extraction failed, use a simpler approach
      const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/);
      if (bodyMatch) {
        content = bodyMatch[1]
          .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
          .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
          .replace(/<nav[^>]*>[\s\S]*?<\/nav>/gi, '')
          .replace(/<header[^>]*>[\s\S]*?<\/header>/gi, '')
          .replace(/<footer[^>]*>[\s\S]*?<\/footer>/gi, '')
          .replace(/<[^>]*>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();
      }
    }

    // Truncate if too long (Supabase text limit)
    if (content.length > 50000) {
      content = content.substring(0, 50000) + '...';
    }

    return {
      title,
      title_ar: title,
      category,
      author,
      image,
      excerpt: excerpt.substring(0, 500),
      excerpt_ar: excerpt.substring(0, 500),
      content,
      content_ar: content,
      published: true,
      url,
    };
  } catch (error) {
    console.error(`Error processing ${url}:`, error);
    return null;
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);
    // Handle agent_resources bulk insert
    if (body.action === 'bulk_insert_agents' && body.resources) {
      const results = { imported: 0, skipped: 0, errors: 0 };
      for (const item of body.resources) {
        const { data: existing } = await supabase
          .from('agent_resources')
          .select('id')
          .eq('title_ar', item.title_ar)
          .eq('type', item.type)
          .maybeSingle();
        if (existing) { results.skipped++; continue; }
        const { error } = await supabase.from('agent_resources').insert(item);
        if (error) { results.errors++; console.error('Insert error:', error); }
        else { results.imported++; }
      }
      return new Response(
        JSON.stringify({ success: true, ...results }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Handle cleanup action
    if (body.action === 'cleanup' && body.ids) {
      const { error } = await supabase.from('articles').delete().in('id', body.ids);
      return new Response(
        JSON.stringify({ success: !error, deleted: body.ids.length, error: error?.message }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Handle update action
    if (body.action === 'update' && body.updates) {
      let updated = 0;
      for (const item of body.updates) {
        const { id, ...fields } = item;
        const { error } = await supabase.from('articles').update(fields).eq('id', id);
        if (!error) updated++;
      }
      return new Response(
        JSON.stringify({ success: true, updated }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Handle bulk insert of articles from external source
    if (body.action === 'bulk_insert' && body.articles) {
      const results = { imported: 0, skipped: 0, errors: 0, titles: [] as string[] };
      for (const article of body.articles) {
        // Check if already exists
        const { data: existing } = await supabase
          .from('articles')
          .select('id')
          .eq('title_ar', article.title_ar)
          .maybeSingle();
        if (existing) { results.skipped++; continue; }

        const { error } = await supabase.from('articles').insert({
          title: article.title,
          title_ar: article.title_ar,
          category: article.category || 'الذكاء الاصطناعي',
          author: article.author || 'Netcare',
          image: article.image || null,
          excerpt: article.excerpt,
          excerpt_ar: article.excerpt_ar,
          content: article.content,
          content_ar: article.content_ar,
          published: true,
        });
        if (error) { results.errors++; console.error('Insert error:', error); }
        else { results.imported++; results.titles.push(article.title_ar); }
      }
      return new Response(
        JSON.stringify({ success: true, ...results }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Handle news bulk insert
    if (body.action === 'bulk_insert_news' && body.news) {
      const results = { imported: 0, skipped: 0, errors: 0, titles: [] as string[] };
      for (const item of body.news) {
        const { data: existing } = await supabase
          .from('news')
          .select('id')
          .eq('title_ar', item.title_ar)
          .maybeSingle();
        if (existing) { results.skipped++; continue; }

        const { error } = await supabase.from('news').insert({
          title: item.title,
          title_ar: item.title_ar,
          category: item.category || 'تكنولوجيا',
          source: item.source || 'Netcare',
          image: item.image || null,
          summary: item.summary,
          summary_ar: item.summary_ar,
          content: item.content,
          content_ar: item.content_ar,
          url: item.url,
          published: true,
        });
        if (error) { results.errors++; console.error('Insert error:', error); }
        else { results.imported++; results.titles.push(item.title_ar); }
      }
      return new Response(
        JSON.stringify({ success: true, ...results }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // First, try to discover more articles from the blog page
    let articleUrls = [...ARTICLE_URLS];
    
    try {
      console.log('Fetching blog listing page to discover articles...');
      const blogResponse = await fetch(BLOG_URL);
      if (blogResponse.ok) {
        const blogHtml = await blogResponse.text();
        const linkRegex = /href="(https:\/\/fikrai\.net\/[^"]*\/)"[^>]*>/g;
        let match;
        while ((match = linkRegex.exec(blogHtml)) !== null) {
          const link = match[1];
          if (!link.includes('/category/') && 
              !link.includes('/author/') && 
              !link.includes('/tag/') &&
              !link.includes('/%d8%a7%d9%84%d9%85%d8%af%d9%88%d9%86%d8%a9/') &&
              !link.includes('/page/') &&
              link !== 'https://fikrai.net/' &&
              !articleUrls.includes(link)) {
            articleUrls.push(link);
          }
        }
      }
    } catch (e) {
      console.log('Could not fetch blog listing, using known URLs:', e);
    }

    articleUrls = [...new Set(articleUrls)];
    console.log(`Found ${articleUrls.length} article URLs to process`);

    const results = {
      total: articleUrls.length,
      imported: 0,
      skipped: 0,
      errors: 0,
      articles: [] as string[],
    };

    for (const url of articleUrls) {
      const article = await fetchArticleContent(url);
      if (!article) { results.errors++; continue; }

      const { data: existing } = await supabase
        .from('articles')
        .select('id')
        .eq('title_ar', article.title_ar)
        .maybeSingle();
      if (existing) { results.skipped++; continue; }

      const { error: insertError } = await supabase
        .from('articles')
        .insert({
          title: article.title,
          title_ar: article.title_ar,
          category: article.category,
          author: article.author,
          image: article.image,
          excerpt: article.excerpt,
          excerpt_ar: article.excerpt_ar,
          content: article.content,
          content_ar: article.content_ar,
          published: true,
        });

      if (insertError) { results.errors++; }
      else { results.imported++; results.articles.push(article.title); }
    }

    return new Response(
      JSON.stringify({ success: true, ...results }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
