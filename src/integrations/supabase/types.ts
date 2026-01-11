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
    PostgrestVersion: "12.2.3 (519615d)"
  }
  public: {
    Tables: {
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
          website: string
        }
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
          website?: string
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
      courses: {
        Row: {
          category: string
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
        Insert: {
          category: string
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
      user_roles: {
        Row: {
          assigned_at: string | null
          assigned_by: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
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
          views: string | null
          youtube_url: string | null
        }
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
          views?: string | null
          youtube_url?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_current_user_role: {
        Args: never
        Returns: Database["public"]["Enums"]["app_role"]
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
