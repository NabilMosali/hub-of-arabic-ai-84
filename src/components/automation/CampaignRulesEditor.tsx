import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCampaignRules, useCreateRule, CampaignRule } from '@/hooks/useAutomation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus, Trash2, GripVertical, MessageSquare, Lock, Zap } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface CampaignRulesEditorProps {
  campaignId: string;
}

const CampaignRulesEditor = ({ campaignId }: CampaignRulesEditorProps) => {
  const { isRTL } = useLanguage();
  const { data: rules = [], isLoading, refetch } = useCampaignRules(campaignId);
  const createRule = useCreateRule();
  
  const [isAdding, setIsAdding] = useState(false);
  const [newRule, setNewRule] = useState({
    rule_name: '',
    rule_type: 'keyword' as const,
    keywords: '',
    public_reply_template: '',
    public_reply_template_ar: '',
    private_reply_template: '',
    private_reply_template_ar: '',
    priority: 1,
    is_active: true
  });

  const handleAddRule = async () => {
    if (!newRule.rule_name) return;
    
    await createRule.mutateAsync({
      campaign_id: campaignId,
      rule_name: newRule.rule_name,
      rule_type: newRule.rule_type,
      keywords: newRule.keywords.split(',').map(k => k.trim()).filter(Boolean),
      public_reply_template: newRule.public_reply_template || null,
      public_reply_template_ar: newRule.public_reply_template_ar || null,
      private_reply_template: newRule.private_reply_template || null,
      private_reply_template_ar: newRule.private_reply_template_ar || null,
      priority: newRule.priority,
      is_active: newRule.is_active
    });
    
    setNewRule({
      rule_name: '',
      rule_type: 'keyword',
      keywords: '',
      public_reply_template: '',
      public_reply_template_ar: '',
      private_reply_template: '',
      private_reply_template_ar: '',
      priority: 1,
      is_active: true
    });
    setIsAdding(false);
    refetch();
  };

  const handleDeleteRule = async (id: string) => {
    if (!confirm(isRTL ? 'هل أنت متأكد من حذف هذه القاعدة؟' : 'Delete this rule?')) return;
    
    const { error } = await supabase
      .from('campaign_rules')
      .delete()
      .eq('id', id);
    
    if (error) {
      toast.error(isRTL ? 'فشل الحذف' : 'Delete failed');
    } else {
      toast.success(isRTL ? 'تم الحذف' : 'Deleted');
      refetch();
    }
  };

  const handleToggleActive = async (rule: CampaignRule) => {
    const { error } = await supabase
      .from('campaign_rules')
      .update({ is_active: !rule.is_active })
      .eq('id', rule.id);
    
    if (!error) {
      refetch();
    }
  };

  const ruleTypeLabels = {
    keyword: { ar: 'كلمات مفتاحية', en: 'Keywords' },
    exact_match: { ar: 'مطابقة تامة', en: 'Exact Match' },
    regex: { ar: 'تعبير نمطي', en: 'Regex' },
    sentiment: { ar: 'تحليل المشاعر', en: 'Sentiment' },
    contains_any: { ar: 'يحتوي أي من', en: 'Contains Any' },
    contains_all: { ar: 'يحتوي الكل', en: 'Contains All' }
  };

  return (
    <div className="space-y-4">
      {/* Existing Rules */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2].map(i => (
            <div key={i} className="h-20 bg-muted animate-pulse rounded" />
          ))}
        </div>
      ) : rules.length === 0 && !isAdding ? (
        <div className="text-center py-8 text-muted-foreground">
          <Zap className="h-12 w-12 mx-auto mb-2 opacity-50" />
          <p>{isRTL ? 'لا توجد قواعد بعد' : 'No rules yet'}</p>
          <Button 
            variant="outline" 
            size="sm" 
            className="mt-2"
            onClick={() => setIsAdding(true)}
          >
            <Plus className="h-4 w-4 mr-2" />
            {isRTL ? 'إضافة قاعدة' : 'Add Rule'}
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {rules.map((rule, index) => (
            <Card key={rule.id} className={`${!rule.is_active ? 'opacity-50' : ''}`}>
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="mt-1 text-muted-foreground cursor-move">
                    <GripVertical className="h-5 w-5" />
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{rule.rule_name}</span>
                        <Badge variant="outline" className="text-xs">
                          {isRTL ? ruleTypeLabels[rule.rule_type]?.ar : ruleTypeLabels[rule.rule_type]?.en}
                        </Badge>
                        <Badge variant="secondary" className="text-xs">
                          #{index + 1}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2">
                        <Switch 
                          checked={rule.is_active}
                          onCheckedChange={() => handleToggleActive(rule)}
                        />
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-destructive"
                          onClick={() => handleDeleteRule(rule.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    
                    {rule.keywords.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {rule.keywords.map((keyword, i) => (
                          <Badge key={i} variant="secondary" className="text-xs">
                            {keyword}
                          </Badge>
                        ))}
                      </div>
                    )}
                    
                    <div className="grid md:grid-cols-2 gap-2 text-sm">
                      {rule.public_reply_template && (
                        <div className="flex items-start gap-1 text-muted-foreground">
                          <MessageSquare className="h-4 w-4 mt-0.5 shrink-0" />
                          <span className="truncate">{rule.public_reply_template}</span>
                        </div>
                      )}
                      {rule.private_reply_template && (
                        <div className="flex items-start gap-1 text-muted-foreground">
                          <Lock className="h-4 w-4 mt-0.5 shrink-0" />
                          <span className="truncate">{rule.private_reply_template}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add Rule Form */}
      {isAdding ? (
        <Card className="border-primary/50">
          <CardContent className="p-4 space-y-4">
            <h4 className="font-medium">{isRTL ? 'إضافة قاعدة جديدة' : 'Add New Rule'}</h4>
            
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{isRTL ? 'اسم القاعدة' : 'Rule Name'}</Label>
                <Input
                  value={newRule.rule_name}
                  onChange={e => setNewRule({ ...newRule, rule_name: e.target.value })}
                  placeholder={isRTL ? 'مثال: استفسارات السعر' : 'e.g., Price Inquiries'}
                />
              </div>
              <div className="space-y-2">
                <Label>{isRTL ? 'نوع المطابقة' : 'Match Type'}</Label>
                <Select
                  value={newRule.rule_type}
                  onValueChange={value => setNewRule({ ...newRule, rule_type: value as any })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="keyword">{isRTL ? 'كلمات مفتاحية' : 'Keywords'}</SelectItem>
                    <SelectItem value="contains_any">{isRTL ? 'يحتوي أي من' : 'Contains Any'}</SelectItem>
                    <SelectItem value="exact_match">{isRTL ? 'مطابقة تامة' : 'Exact Match'}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>{isRTL ? 'الكلمات المفتاحية (مفصولة بفواصل)' : 'Keywords (comma-separated)'}</Label>
              <Input
                value={newRule.keywords}
                onChange={e => setNewRule({ ...newRule, keywords: e.target.value })}
                placeholder={isRTL ? 'سعر, كم السعر, بكم' : 'price, how much, cost'}
              />
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4" />
                {isRTL ? 'قالب الرد العام' : 'Public Reply Template'}
              </Label>
              <Textarea
                value={newRule.public_reply_template}
                onChange={e => setNewRule({ ...newRule, public_reply_template: e.target.value })}
                placeholder={isRTL ? 'الرد الذي سيظهر كتعليق...' : 'Reply that will appear as a comment...'}
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Lock className="h-4 w-4" />
                {isRTL ? 'قالب الرسالة الخاصة' : 'Private Message Template'}
              </Label>
              <Textarea
                value={newRule.private_reply_template}
                onChange={e => setNewRule({ ...newRule, private_reply_template: e.target.value })}
                placeholder={isRTL ? 'رسالة ستُرسل للمستخدم بشكل خاص...' : 'Message that will be sent privately...'}
                rows={2}
              />
            </div>

            <div className="flex items-center gap-4 pt-2">
              <Button variant="outline" onClick={() => setIsAdding(false)}>
                {isRTL ? 'إلغاء' : 'Cancel'}
              </Button>
              <Button 
                onClick={handleAddRule}
                disabled={!newRule.rule_name || createRule.isPending}
              >
                {createRule.isPending 
                  ? (isRTL ? 'جاري الإضافة...' : 'Adding...') 
                  : (isRTL ? 'إضافة القاعدة' : 'Add Rule')}
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : rules.length > 0 && (
        <Button variant="outline" onClick={() => setIsAdding(true)} className="w-full">
          <Plus className="h-4 w-4 mr-2" />
          {isRTL ? 'إضافة قاعدة جديدة' : 'Add New Rule'}
        </Button>
      )}
    </div>
  );
};

export default CampaignRulesEditor;
