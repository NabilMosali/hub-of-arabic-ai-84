export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "12.2.3"
  }
  public: {
    Tables: {
      agent_platform_leads: {
        Row: {
          agent_type: string | null
          company_name: string
          created_at: string
          email: string
          full_name: string
          id: string
          phone: string
        }
        ComputedFields: never
        Insert: {
          agent_type?: string | null
          company_name: string
          created_at?: string
          email: string
          full_name: string
          id?: string
          phone: string
        }
        Update: {
          agent_type?: string | null
          company_name?: string
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          phone?: string
        }
        Relationships: []
      }
      agent_resources: {
        Row: {
          category: string | null
          category_ar: string | null
          created_at: string
          description: string | null
          description_ar: string | null
          display_order: number | null
          downloads: string | null
          duration: string | null
          featured: boolean
          features: string[] | null
          features_ar: string[] | null
          id: string
          image: string | null
          language: string | null
          level: string | null
          published: boolean
          rating: number | null
          title: string
          title_ar: string
          tool_type: string | null
          tool_type_ar: string | null
          tools_used: string[] | null
          type: string
          updated_at: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          category_ar?: string | null
          created_at?: string
          description?: string | null
          description_ar?: string | null
          display_order?: number | null
          downloads?: string | null
          duration?: string | null
          featured?: boolean
          features?: string[] | null
          features_ar?: string[] | null
          id?: string
          image?: string | null
          language?: string | null
          level?: string | null
          published?: boolean
          rating?: number | null
          title: string
          title_ar: string
          tool_type?: string | null
          tool_type_ar?: string | null
          tools_used?: string[] | null
          type?: string
          updated_at?: string
          url?: string | null
        }
        Update: {
          category?: string | null
          category_ar?: string | null
          created_at?: string
          description?: string | null
          description_ar?: string | null
          display_order?: number | null
          downloads?: string | null
          duration?: string | null
          featured?: boolean
          features?: string[] | null
          features_ar?: string[] | null
          id?: string
          image?: string | null
          language?: string | null
          level?: string | null
          published?: boolean
          rating?: number | null
          title?: string
          title_ar?: string
          tool_type?: string | null
          tool_type_ar?: string | null
          tools_used?: string[] | null
          type?: string
          updated_at?: string
          url?: string | null
        }
        Relationships: []
      }
      ai_agent_messages: {
        Row: {
          created_at: string
          id: string
          msg_id: string | null
          parts: NonNullable<Json>
          role: string
          session_key: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          msg_id?: string | null
          parts: NonNullable<Json>
          role: string
          session_key?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          msg_id?: string | null
          parts?: NonNullable<Json>
          role?: string
          session_key?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      ai_agents: {
        Row: {
          created_at: string
          description: string | null
          description_ar: string | null
          display_order: number
          enabled_tools: string[]
          id: string
          image: string | null
          name: string
          name_ar: string
          published: boolean
          quick_prompts: NonNullable<Json>
          slug: string
          system_prompt: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          description_ar?: string | null
          display_order?: number
          enabled_tools?: string[]
          id?: string
          image?: string | null
          name: string
          name_ar: string
          published?: boolean
          quick_prompts?: NonNullable<Json>
          slug: string
          system_prompt?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          description_ar?: string | null
          display_order?: number
          enabled_tools?: string[]
          id?: string
          image?: string | null
          name?: string
          name_ar?: string
          published?: boolean
          quick_prompts?: NonNullable<Json>
          slug?: string
          system_prompt?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      ai_tools: {
        Row: {
          advantages: string[] | null
          advantages_ar: string[] | null
          arabic_support: boolean
          category: string
          country: string | null
          created_at: string
          description: string
          description_ar: string
          detailed_description: string | null
          detailed_description_ar: string | null
          featured: boolean
          features: string[] | null
          id: string
          image: string | null
          name: string
          name_ar: string
          pricing: string
          rating: number | null
          supported_languages: string[] | null
          use_cases: string[] | null
          use_cases_ar: string[] | null
          users: string | null
          video_url: string | null
          website: string
        }
        ComputedFields: never
        Insert: {
          advantages?: string[] | null
          advantages_ar?: string[] | null
          arabic_support?: boolean
          category: string
          country?: string | null
          created_at?: string
          description: string
          description_ar: string
          detailed_description?: string | null
          detailed_description_ar?: string | null
          featured?: boolean
          features?: string[] | null
          id?: string
          image?: string | null
          name: string
          name_ar: string
          pricing?: string
          rating?: number | null
          supported_languages?: string[] | null
          use_cases?: string[] | null
          use_cases_ar?: string[] | null
          users?: string | null
          video_url?: string | null
          website: string
        }
        Update: {
          advantages?: string[] | null
          advantages_ar?: string[] | null
          arabic_support?: boolean
          category?: string
          country?: string | null
          created_at?: string
          description?: string
          description_ar?: string
          detailed_description?: string | null
          detailed_description_ar?: string | null
          featured?: boolean
          features?: string[] | null
          id?: string
          image?: string | null
          name?: string
          name_ar?: string
          pricing?: string
          rating?: number | null
          supported_languages?: string[] | null
          use_cases?: string[] | null
          use_cases_ar?: string[] | null
          users?: string | null
          video_url?: string | null
          website?: string
        }
        Relationships: []
      }
      analyzer_leads: {
        Row: {
          company_name: string
          created_at: string
          email: string
          full_name: string
          id: string
          phone: string
        }
        ComputedFields: never
        Insert: {
          company_name: string
          created_at?: string
          email: string
          full_name: string
          id?: string
          phone: string
        }
        Update: {
          company_name?: string
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          phone?: string
        }
        Relationships: []
      }
      announcements: {
        Row: {
          button_text: string | null
          button_text_ar: string | null
          created_at: string
          description: string | null
          description_ar: string | null
          end_date: string | null
          featured: boolean | null
          id: string
          image: string | null
          link: string | null
          priority: number | null
          published: boolean | null
          start_date: string | null
          title: string
          title_ar: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          button_text?: string | null
          button_text_ar?: string | null
          created_at?: string
          description?: string | null
          description_ar?: string | null
          end_date?: string | null
          featured?: boolean | null
          id?: string
          image?: string | null
          link?: string | null
          priority?: number | null
          published?: boolean | null
          start_date?: string | null
          title: string
          title_ar: string
          type?: string
          updated_at?: string
        }
        Update: {
          button_text?: string | null
          button_text_ar?: string | null
          created_at?: string
          description?: string | null
          description_ar?: string | null
          end_date?: string | null
          featured?: boolean | null
          id?: string
          image?: string | null
          link?: string | null
          priority?: number | null
          published?: boolean | null
          start_date?: string | null
          title?: string
          title_ar?: string
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      articles: {
        Row: {
          author: string
          category: string
          content: string
          content_ar: string
          created_at: string
          excerpt: string
          excerpt_ar: string
          id: string
          image: string | null
          published: boolean
          title: string
          title_ar: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author?: string
          category: string
          content: string
          content_ar: string
          created_at?: string
          excerpt: string
          excerpt_ar: string
          id?: string
          image?: string | null
          published?: boolean
          title: string
          title_ar: string
          updated_at?: string
        }
        Update: {
          author?: string
          category?: string
          content?: string
          content_ar?: string
          created_at?: string
          excerpt?: string
          excerpt_ar?: string
          id?: string
          image?: string | null
          published?: boolean
          title?: string
          title_ar?: string
          updated_at?: string
        }
        Relationships: []
      }
      automation_activity_logs: {
        Row: {
          action_type: string
          created_at: string
          details: Json | null
          entity_id: string | null
          entity_type: string
          id: string
          ip_address: string | null
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action_type: string
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_type: string
          id?: string
          ip_address?: string | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          action_type?: string
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_type?: string
          id?: string
          ip_address?: string | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      automation_templates: {
        Row: {
          author: string | null
          category: string
          created_at: string
          description: string
          description_ar: string
          id: string
          image: string | null
          n8n_url: string | null
          n8n_workflow_id: string | null
          name: string
          name_ar: string
          nodes_count: number | null
          popularity: number | null
          published: boolean
          tags: string[] | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author?: string | null
          category: string
          created_at?: string
          description: string
          description_ar: string
          id?: string
          image?: string | null
          n8n_url?: string | null
          n8n_workflow_id?: string | null
          name: string
          name_ar: string
          nodes_count?: number | null
          popularity?: number | null
          published?: boolean
          tags?: string[] | null
          updated_at?: string
        }
        Update: {
          author?: string | null
          category?: string
          created_at?: string
          description?: string
          description_ar?: string
          id?: string
          image?: string | null
          n8n_url?: string | null
          n8n_workflow_id?: string | null
          name?: string
          name_ar?: string
          nodes_count?: number | null
          popularity?: number | null
          published?: boolean
          tags?: string[] | null
          updated_at?: string
        }
        Relationships: []
      }
      campaign_rules: {
        Row: {
          action_tags: string[] | null
          ai_prompt: string | null
          campaign_id: string
          created_at: string
          id: string
          is_active: boolean | null
          keywords: string[] | null
          match_case_sensitive: boolean | null
          priority: number | null
          private_reply_template: string | null
          private_reply_template_ar: string | null
          public_reply_template: string | null
          public_reply_template_ar: string | null
          reply_variations: string[] | null
          rule_name: string
          rule_type: string
          updated_at: string
          use_ai_response: boolean | null
        }
        ComputedFields: never
        Insert: {
          action_tags?: string[] | null
          ai_prompt?: string | null
          campaign_id: string
          created_at?: string
          id?: string
          is_active?: boolean | null
          keywords?: string[] | null
          match_case_sensitive?: boolean | null
          priority?: number | null
          private_reply_template?: string | null
          private_reply_template_ar?: string | null
          public_reply_template?: string | null
          public_reply_template_ar?: string | null
          reply_variations?: string[] | null
          rule_name: string
          rule_type?: string
          updated_at?: string
          use_ai_response?: boolean | null
        }
        Update: {
          action_tags?: string[] | null
          ai_prompt?: string | null
          campaign_id?: string
          created_at?: string
          id?: string
          is_active?: boolean | null
          keywords?: string[] | null
          match_case_sensitive?: boolean | null
          priority?: number | null
          private_reply_template?: string | null
          private_reply_template_ar?: string | null
          public_reply_template?: string | null
          public_reply_template_ar?: string | null
          reply_variations?: string[] | null
          rule_name?: string
          rule_type?: string
          updated_at?: string
          use_ai_response?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "campaign_rules_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "comment_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      chatbot_auto_replies: {
        Row: {
          category: string | null
          created_at: string | null
          delay_seconds: number | null
          enabled: boolean | null
          id: string
          keywords: string[]
          match_type: string | null
          priority: number | null
          response: string
          send_comment: boolean | null
          send_private_reply: boolean | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string | null
          delay_seconds?: number | null
          enabled?: boolean | null
          id?: string
          keywords: string[]
          match_type?: string | null
          priority?: number | null
          response: string
          send_comment?: boolean | null
          send_private_reply?: boolean | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          category?: string | null
          created_at?: string | null
          delay_seconds?: number | null
          enabled?: boolean | null
          id?: string
          keywords?: string[]
          match_type?: string | null
          priority?: number | null
          response?: string
          send_comment?: boolean | null
          send_private_reply?: boolean | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      chatbot_conversations: {
        Row: {
          created_at: string | null
          id: string
          last_message_at: string | null
          platform: string | null
          status: string | null
          subscriber_avatar: string | null
          subscriber_email: string | null
          subscriber_name: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          last_message_at?: string | null
          platform?: string | null
          status?: string | null
          subscriber_avatar?: string | null
          subscriber_email?: string | null
          subscriber_name?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          last_message_at?: string | null
          platform?: string | null
          status?: string | null
          subscriber_avatar?: string | null
          subscriber_email?: string | null
          subscriber_name?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      chatbot_messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string | null
          id: string
          is_ai_generated: boolean | null
          sender_type: string
        }
        ComputedFields: never
        Insert: {
          content: string
          conversation_id: string
          created_at?: string | null
          id?: string
          is_ai_generated?: boolean | null
          sender_type: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string | null
          id?: string
          is_ai_generated?: boolean | null
          sender_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "chatbot_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "chatbot_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      chatbot_settings: {
        Row: {
          after_hours_reply: boolean | null
          bot_enabled: boolean | null
          bot_name: string | null
          conversation_logging: boolean | null
          created_at: string | null
          human_handoff: boolean | null
          id: string
          notifications_enabled: boolean | null
          primary_color: string | null
          sentiment_analysis: boolean | null
          timezone: string | null
          updated_at: string | null
          user_id: string
          welcome_message: string | null
          working_hours_end: string | null
          working_hours_start: string | null
        }
        ComputedFields: never
        Insert: {
          after_hours_reply?: boolean | null
          bot_enabled?: boolean | null
          bot_name?: string | null
          conversation_logging?: boolean | null
          created_at?: string | null
          human_handoff?: boolean | null
          id?: string
          notifications_enabled?: boolean | null
          primary_color?: string | null
          sentiment_analysis?: boolean | null
          timezone?: string | null
          updated_at?: string | null
          user_id: string
          welcome_message?: string | null
          working_hours_end?: string | null
          working_hours_start?: string | null
        }
        Update: {
          after_hours_reply?: boolean | null
          bot_enabled?: boolean | null
          bot_name?: string | null
          conversation_logging?: boolean | null
          created_at?: string | null
          human_handoff?: boolean | null
          id?: string
          notifications_enabled?: boolean | null
          primary_color?: string | null
          sentiment_analysis?: boolean | null
          timezone?: string | null
          updated_at?: string | null
          user_id?: string
          welcome_message?: string | null
          working_hours_end?: string | null
          working_hours_start?: string | null
        }
        Relationships: []
      }
      chatbot_subscribers: {
        Row: {
          avatar: string | null
          created_at: string | null
          email: string | null
          id: string
          is_subscribed: boolean | null
          labels: string[] | null
          last_interaction_at: string | null
          name: string | null
          phone: string | null
          platform: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          is_subscribed?: boolean | null
          labels?: string[] | null
          last_interaction_at?: string | null
          name?: string | null
          phone?: string | null
          platform?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          avatar?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          is_subscribed?: boolean | null
          labels?: string[] | null
          last_interaction_at?: string | null
          name?: string | null
          phone?: string | null
          platform?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      comment_campaigns: {
        Row: {
          campaign_type: string
          created_at: string
          description: string | null
          end_date: string | null
          id: string
          name: string
          name_ar: string | null
          settings: Json | null
          social_account_id: string | null
          start_date: string | null
          stats: Json | null
          status: string
          target_posts: string[] | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          campaign_type?: string
          created_at?: string
          description?: string | null
          end_date?: string | null
          id?: string
          name: string
          name_ar?: string | null
          settings?: Json | null
          social_account_id?: string | null
          start_date?: string | null
          stats?: Json | null
          status?: string
          target_posts?: string[] | null
          updated_at?: string
          user_id: string
        }
        Update: {
          campaign_type?: string
          created_at?: string
          description?: string | null
          end_date?: string | null
          id?: string
          name?: string
          name_ar?: string | null
          settings?: Json | null
          social_account_id?: string | null
          start_date?: string | null
          stats?: Json | null
          status?: string
          target_posts?: string[] | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "comment_campaigns_social_account_id_fkey"
            columns: ["social_account_id"]
            isOneToOne: false
            referencedRelation: "social_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      comment_logs: {
        Row: {
          action_taken: string | null
          campaign_id: string | null
          comment_id: string
          comment_sentiment: string | null
          comment_text: string | null
          commenter_id: string | null
          commenter_name: string | null
          created_at: string
          error_message: string | null
          id: string
          matched_keywords: string[] | null
          post_id: string | null
          private_reply_text: string | null
          processing_time_ms: number | null
          public_reply_text: string | null
          reply_sent_at: string | null
          rule_id: string | null
          social_account_id: string | null
        }
        ComputedFields: never
        Insert: {
          action_taken?: string | null
          campaign_id?: string | null
          comment_id: string
          comment_sentiment?: string | null
          comment_text?: string | null
          commenter_id?: string | null
          commenter_name?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          matched_keywords?: string[] | null
          post_id?: string | null
          private_reply_text?: string | null
          processing_time_ms?: number | null
          public_reply_text?: string | null
          reply_sent_at?: string | null
          rule_id?: string | null
          social_account_id?: string | null
        }
        Update: {
          action_taken?: string | null
          campaign_id?: string | null
          comment_id?: string
          comment_sentiment?: string | null
          comment_text?: string | null
          commenter_id?: string | null
          commenter_name?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          matched_keywords?: string[] | null
          post_id?: string | null
          private_reply_text?: string | null
          processing_time_ms?: number | null
          public_reply_text?: string | null
          reply_sent_at?: string | null
          rule_id?: string | null
          social_account_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "comment_logs_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "comment_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comment_logs_rule_id_fkey"
            columns: ["rule_id"]
            isOneToOne: false
            referencedRelation: "campaign_rules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comment_logs_social_account_id_fkey"
            columns: ["social_account_id"]
            isOneToOne: false
            referencedRelation: "social_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          first_name: string
          id: string
          last_name: string
          message: string
          phone: string | null
          status: string
          subject: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          first_name: string
          id?: string
          last_name: string
          message: string
          phone?: string | null
          status?: string
          subject: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          first_name?: string
          id?: string
          last_name?: string
          message?: string
          phone?: string | null
          status?: string
          subject?: string
          updated_at?: string
        }
        Relationships: []
      }
      course_registrations: {
        Row: {
          course_id: string | null
          course_title: string
          created_at: string
          email: string
          full_name: string
          id: string
          notes: string | null
          phone: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          course_id?: string | null
          course_title: string
          created_at?: string
          email: string
          full_name: string
          id?: string
          notes?: string | null
          phone?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          course_id?: string | null
          course_title?: string
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          notes?: string | null
          phone?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_registrations_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      courses: {
        Row: {
          category: string
          course_type: string
          created_at: string
          description: string
          description_ar: string
          duration: string
          featured: boolean
          id: string
          image: string | null
          instructor: string
          level: string
          max_students: number
          price: string | null
          price_ar: string | null
          published: boolean
          syllabus: Json | null
          title: string
          title_ar: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          course_type?: string
          created_at?: string
          description: string
          description_ar: string
          duration?: string
          featured?: boolean
          id?: string
          image?: string | null
          instructor?: string
          level?: string
          max_students?: number
          price?: string | null
          price_ar?: string | null
          published?: boolean
          syllabus?: Json | null
          title: string
          title_ar: string
          updated_at?: string
        }
        Update: {
          category?: string
          course_type?: string
          created_at?: string
          description?: string
          description_ar?: string
          duration?: string
          featured?: boolean
          id?: string
          image?: string | null
          instructor?: string
          level?: string
          max_students?: number
          price?: string | null
          price_ar?: string | null
          published?: boolean
          syllabus?: Json | null
          title?: string
          title_ar?: string
          updated_at?: string
        }
        Relationships: []
      }
      engineering_prompts: {
        Row: {
          bookmarks: number | null
          category: string
          compatible_tools: string[] | null
          created_at: string
          expected_outcome: string | null
          expected_outcome_ar: string | null
          featured: boolean
          id: string
          prompt_example: string
          prompt_example_ar: string
          published: boolean
          purpose: string | null
          purpose_ar: string | null
          structure: string | null
          structure_ar: string | null
          supported_languages: string[] | null
          target_audience: string[] | null
          target_audience_ar: string[] | null
          title: string
          title_ar: string
          updated_at: string
          views: number | null
        }
        ComputedFields: never
        Insert: {
          bookmarks?: number | null
          category: string
          compatible_tools?: string[] | null
          created_at?: string
          expected_outcome?: string | null
          expected_outcome_ar?: string | null
          featured?: boolean
          id?: string
          prompt_example: string
          prompt_example_ar: string
          published?: boolean
          purpose?: string | null
          purpose_ar?: string | null
          structure?: string | null
          structure_ar?: string | null
          supported_languages?: string[] | null
          target_audience?: string[] | null
          target_audience_ar?: string[] | null
          title: string
          title_ar: string
          updated_at?: string
          views?: number | null
        }
        Update: {
          bookmarks?: number | null
          category?: string
          compatible_tools?: string[] | null
          created_at?: string
          expected_outcome?: string | null
          expected_outcome_ar?: string | null
          featured?: boolean
          id?: string
          prompt_example?: string
          prompt_example_ar?: string
          published?: boolean
          purpose?: string | null
          purpose_ar?: string | null
          structure?: string | null
          structure_ar?: string | null
          supported_languages?: string[] | null
          target_audience?: string[] | null
          target_audience_ar?: string[] | null
          title?: string
          title_ar?: string
          updated_at?: string
          views?: number | null
        }
        Relationships: []
      }
      free_trial_requests: {
        Row: {
          business_name: string
          business_type: string | null
          created_at: string
          description: string | null
          email: string
          id: string
          phone: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_name: string
          business_type?: string | null
          created_at?: string
          description?: string | null
          email: string
          id?: string
          phone?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          business_name?: string
          business_type?: string | null
          created_at?: string
          description?: string | null
          email?: string
          id?: string
          phone?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      gallery: {
        Row: {
          category: string
          created_at: string
          description: string | null
          description_ar: string | null
          display_order: number | null
          id: string
          image_url: string
          published: boolean
          title: string
          title_ar: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          description?: string | null
          description_ar?: string | null
          display_order?: number | null
          id?: string
          image_url: string
          published?: boolean
          title: string
          title_ar: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          description_ar?: string | null
          display_order?: number | null
          id?: string
          image_url?: string
          published?: boolean
          title?: string
          title_ar?: string
          updated_at?: string
        }
        Relationships: []
      }
      join_applications: {
        Row: {
          agree_to_terms: boolean
          availability: string | null
          created_at: string
          email: string
          experience: string | null
          full_name: string
          id: string
          motivation: string | null
          phone: string | null
          portfolio_url: string | null
          role: string
          skills: string[] | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agree_to_terms?: boolean
          availability?: string | null
          created_at?: string
          email: string
          experience?: string | null
          full_name: string
          id?: string
          motivation?: string | null
          phone?: string | null
          portfolio_url?: string | null
          role: string
          skills?: string[] | null
          status?: string
          updated_at?: string
        }
        Update: {
          agree_to_terms?: boolean
          availability?: string | null
          created_at?: string
          email?: string
          experience?: string | null
          full_name?: string
          id?: string
          motivation?: string | null
          phone?: string | null
          portfolio_url?: string | null
          role?: string
          skills?: string[] | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      media_buyer_leads: {
        Row: {
          company_name: string
          created_at: string
          email: string
          full_name: string
          id: string
          industry: string | null
          phone: string
        }
        ComputedFields: never
        Insert: {
          company_name: string
          created_at?: string
          email: string
          full_name: string
          id?: string
          industry?: string | null
          phone: string
        }
        Update: {
          company_name?: string
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          industry?: string | null
          phone?: string
        }
        Relationships: []
      }
      n8n_lessons: {
        Row: {
          category: string | null
          created_at: string
          description: string | null
          display_order: number | null
          file_url: string | null
          id: string
          image_url: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          description?: string | null
          display_order?: number | null
          file_url?: string | null
          id?: string
          image_url?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          created_at?: string
          description?: string | null
          display_order?: number | null
          file_url?: string | null
          id?: string
          image_url?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      news: {
        Row: {
          category: string
          content: string | null
          content_ar: string | null
          created_at: string
          id: string
          image: string | null
          published: boolean
          source: string
          summary: string | null
          summary_ar: string | null
          title: string
          title_ar: string
          trending: boolean
          urgent: boolean
          url: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          content?: string | null
          content_ar?: string | null
          created_at?: string
          id?: string
          image?: string | null
          published?: boolean
          source: string
          summary?: string | null
          summary_ar?: string | null
          title: string
          title_ar: string
          trending?: boolean
          urgent?: boolean
          url?: string | null
        }
        Update: {
          category?: string
          content?: string | null
          content_ar?: string | null
          created_at?: string
          id?: string
          image?: string | null
          published?: boolean
          source?: string
          summary?: string | null
          summary_ar?: string | null
          title?: string
          title_ar?: string
          trending?: boolean
          urgent?: boolean
          url?: string | null
        }
        Relationships: []
      }
      newsletter_subscriptions: {
        Row: {
          confirmation_token: string | null
          confirmed: boolean | null
          confirmed_at: string | null
          email: string
          id: string
          is_active: boolean
          name: string | null
          preferences: Json | null
          subscribed_at: string
          unsubscribed_at: string | null
        }
        ComputedFields: never
        Insert: {
          confirmation_token?: string | null
          confirmed?: boolean | null
          confirmed_at?: string | null
          email: string
          id?: string
          is_active?: boolean
          name?: string | null
          preferences?: Json | null
          subscribed_at?: string
          unsubscribed_at?: string | null
        }
        Update: {
          confirmation_token?: string | null
          confirmed?: boolean | null
          confirmed_at?: string | null
          email?: string
          id?: string
          is_active?: boolean
          name?: string | null
          preferences?: Json | null
          subscribed_at?: string
          unsubscribed_at?: string | null
        }
        Relationships: []
      }
      pack_prompts: {
        Row: {
          content: string
          content_ar: string
          created_at: string
          display_order: number | null
          id: string
          industry: string | null
          level: string | null
          pack_id: string | null
          sub_category: string | null
          tags: string[] | null
          title: string
          title_ar: string
          updated_at: string
          use_case: string | null
          use_case_ar: string | null
        }
        ComputedFields: never
        Insert: {
          content: string
          content_ar: string
          created_at?: string
          display_order?: number | null
          id?: string
          industry?: string | null
          level?: string | null
          pack_id?: string | null
          sub_category?: string | null
          tags?: string[] | null
          title: string
          title_ar: string
          updated_at?: string
          use_case?: string | null
          use_case_ar?: string | null
        }
        Update: {
          content?: string
          content_ar?: string
          created_at?: string
          display_order?: number | null
          id?: string
          industry?: string | null
          level?: string | null
          pack_id?: string | null
          sub_category?: string | null
          tags?: string[] | null
          title?: string
          title_ar?: string
          updated_at?: string
          use_case?: string | null
          use_case_ar?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pack_prompts_pack_id_fkey"
            columns: ["pack_id"]
            isOneToOne: false
            referencedRelation: "prompt_packs"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolio: {
        Row: {
          category: string
          created_at: string
          description: string | null
          description_ar: string | null
          display_order: number | null
          featured: boolean | null
          id: string
          image_url: string
          published: boolean | null
          title: string
          title_ar: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          description?: string | null
          description_ar?: string | null
          display_order?: number | null
          featured?: boolean | null
          id?: string
          image_url: string
          published?: boolean | null
          title: string
          title_ar: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          description_ar?: string | null
          display_order?: number | null
          featured?: boolean | null
          id?: string
          image_url?: string
          published?: boolean | null
          title?: string
          title_ar?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          email: string | null
          full_name: string | null
          id: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id: string
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      prompt_pack_sync_logs: {
        Row: {
          executed_at: string
          executed_by: string | null
          id: string
          new_records: number | null
          notes: string | null
          source: string
          status: string
          updated_records: number | null
        }
        ComputedFields: never
        Insert: {
          executed_at?: string
          executed_by?: string | null
          id?: string
          new_records?: number | null
          notes?: string | null
          source: string
          status?: string
          updated_records?: number | null
        }
        Update: {
          executed_at?: string
          executed_by?: string | null
          id?: string
          new_records?: number | null
          notes?: string | null
          source?: string
          status?: string
          updated_records?: number | null
        }
        Relationships: []
      }
      prompt_packs: {
        Row: {
          created_at: string
          description: string | null
          description_ar: string | null
          featured: boolean | null
          id: string
          image: string | null
          prompts_count: number | null
          published: boolean | null
          source: string
          source_url: string | null
          title: string
          title_ar: string
          updated_at: string
          version: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          description_ar?: string | null
          featured?: boolean | null
          id?: string
          image?: string | null
          prompts_count?: number | null
          published?: boolean | null
          source?: string
          source_url?: string | null
          title: string
          title_ar: string
          updated_at?: string
          version?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          description_ar?: string | null
          featured?: boolean | null
          id?: string
          image?: string | null
          prompts_count?: number | null
          published?: boolean | null
          source?: string
          source_url?: string | null
          title?: string
          title_ar?: string
          updated_at?: string
          version?: string | null
        }
        Relationships: []
      }
      rss_feeds: {
        Row: {
          auto_post: boolean | null
          check_interval_minutes: number | null
          created_at: string
          feed_name: string
          feed_name_ar: string | null
          feed_url: string
          filters: Json | null
          hashtags: string[] | null
          id: string
          include_image: boolean | null
          is_active: boolean | null
          last_checked_at: string | null
          last_item_published_at: string | null
          post_template: string | null
          social_account_id: string | null
          stats: Json | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auto_post?: boolean | null
          check_interval_minutes?: number | null
          created_at?: string
          feed_name: string
          feed_name_ar?: string | null
          feed_url: string
          filters?: Json | null
          hashtags?: string[] | null
          id?: string
          include_image?: boolean | null
          is_active?: boolean | null
          last_checked_at?: string | null
          last_item_published_at?: string | null
          post_template?: string | null
          social_account_id?: string | null
          stats?: Json | null
          updated_at?: string
          user_id: string
        }
        Update: {
          auto_post?: boolean | null
          check_interval_minutes?: number | null
          created_at?: string
          feed_name?: string
          feed_name_ar?: string | null
          feed_url?: string
          filters?: Json | null
          hashtags?: string[] | null
          id?: string
          include_image?: boolean | null
          is_active?: boolean | null
          last_checked_at?: string | null
          last_item_published_at?: string | null
          post_template?: string | null
          social_account_id?: string | null
          stats?: Json | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "rss_feeds_social_account_id_fkey"
            columns: ["social_account_id"]
            isOneToOne: false
            referencedRelation: "social_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_prompts: {
        Row: {
          created_at: string
          id: string
          is_favorite: boolean | null
          is_public: boolean | null
          original_idea: string | null
          output_style: string | null
          platform: string | null
          prompt_content: string
          share_id: string | null
          title: string
          tool_type: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_favorite?: boolean | null
          is_public?: boolean | null
          original_idea?: string | null
          output_style?: string | null
          platform?: string | null
          prompt_content: string
          share_id?: string | null
          title: string
          tool_type?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_favorite?: boolean | null
          is_public?: boolean | null
          original_idea?: string | null
          output_style?: string | null
          platform?: string | null
          prompt_content?: string
          share_id?: string | null
          title?: string
          tool_type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      scheduled_posts: {
        Row: {
          content: string
          content_ar: string | null
          created_at: string
          engagement_stats: Json | null
          error_message: string | null
          id: string
          is_recurring: boolean | null
          link_preview: Json | null
          link_url: string | null
          max_retries: number | null
          media_type: string | null
          media_urls: string[] | null
          post_id: string | null
          post_url: string | null
          publish_result: Json | null
          recurrence_rule: Json | null
          retry_count: number | null
          scheduled_for: string
          social_account_id: string | null
          source: string | null
          source_reference: string | null
          status: string
          timezone: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          content_ar?: string | null
          created_at?: string
          engagement_stats?: Json | null
          error_message?: string | null
          id?: string
          is_recurring?: boolean | null
          link_preview?: Json | null
          link_url?: string | null
          max_retries?: number | null
          media_type?: string | null
          media_urls?: string[] | null
          post_id?: string | null
          post_url?: string | null
          publish_result?: Json | null
          recurrence_rule?: Json | null
          retry_count?: number | null
          scheduled_for: string
          social_account_id?: string | null
          source?: string | null
          source_reference?: string | null
          status?: string
          timezone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: string
          content_ar?: string | null
          created_at?: string
          engagement_stats?: Json | null
          error_message?: string | null
          id?: string
          is_recurring?: boolean | null
          link_preview?: Json | null
          link_url?: string | null
          max_retries?: number | null
          media_type?: string | null
          media_urls?: string[] | null
          post_id?: string | null
          post_url?: string | null
          publish_result?: Json | null
          recurrence_rule?: Json | null
          retry_count?: number | null
          scheduled_for?: string
          social_account_id?: string | null
          source?: string | null
          source_reference?: string | null
          status?: string
          timezone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "scheduled_posts_social_account_id_fkey"
            columns: ["social_account_id"]
            isOneToOne: false
            referencedRelation: "social_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      services: {
        Row: {
          created_at: string
          description: string | null
          description_ar: string | null
          display_order: number
          id: string
          image: string | null
          link: string | null
          published: boolean
          title: string
          title_ar: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          description_ar?: string | null
          display_order?: number
          id?: string
          image?: string | null
          link?: string | null
          published?: boolean
          title: string
          title_ar: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          description_ar?: string | null
          display_order?: number
          id?: string
          image?: string | null
          link?: string | null
          published?: boolean
          title?: string
          title_ar?: string
          updated_at?: string
        }
        Relationships: []
      }
      skill_import_logs: {
        Row: {
          created_at: string
          end_page: number | null
          errors: string | null
          fetched: number | null
          id: string
          source: string
          start_page: number | null
          status: string
          upserted: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          end_page?: number | null
          errors?: string | null
          fetched?: number | null
          id?: string
          source?: string
          start_page?: number | null
          status?: string
          upserted?: number | null
        }
        Update: {
          created_at?: string
          end_page?: number | null
          errors?: string | null
          fetched?: number | null
          id?: string
          source?: string
          start_page?: number | null
          status?: string
          upserted?: number | null
        }
        Relationships: []
      }
      skills: {
        Row: {
          author: string | null
          author_avatar: string | null
          branch: string | null
          content: string | null
          created_at: string
          description: string | null
          external_id: string
          forks: number
          github_url: string | null
          id: string
          installs: number
          name: string
          occupation: string | null
          path: string | null
          published: boolean
          source: string
          source_updated_at: string | null
          stars: number
          tags: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author?: string | null
          author_avatar?: string | null
          branch?: string | null
          content?: string | null
          created_at?: string
          description?: string | null
          external_id: string
          forks?: number
          github_url?: string | null
          id?: string
          installs?: number
          name: string
          occupation?: string | null
          path?: string | null
          published?: boolean
          source?: string
          source_updated_at?: string | null
          stars?: number
          tags?: string[]
          updated_at?: string
        }
        Update: {
          author?: string | null
          author_avatar?: string | null
          branch?: string | null
          content?: string | null
          created_at?: string
          description?: string | null
          external_id?: string
          forks?: number
          github_url?: string | null
          id?: string
          installs?: number
          name?: string
          occupation?: string | null
          path?: string | null
          published?: boolean
          source?: string
          source_updated_at?: string | null
          stars?: number
          tags?: string[]
          updated_at?: string
        }
        Relationships: []
      }
      social_accounts: {
        Row: {
          access_token: string | null
          account_id: string
          account_name: string
          account_type: string
          created_at: string
          followers_count: number | null
          id: string
          is_active: boolean | null
          last_synced_at: string | null
          metadata: Json | null
          permissions: string[] | null
          platform: string
          profile_picture: string | null
          token_expires_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          access_token?: string | null
          account_id: string
          account_name: string
          account_type?: string
          created_at?: string
          followers_count?: number | null
          id?: string
          is_active?: boolean | null
          last_synced_at?: string | null
          metadata?: Json | null
          permissions?: string[] | null
          platform: string
          profile_picture?: string | null
          token_expires_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          access_token?: string | null
          account_id?: string
          account_name?: string
          account_type?: string
          created_at?: string
          followers_count?: number | null
          id?: string
          is_active?: boolean | null
          last_synced_at?: string | null
          metadata?: Json | null
          permissions?: string[] | null
          platform?: string
          profile_picture?: string | null
          token_expires_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      social_analyzer_leads: {
        Row: {
          company_name: string
          created_at: string
          email: string
          full_name: string
          id: string
          industry: string | null
          phone: string
        }
        ComputedFields: never
        Insert: {
          company_name: string
          created_at?: string
          email: string
          full_name: string
          id?: string
          industry?: string | null
          phone: string
        }
        Update: {
          company_name?: string
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          industry?: string | null
          phone?: string
        }
        Relationships: []
      }
      social_analyzer_usage: {
        Row: {
          created_at: string
          id: string
          platform: string | null
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          platform?: string | null
          url: string
        }
        Update: {
          created_at?: string
          id?: string
          platform?: string | null
          url?: string
        }
        Relationships: []
      }
      team_members: {
        Row: {
          created_at: string
          description: string
          description_ar: string
          display_order: number
          email: string
          facebook: string
          id: string
          image: string
          linkedin: string
          name: string
          name_ar: string
          published: boolean
          title: string
          title_ar: string
          twitter: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          description_ar?: string
          display_order?: number
          email?: string
          facebook?: string
          id?: string
          image?: string
          linkedin?: string
          name: string
          name_ar: string
          published?: boolean
          title: string
          title_ar: string
          twitter?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          description_ar?: string
          display_order?: number
          email?: string
          facebook?: string
          id?: string
          image?: string
          linkedin?: string
          name?: string
          name_ar?: string
          published?: boolean
          title?: string
          title_ar?: string
          twitter?: string
          updated_at?: string
        }
        Relationships: []
      }
      tool_faqs: {
        Row: {
          answer: string
          answer_ar: string | null
          created_at: string
          display_order: number | null
          id: string
          question: string
          question_ar: string | null
          tool_id: string
        }
        ComputedFields: never
        Insert: {
          answer: string
          answer_ar?: string | null
          created_at?: string
          display_order?: number | null
          id?: string
          question: string
          question_ar?: string | null
          tool_id: string
        }
        Update: {
          answer?: string
          answer_ar?: string | null
          created_at?: string
          display_order?: number | null
          id?: string
          question?: string
          question_ar?: string | null
          tool_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tool_faqs_tool_id_fkey"
            columns: ["tool_id"]
            isOneToOne: false
            referencedRelation: "ai_tools"
            referencedColumns: ["id"]
          },
        ]
      }
      tool_how_it_works: {
        Row: {
          created_at: string
          description: string | null
          description_ar: string | null
          icon: string | null
          id: string
          step_number: number
          title: string
          title_ar: string | null
          tool_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          description_ar?: string | null
          icon?: string | null
          id?: string
          step_number?: number
          title: string
          title_ar?: string | null
          tool_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          description_ar?: string | null
          icon?: string | null
          id?: string
          step_number?: number
          title?: string
          title_ar?: string | null
          tool_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tool_how_it_works_tool_id_fkey"
            columns: ["tool_id"]
            isOneToOne: false
            referencedRelation: "ai_tools"
            referencedColumns: ["id"]
          },
        ]
      }
      tool_reviews: {
        Row: {
          created_at: string
          id: string
          rating: number
          review_text: string | null
          tool_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          rating: number
          review_text?: string | null
          tool_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          rating?: number
          review_text?: string | null
          tool_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tool_reviews_tool_id_fkey"
            columns: ["tool_id"]
            isOneToOne: false
            referencedRelation: "ai_tools"
            referencedColumns: ["id"]
          },
        ]
      }
      tool_screenshots: {
        Row: {
          caption: string | null
          caption_ar: string | null
          created_at: string
          display_order: number | null
          id: string
          image_url: string
          tool_id: string
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          caption_ar?: string | null
          created_at?: string
          display_order?: number | null
          id?: string
          image_url: string
          tool_id: string
        }
        Update: {
          caption?: string | null
          caption_ar?: string | null
          created_at?: string
          display_order?: number | null
          id?: string
          image_url?: string
          tool_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tool_screenshots_tool_id_fkey"
            columns: ["tool_id"]
            isOneToOne: false
            referencedRelation: "ai_tools"
            referencedColumns: ["id"]
          },
        ]
      }
      tool_suggestions: {
        Row: {
          admin_notes: string | null
          category: string | null
          created_at: string
          description: string | null
          id: string
          status: string
          suggested_by_email: string
          suggested_by_name: string
          suggested_by_phone: string | null
          tool_name: string
          tool_url: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          category?: string | null
          created_at?: string
          description?: string | null
          id?: string
          status?: string
          suggested_by_email: string
          suggested_by_name: string
          suggested_by_phone?: string | null
          tool_name: string
          tool_url: string
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          category?: string | null
          created_at?: string
          description?: string | null
          id?: string
          status?: string
          suggested_by_email?: string
          suggested_by_name?: string
          suggested_by_phone?: string | null
          tool_name?: string
          tool_url?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_quotas: {
        Row: {
          created_at: string
          current_campaigns: number | null
          current_month_posts: number | null
          current_month_replies: number | null
          current_social_accounts: number | null
          features: Json | null
          id: string
          max_auto_replies_per_month: number | null
          max_campaigns: number | null
          max_rss_feeds: number | null
          max_scheduled_posts_per_month: number | null
          max_social_accounts: number | null
          plan_type: string
          quota_reset_date: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          current_campaigns?: number | null
          current_month_posts?: number | null
          current_month_replies?: number | null
          current_social_accounts?: number | null
          features?: Json | null
          id?: string
          max_auto_replies_per_month?: number | null
          max_campaigns?: number | null
          max_rss_feeds?: number | null
          max_scheduled_posts_per_month?: number | null
          max_social_accounts?: number | null
          plan_type?: string
          quota_reset_date?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          current_campaigns?: number | null
          current_month_posts?: number | null
          current_month_replies?: number | null
          current_social_accounts?: number | null
          features?: Json | null
          id?: string
          max_auto_replies_per_month?: number | null
          max_campaigns?: number | null
          max_rss_feeds?: number | null
          max_scheduled_posts_per_month?: number | null
          max_social_accounts?: number | null
          plan_type?: string
          quota_reset_date?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          assigned_at: string | null
          assigned_by: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_at?: string | null
          assigned_by?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          assigned_at?: string | null
          assigned_by?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      videos: {
        Row: {
          author: string
          category: string
          created_at: string
          description: string
          description_ar: string
          duration: string
          featured: boolean
          id: string
          likes: string | null
          published: boolean
          thumbnail: string | null
          title: string
          title_ar: string
          video_url: string | null
          views: string | null
          youtube_url: string | null
        }
        ComputedFields: never
        Insert: {
          author?: string
          category: string
          created_at?: string
          description: string
          description_ar: string
          duration: string
          featured?: boolean
          id?: string
          likes?: string | null
          published?: boolean
          thumbnail?: string | null
          title: string
          title_ar: string
          video_url?: string | null
          views?: string | null
          youtube_url?: string | null
        }
        Update: {
          author?: string
          category?: string
          created_at?: string
          description?: string
          description_ar?: string
          duration?: string
          featured?: boolean
          id?: string
          likes?: string | null
          published?: boolean
          thumbnail?: string | null
          title?: string
          title_ar?: string
          video_url?: string | null
          views?: string | null
          youtube_url?: string | null
        }
        Relationships: []
      }
      website_analyzer_usage: {
        Row: {
          created_at: string
          id: string
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          url: string
        }
        Update: {
          created_at?: string
          id?: string
          url?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_current_user_role: {
        Args: Record<PropertyKey, never>
        Returns: Database["public"]["Enums"]["app_role"]
      }
      get_social_analyzer_usage_count: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      get_website_analyzer_usage_count: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
