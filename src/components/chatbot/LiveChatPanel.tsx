import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
  Search, Send, MoreVertical, Phone, Video,
  User, Bot, Clock, Tag, Archive, Trash2,
  MessageSquare, Filter, UserCheck, UserX,
  Smile, Paperclip, Image, Mic
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface Subscriber {
  id: number;
  name: string;
  lastMessage: string;
  time: string;
  unread: number;
  status: 'online' | 'offline';
  avatar?: string;
}

interface Message {
  id: number;
  sender: 'user' | 'bot' | 'agent';
  content: string;
  time: string;
}

const LiveChatPanel = () => {
  const { isRTL } = useLanguage();
  const [selectedSubscriber, setSelectedSubscriber] = useState<Subscriber | null>(null);
  const [messageInput, setMessageInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Demo subscribers
  const subscribers: Subscriber[] = [
    { id: 1, name: 'أحمد محمد', lastMessage: 'أريد معرفة المزيد عن الخدمات', time: '2 دقيقة', unread: 3, status: 'online' },
    { id: 2, name: 'سارة علي', lastMessage: 'شكراً جزيلاً على المساعدة', time: '5 دقائق', unread: 0, status: 'online' },
    { id: 3, name: 'محمد خالد', lastMessage: 'متى يمكنني الحصول على العرض؟', time: '10 دقائق', unread: 1, status: 'offline' },
    { id: 4, name: 'فاطمة أحمد', lastMessage: 'هل لديكم فروع أخرى؟', time: '30 دقيقة', unread: 0, status: 'offline' },
    { id: 5, name: 'خالد عبدالله', lastMessage: 'أحتاج دعم فني', time: '1 ساعة', unread: 2, status: 'online' },
    { id: 6, name: 'نورة سعيد', lastMessage: 'ممتاز، سأفكر في الأمر', time: '2 ساعة', unread: 0, status: 'offline' },
  ];

  // Demo messages
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, sender: 'user', content: 'مرحباً، أريد الاستفسار عن خدماتكم', time: '10:30 ص' },
    { id: 2, sender: 'bot', content: 'أهلاً بك! يسعدني مساعدتك. ما الخدمة التي تهتم بها؟', time: '10:30 ص' },
    { id: 3, sender: 'user', content: 'أريد معرفة المزيد عن باقات الشات بوت', time: '10:31 ص' },
    { id: 4, sender: 'bot', content: 'لدينا 3 باقات:\n1. المبتدئ: $15/شهر - 500 محادثة\n2. الأعمال: $35/شهر - 2000 محادثة\n3. المؤسسات: $60/شهر - غير محدود\n\nأي باقة تناسبك؟', time: '10:31 ص' },
    { id: 5, sender: 'user', content: 'باقة الأعمال تبدو مناسبة، هل يمكنني التجربة أولاً؟', time: '10:32 ص' },
    { id: 6, sender: 'agent', content: 'مرحباً! أنا أحمد من فريق المبيعات. نعم بالتأكيد، نوفر تجربة مجانية لمدة 60 يوم. هل تريد أن أفعّلها لك الآن؟', time: '10:33 ص' },
  ]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = () => {
    if (!messageInput.trim()) return;
    
    const newMessage: Message = {
      id: messages.length + 1,
      sender: 'agent',
      content: messageInput,
      time: new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })
    };
    
    setMessages([...messages, newMessage]);
    setMessageInput('');
  };

  const filteredSubscribers = subscribers.filter(sub =>
    sub.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-280px)] min-h-[600px]">
      {/* Subscribers List */}
      <Card className="lg:col-span-1 flex flex-col">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">
              {isRTL ? 'المحادثات' : 'Conversations'}
            </CardTitle>
            <Badge variant="secondary">{subscribers.length}</Badge>
          </div>
          <div className="relative mt-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={isRTL ? 'بحث...' : 'Search...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </CardHeader>
        <CardContent className="flex-1 p-0">
          <ScrollArea className="h-full">
            {filteredSubscribers.map((subscriber) => (
              <div
                key={subscriber.id}
                onClick={() => setSelectedSubscriber(subscriber)}
                className={`flex items-center gap-3 p-4 cursor-pointer hover:bg-muted/50 transition-colors border-b ${
                  selectedSubscriber?.id === subscriber.id ? 'bg-muted' : ''
                }`}
              >
                <div className="relative">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-white font-semibold">
                    {subscriber.name.charAt(0)}
                  </div>
                  <span
                    className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-background ${
                      subscriber.status === 'online' ? 'bg-green-500' : 'bg-gray-400'
                    }`}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="font-medium truncate">{subscriber.name}</p>
                    <span className="text-xs text-muted-foreground">{subscriber.time}</span>
                  </div>
                  <p className="text-sm text-muted-foreground truncate">{subscriber.lastMessage}</p>
                </div>
                {subscriber.unread > 0 && (
                  <Badge className="bg-primary">{subscriber.unread}</Badge>
                )}
              </div>
            ))}
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Chat Area */}
      <Card className="lg:col-span-2 flex flex-col">
        {selectedSubscriber ? (
          <>
            {/* Chat Header */}
            <CardHeader className="pb-3 border-b">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-white font-semibold">
                      {selectedSubscriber.name.charAt(0)}
                    </div>
                    <span
                      className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-background ${
                        selectedSubscriber.status === 'online' ? 'bg-green-500' : 'bg-gray-400'
                      }`}
                    />
                  </div>
                  <div>
                    <p className="font-medium">{selectedSubscriber.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {selectedSubscriber.status === 'online'
                        ? isRTL ? 'متصل الآن' : 'Online now'
                        : isRTL ? 'آخر ظهور: ' + selectedSubscriber.time : 'Last seen: ' + selectedSubscriber.time}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="gap-1">
                    <Bot className="h-3 w-3" />
                    {isRTL ? 'بوت نشط' : 'Bot Active'}
                  </Badge>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>
                        <User className="h-4 w-4 mr-2" />
                        {isRTL ? 'عرض الملف الشخصي' : 'View Profile'}
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Tag className="h-4 w-4 mr-2" />
                        {isRTL ? 'إضافة تصنيف' : 'Add Label'}
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <UserX className="h-4 w-4 mr-2" />
                        {isRTL ? 'إيقاف البوت' : 'Disable Bot'}
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive">
                        <Archive className="h-4 w-4 mr-2" />
                        {isRTL ? 'أرشفة المحادثة' : 'Archive Chat'}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </CardHeader>

            {/* Messages Area */}
            <CardContent className="flex-1 p-4 overflow-hidden">
              <ScrollArea className="h-full pr-4">
                <div className="space-y-4">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.sender === 'user' ? 'justify-start' : 'justify-end'}`}
                    >
                      <div
                        className={`max-w-[70%] rounded-2xl px-4 py-2 ${
                          message.sender === 'user'
                            ? 'bg-muted text-foreground rounded-tl-none'
                            : message.sender === 'bot'
                            ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-tr-none'
                            : 'bg-primary text-primary-foreground rounded-tr-none'
                        }`}
                      >
                        {message.sender !== 'user' && (
                          <div className="flex items-center gap-1 mb-1 text-xs opacity-70">
                            {message.sender === 'bot' ? (
                              <>
                                <Bot className="h-3 w-3" />
                                <span>Bot</span>
                              </>
                            ) : (
                              <>
                                <User className="h-3 w-3" />
                                <span>{isRTL ? 'أنت' : 'You'}</span>
                              </>
                            )}
                          </div>
                        )}
                        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                        <p className={`text-xs mt-1 ${
                          message.sender === 'user' ? 'text-muted-foreground' : 'opacity-70'
                        }`}>
                          {message.time}
                        </p>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>
            </CardContent>

            {/* Message Input */}
            <div className="p-4 border-t">
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" className="flex-shrink-0">
                  <Paperclip className="h-5 w-5" />
                </Button>
                <Button variant="ghost" size="icon" className="flex-shrink-0">
                  <Image className="h-5 w-5" />
                </Button>
                <Input
                  placeholder={isRTL ? 'اكتب رسالتك...' : 'Type your message...'}
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  className="flex-1"
                />
                <Button variant="ghost" size="icon" className="flex-shrink-0">
                  <Smile className="h-5 w-5" />
                </Button>
                <Button onClick={handleSendMessage} className="flex-shrink-0">
                  <Send className="h-5 w-5" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <MessageSquare className="h-16 w-16 mx-auto text-muted-foreground/30 mb-4" />
              <p className="text-lg font-medium text-muted-foreground">
                {isRTL ? 'اختر محادثة للبدء' : 'Select a conversation to start'}
              </p>
              <p className="text-sm text-muted-foreground/70 mt-1">
                {isRTL ? 'اختر من القائمة على اليسار' : 'Choose from the list on the left'}
              </p>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};

export default LiveChatPanel;
