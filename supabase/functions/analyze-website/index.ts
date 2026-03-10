const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { url, targetCountry, targetLanguage, keywords, businessType, targetAudience, goal } = await req.json();

    if (!url) {
      return new Response(
        JSON.stringify({ success: false, error: 'URL is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const firecrawlKey = Deno.env.get('FIRECRAWL_API_KEY');
    const lovableKey = Deno.env.get('LOVABLE_API_KEY');

    if (!firecrawlKey) {
      return new Response(
        JSON.stringify({ success: false, error: 'Firecrawl not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    if (!lovableKey) {
      return new Response(
        JSON.stringify({ success: false, error: 'LOVABLE_API_KEY not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Format URL
    let formattedUrl = url.trim();
    if (!formattedUrl.startsWith('http://') && !formattedUrl.startsWith('https://')) {
      formattedUrl = `https://${formattedUrl}`;
    }

    console.log('Scraping URL:', formattedUrl);

    // Scrape with Firecrawl
    const scrapeResponse = await fetch('https://api.firecrawl.dev/v1/scrape', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${firecrawlKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        url: formattedUrl,
        formats: ['markdown', 'html', 'links'],
        onlyMainContent: false,
      }),
    });

    const scrapeData = await scrapeResponse.json();

    if (!scrapeResponse.ok) {
      console.error('Firecrawl error:', scrapeData);
      return new Response(
        JSON.stringify({ success: false, error: scrapeData.error || 'Failed to scrape website' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const pageContent = scrapeData.data?.markdown || scrapeData.markdown || '';
    const pageHtml = scrapeData.data?.html || scrapeData.html || '';
    const pageLinks = scrapeData.data?.links || scrapeData.links || [];
    const metadata = scrapeData.data?.metadata || scrapeData.metadata || {};

    // Truncate content for AI analysis
    const truncatedContent = pageContent.substring(0, 8000);
    const truncatedHtml = pageHtml.substring(0, 6000);

    console.log('Analyzing with AI...');

    // Analyze with OpenAI
    const analysisPrompt = `You are a world-class SEO, AEO, GEO, and E-E-A-T expert analyst. Analyze this website and provide a comprehensive JSON report.

Website URL: ${formattedUrl}
Target Country: ${targetCountry || 'Global'}
Target Language: ${targetLanguage || 'Auto-detect'}
Target Keywords: ${keywords || 'Not specified'}
Business Type: ${businessType || 'Not specified'}
Target Audience: ${targetAudience || 'General'}
Goal: ${goal || 'Overall improvement'}

Page Title: ${metadata.title || 'N/A'}
Page Description: ${metadata.description || 'N/A'}

Page Content (markdown):
${truncatedContent}

Page HTML snippet:
${truncatedHtml}

Links found: ${pageLinks.length}

Provide analysis as JSON with this exact structure:
{
  "scores": {
    "seo": <0-100>,
    "aeo": <0-100>,
    "geo": <0-100>,
    "eeat": <0-100>,
    "technical": <0-100>,
    "contentQuality": <0-100>,
    "aiVisibility": <0-100>,
    "trustAuthority": <0-100>,
    "aiCitation": <0-100>,
    "overall": <0-100>
  },
  "technicalSEO": {
    "issues": [{"title": "...", "severity": "critical|warning|info", "description": "...", "fix": "..."}],
    "passed": ["item1", "item2"]
  },
  "onPageSEO": {
    "titleTag": {"value": "...", "score": <0-100>, "suggestion": "..."},
    "metaDescription": {"value": "...", "score": <0-100>, "suggestion": "..."},
    "headings": {"score": <0-100>, "details": "..."},
    "keywords": {"score": <0-100>, "details": "..."},
    "images": {"score": <0-100>, "details": "..."},
    "internalLinks": {"score": <0-100>, "details": "..."}
  },
  "contentAnalysis": {
    "depth": <0-100>,
    "uniqueness": <0-100>,
    "readability": <0-100>,
    "topicalCoverage": <0-100>,
    "searchIntentMatch": <0-100>,
    "summary": "..."
  },
  "aeoAnalysis": {
    "faqPresence": <boolean>,
    "directAnswers": <0-100>,
    "snippetReadiness": <0-100>,
    "voiceSearchReady": <0-100>,
    "structuredData": <0-100>,
    "details": "..."
  },
  "geoAnalysis": {
    "citationReadiness": <0-100>,
    "entityClarity": <0-100>,
    "semanticRichness": <0-100>,
    "machineReadability": <0-100>,
    "brandSignals": <0-100>,
    "aiPlatforms": {
      "chatgpt": <0-100>,
      "gemini": <0-100>,
      "perplexity": <0-100>
    },
    "details": "..."
  },
  "eeatAnalysis": {
    "experience": {"score": <0-100>, "details": "..."},
    "expertise": {"score": <0-100>, "details": "..."},
    "authoritativeness": {"score": <0-100>, "details": "..."},
    "trustworthiness": {"score": <0-100>, "details": "..."}
  },
  "trustSignals": {
    "contactPage": <boolean>,
    "privacyPolicy": <boolean>,
    "testimonials": <boolean>,
    "certifications": <boolean>,
    "socialProof": <boolean>,
    "authorProfiles": <boolean>,
    "score": <0-100>,
    "details": "..."
  },
  "topicalAuthority": {
    "strongTopics": ["topic1", "topic2"],
    "weakTopics": ["topic1"],
    "missingTopics": ["topic1"],
    "expansionOpportunities": ["topic1"]
  },
  "recommendations": {
    "quickWins": [{"title": "...", "impact": "high|medium|low", "effort": "easy|medium|hard", "description": "..."}],
    "mediumPriority": [{"title": "...", "impact": "high|medium|low", "effort": "easy|medium|hard", "description": "..."}],
    "strategic": [{"title": "...", "impact": "high|medium|low", "effort": "easy|medium|hard", "description": "..."}]
  },
  "summary": "A comprehensive 2-3 sentence summary of the website's overall digital presence."
}

IMPORTANT: Respond ONLY with valid JSON, no markdown formatting or code blocks. Be thorough and specific. All text should be in Arabic.`;

    const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${lovableKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [{ role: 'user', content: analysisPrompt }],
        temperature: 0.3,
        max_tokens: 4000,
      }),
    });

    const aiData = await aiResponse.json();

    if (!aiResponse.ok) {
      console.error('AI Gateway error:', aiResponse.status, JSON.stringify(aiData));
      const errMsg = aiResponse.status === 429 ? 'Rate limit exceeded, try again later' :
                     aiResponse.status === 402 ? 'AI credits exhausted' : 'AI analysis failed';
      return new Response(
        JSON.stringify({ success: false, error: errMsg }),
        { status: aiResponse.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    let analysis;
    try {
      let content = aiData.choices[0].message.content.trim();
      // Remove potential markdown code blocks
      content = content.replace(/^```json\s*/, '').replace(/```\s*$/, '').trim();
      analysis = JSON.parse(content);
    } catch (e) {
      console.error('Failed to parse AI response:', e);
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to parse analysis results' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Log usage
    try {
      const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
      const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
      await fetch(`${supabaseUrl}/rest/v1/website_analyzer_usage`, {
        method: 'POST',
        headers: {
          'apikey': supabaseKey,
          'Authorization': `Bearer ${supabaseKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url: formattedUrl }),
      });
    } catch (e) {
      console.error('Failed to log usage:', e);
    }

    console.log('Analysis complete');

    return new Response(
      JSON.stringify({
        success: true,
        url: formattedUrl,
        metadata: {
          title: metadata.title,
          description: metadata.description,
          linksCount: pageLinks.length,
        },
        analysis,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ success: false, error: error instanceof Error ? error.message : 'Analysis failed' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
