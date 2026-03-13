const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { profileUrl, platform, industry, country, competitors } = await req.json();

    if (!profileUrl || !platform) {
      return new Response(
        JSON.stringify({ success: false, error: 'Profile URL and platform are required' }),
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

    let formattedUrl = profileUrl.trim();
    if (!formattedUrl.startsWith('http://') && !formattedUrl.startsWith('https://')) {
      formattedUrl = `https://${formattedUrl}`;
    }

    console.log('Scraping social profile:', formattedUrl, 'Platform:', platform);

    let pageContent = '';
    let pageHtml = '';
    let metadata: Record<string, string> = {};
    let dataCollectionNote = 'تم جمع بيانات مباشرة من الصفحة.';

    try {
      // محاولة السحب المباشر للحساب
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
          waitFor: 3000,
        }),
      });

      const scrapeData = await scrapeResponse.json();

      if (!scrapeResponse.ok) {
        const scrapeError = scrapeData?.error || 'Failed to scrape profile';
        const isUnsupportedSite = /do not support this site|unsupported/i.test(scrapeError);

        if (!isUnsupportedSite) {
          console.error('Firecrawl error:', scrapeData);
          return new Response(
            JSON.stringify({ success: false, error: scrapeError }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        console.warn('Direct scrape unsupported. Falling back to search context.');
        dataCollectionNote = 'تعذر الوصول المباشر للحساب من المصدر، وتم الاعتماد على سياق بحث عام وتحليل تقديري.';

        const searchResponse = await fetch('https://api.firecrawl.dev/v1/search', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${firecrawlKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            query: `${platform} profile ${formattedUrl}`,
            limit: 5,
          }),
        });

        const searchData = await searchResponse.json();
        const results = Array.isArray(searchData?.data) ? searchData.data : [];

        if (searchResponse.ok && results.length > 0) {
          pageContent = results
            .map((item: any) => `- ${item.title || ''}\n${item.description || ''}\n${item.url || ''}`)
            .join('\n\n')
            .substring(0, 10000);

          metadata = {
            title: `Social profile context for ${platform}`,
            description: `Fallback search results for ${formattedUrl}`,
          };
        } else {
          pageContent = `Profile URL: ${formattedUrl}\nPlatform: ${platform}\nIndustry: ${industry || 'غير محدد'}\nCountry: ${country || 'غير محدد'}`;
          metadata = {
            title: `Limited context for ${platform}`,
            description: 'No scrape/search data available, AI estimate mode',
          };
        }
      } else {
        pageContent = scrapeData.data?.markdown || scrapeData.markdown || '';
        pageHtml = scrapeData.data?.html || scrapeData.html || '';
        metadata = scrapeData.data?.metadata || scrapeData.metadata || {};
      }
    } catch (scrapeError) {
      console.error('Scrape fallback error:', scrapeError);
      dataCollectionNote = 'حدث خطأ أثناء جلب البيانات، وتم الاعتماد على تحليل تقديري مبني على المدخلات فقط.';
      pageContent = `Profile URL: ${formattedUrl}\nPlatform: ${platform}\nIndustry: ${industry || 'غير محدد'}\nCountry: ${country || 'غير محدد'}`;
      metadata = {
        title: `Estimated analysis for ${platform}`,
        description: 'Analysis based on input context only',
      };
    }

    const truncatedContent = pageContent.substring(0, 10000);
    const truncatedHtml = pageHtml.substring(0, 6000);

    console.log('Analyzing social media with AI...');

    const analysisPrompt = `أنت خبير عالمي في Social Media Intelligence وMarketing Analytics. قم بتحليل حساب السوشيال ميديا التالي وقدم تقريراً احترافياً شاملاً.

Profile URL: ${formattedUrl}
Platform: ${platform}
Industry: ${industry || 'غير محدد'}
Target Country: ${country || 'عالمي'}
Competitors: ${competitors || 'غير محدد'}

Data Collection Note: ${dataCollectionNote}
Page Title: ${metadata.title || 'N/A'}
Page Description: ${metadata.description || 'N/A'}

Page Content (markdown):
${truncatedContent}

Page HTML snippet:
${truncatedHtml}

قم بتحليل الحساب وإرجاع JSON بهذا الهيكل بالضبط:
{
  "profileAudit": {
    "score": <0-100>,
    "profilePicture": {"status": "good|warning|poor", "details": "..."},
    "bio": {"status": "good|warning|poor", "details": "...", "suggestion": "..."},
    "brandClarity": <0-100>,
    "profileCompleteness": <0-100>,
    "keywordsUsed": ["keyword1", "keyword2"],
    "websiteLink": {"exists": <boolean>, "details": "..."},
    "issues": [{"title": "...", "severity": "critical|warning|info", "fix": "..."}]
  },
  "audienceAnalysis": {
    "score": <0-100>,
    "estimatedSize": "...",
    "growthTrend": "growing|stable|declining",
    "estimatedDemographics": {
      "ageGroups": [{"range": "18-24", "percentage": 30}, {"range": "25-34", "percentage": 40}],
      "topLocations": ["location1", "location2"],
      "peakActivityTimes": ["9:00 AM", "7:00 PM"],
      "interests": ["interest1", "interest2"]
    },
    "qualityScore": <0-100>,
    "details": "..."
  },
  "engagementAnalysis": {
    "score": <0-100>,
    "engagementRate": "...",
    "avgLikes": "...",
    "avgComments": "...",
    "avgShares": "...",
    "bestPerformingType": "...",
    "engagementTrend": "increasing|stable|decreasing",
    "details": "..."
  },
  "contentPerformance": {
    "score": <0-100>,
    "contentMix": [
      {"type": "educational", "percentage": 30, "performance": "high"},
      {"type": "promotional", "percentage": 20, "performance": "medium"},
      {"type": "entertainment", "percentage": 25, "performance": "high"},
      {"type": "inspirational", "percentage": 25, "performance": "medium"}
    ],
    "topPerformingTopics": ["topic1", "topic2"],
    "weakTopics": ["topic1"],
    "contentOpportunities": ["opportunity1", "opportunity2"],
    "details": "..."
  },
  "postingStrategy": {
    "score": <0-100>,
    "estimatedFrequency": "...",
    "bestPostingTimes": ["time1", "time2"],
    "bestPostingDays": ["day1", "day2"],
    "consistencyScore": <0-100>,
    "details": "..."
  },
  "hashtagAnalysis": {
    "score": <0-100>,
    "topHashtags": ["hashtag1", "hashtag2"],
    "effectiveHashtags": ["hashtag1"],
    "wastedHashtags": ["hashtag1"],
    "suggestedHashtags": ["hashtag1", "hashtag2"],
    "details": "..."
  },
  "competitorBenchmark": {
    "score": <0-100>,
    "strengths": ["strength1", "strength2"],
    "gaps": ["gap1", "gap2"],
    "opportunities": ["opportunity1"],
    "details": "..."
  },
  "brandSentiment": {
    "score": <0-100>,
    "positive": <0-100>,
    "negative": <0-100>,
    "neutral": <0-100>,
    "topPositiveThemes": ["theme1"],
    "topNegativeThemes": ["theme1"],
    "details": "..."
  },
  "socialAuthorityScore": <0-100>,
  "scores": {
    "overall": <0-100>,
    "profileOptimization": <0-100>,
    "contentQuality": <0-100>,
    "audienceEngagement": <0-100>,
    "growthPotential": <0-100>,
    "brandStrength": <0-100>,
    "strategyEffectiveness": <0-100>
  },
  "recommendations": {
    "quickWins": [{"title": "...", "impact": "high|medium|low", "effort": "easy|medium|hard", "description": "..."}],
    "mediumPriority": [{"title": "...", "impact": "high|medium|low", "effort": "easy|medium|hard", "description": "..."}],
    "strategic": [{"title": "...", "impact": "high|medium|low", "effort": "easy|medium|hard", "description": "..."}]
  },
  "contentCalendar": {
    "weeklyPlan": [
      {"day": "الأحد", "contentType": "...", "topic": "...", "bestTime": "..."},
      {"day": "الإثنين", "contentType": "...", "topic": "...", "bestTime": "..."},
      {"day": "الثلاثاء", "contentType": "...", "topic": "...", "bestTime": "..."},
      {"day": "الأربعاء", "contentType": "...", "topic": "...", "bestTime": "..."},
      {"day": "الخميس", "contentType": "...", "topic": "...", "bestTime": "..."}
    ]
  },
  "summary": "ملخص شامل من 3-4 جمل عن أداء الحساب والفرص المتاحة."
}

مهم جداً:
- أرجع JSON صالح فقط بدون أي تنسيق markdown أو code blocks
- كن دقيقاً ومحدداً في التحليل
- جميع النصوص يجب أن تكون بالعربية
- قدم توصيات عملية وقابلة للتنفيذ
- إذا لم تتمكن من الحصول على بيانات دقيقة، قدم تقديرات مبنية على ما هو متاح مع الإشارة لذلك`;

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
        max_tokens: 6000,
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
      await fetch(`${supabaseUrl}/rest/v1/social_analyzer_usage`, {
        method: 'POST',
        headers: {
          'apikey': supabaseKey,
          'Authorization': `Bearer ${supabaseKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url: formattedUrl, platform }),
      });
    } catch (e) {
      console.error('Failed to log usage:', e);
    }

    console.log('Social media analysis complete');

    return new Response(
      JSON.stringify({
        success: true,
        url: formattedUrl,
        platform,
        metadata: {
          title: metadata.title,
          description: metadata.description,
          dataCollectionNote,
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
