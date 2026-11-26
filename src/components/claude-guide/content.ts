export const modules = [
  { title: 'البداية مع Claude Code', duration: '٢٠', level: 'مبتدئ', points: ['Claude Code مساعد برمجي يعمل داخل مشروعك؛ يمكنه قراءة الملفات واقتراح تعديلات وتشغيل أدوات بإذنك.', 'ابدأ بمهمة محددة واذكر النتيجة المطلوبة، ثم راجع الخطة قبل تنفيذ تغييرات كبيرة.', 'هذا الدليل محاكاة تعليمية فقط: لا يتصل بنموذج ولا يقرأ ملفات جهازك.', 'في الاستخدام الحقيقي تحتاج إلى تثبيت Claude Code وتسجيل الدخول؛ راجع الصلاحيات ولا تشارك الأسرار.'], code: 'claude\n> Explain the project structure before making changes.' },
  { title: 'أوامر Slash', duration: '١٥', level: 'مبتدئ', points: ['تبدأ الأوامر التفاعلية بعلامة / وتُكتب داخل جلسة Claude Code، لا في طرفية النظام العادية.', 'يعرض /help المساعدة والأوامر المتاحة في نسختك.', 'يبدأ /clear سياق محادثة جديدًا؛ لا يحذف ملفات مشروعك.', 'يلخّص /compact المحادثة لتقليل حجم السياق، ويمكنك تحديد ما ينبغي الاحتفاظ به.'], code: '/help\n/compact Keep the API decisions and pending tests.\n/clear' },
  { title: 'الذاكرة وملف CLAUDE.md', duration: '٤٥', level: 'مبتدئ', points: ['CLAUDE.md ملف Markdown لتعليمات المشروع المتكررة، مثل أسلوب الشيفرة وأوامر الاختبار.', 'يساعد /init في إنشاء تعليمات أولية من المشروع؛ راجعها وصحّحها بدل اعتمادها دون قراءة.', 'يتيح /memory إدارة ملفات الذاكرة والتعليمات؛ قد تختلف واجهته حسب الإصدار.', 'اجعل التعليمات قصيرة وقابلة للتحقق، ولا تضع كلمات مرور أو مفاتيح وصول في الملف.'], code: '# Project instructions\n- Use TypeScript and small functions.\n- Run npm test before finishing.\n- Never commit secrets.' },
  { title: 'إعداد Claude Code لمشروعك', duration: '٤٥', level: 'مبتدئ', points: ['افتح جلسة Claude Code من مجلد المشروع حتى تكون الملفات ذات الصلة في نطاق العمل.', 'راجع إعدادات المشروع في .claude/settings.json، والإعدادات الشخصية المحلية في .claude/settings.local.json.', 'تتحكم permissions في الأدوات المسموحة والممنوعة؛ ابدأ بأقل صلاحيات لازمة.', 'احتفظ بالإعدادات المشتركة في المستودع، واستبعد الإعدادات المحلية والأسرار من المشاركة.'], code: '{\n  "permissions": {\n    "allow": ["Bash(npm test)"],\n    "deny": ["Read(.env)", "Read(.env.*)"]\n  }\n}' },
  { title: 'الأوامر بالتفصيل', duration: '٣٠', level: 'متوسط', points: ['استخدم /model لاختيار النموذج المتاح لحسابك؛ الخيارات تختلف حسب الاشتراك والإصدار.', 'يعرض /cost إحصاءات استخدام الجلسة؛ لا تفترض أنه يطابق فاتورة كل نوع حساب.', 'يمكن أن يتضمن /review مراجعة طلب سحب في إصدارات تدعمه؛ تحقق من /help، ويمكنك طلب مراجعة التغييرات بلغة طبيعية.', 'احفظ القرارات المهمة في CLAUDE.md؛ /compact يلخّص السياق لكنه ليس بديلًا عن توثيق المشروع.'], code: '/model\n/cost\n> Review my diff for bugs and missing tests.' },
  { title: 'الـ Hooks', duration: '٣٠', level: 'متوسط', points: ['hooks إجراءات تنفّذ عند أحداث محددة، مثل ما قبل استخدام أداة أو بعده.', 'يتيح PostToolUse تشغيل فحص أو تنسيق بعد تعديل ملف؛ يحدد matcher الأدوات المستهدفة.', 'أوامر hooks تعمل على جهازك بصلاحياته؛ افحص مصدرها وتجنب تشغيل شيفرة غير موثوقة.', 'اختبر hook في مشروع تجريبي أولًا، وراقب أثره على الوقت والأخطاء.'], code: '{\n  "hooks": {\n    "PostToolUse": [{\n      "matcher": "Edit|Write",\n      "hooks": [{ "type": "command", "command": "npm run lint" }]\n    }]\n  }\n}' },
  { title: 'الـ Skills والإضافات', duration: '٣٠', level: 'متوسط', points: ['skills تعليمات قابلة لإعادة الاستخدام، تُعرّف عادة في ملف SKILL.md مع بيانات تعريف في بدايته.', 'ضع مهارة خاصة بالمشروع داخل .claude/skills/<name>/SKILL.md.', 'يمكن استدعاء مهارة باسمها مثل /explain-code، وقد يستخدمها Claude تلقائيًا عندما يناسب وصفها المهمة.', 'قد تجمع الإضافات skills وhooks وخوادم MCP؛ راجع محتواها وصلاحياتها قبل تثبيتها.'], code: '---\nname: explain-code\ndescription: Explain code with examples\n---\nExplain the selected code, then identify edge cases.' },
  { title: 'خوادم MCP', duration: '٤٠', level: 'متقدم', points: ['MCP بروتوكول يربط المساعد بأدوات ومصادر بيانات خارجية عبر خوادم محددة.', 'أضف خادمًا موثوقًا باستخدام claude mcp add من طرفية النظام؛ نوع النقل قد يكون HTTP أو stdio.', 'راجع /mcp داخل الجلسة لمعرفة حالة الخوادم وإدارة الاتصال.', 'لا تمنح الوصول إلى بيانات حساسة إلا عند الحاجة؛ راجع الأدوات وطلبات التفويض واحفظ الرموز خارج ملفات المشروع.'], code: '# System terminal — replace with your trusted server URL\nclaude mcp add --transport http docs https://your-server.example/mcp\n\n# Inside Claude Code\n/mcp' },
];
export const reference = [
  { command: '/help', description: 'عرض المساعدة والأوامر المتاحة.' },
  { command: '/init', description: 'إنشاء تعليمات أولية في CLAUDE.md للمشروع.' },
  { command: '/clear', description: 'مسح سياق المحادثة، دون حذف ملفات المشروع.' },
  { command: '/compact', description: 'تلخيص المحادثة وتقليل حجم السياق.' },
  { command: '/memory', description: 'إدارة ملفات الذاكرة والتعليمات.' },
  { command: '/model', description: 'اختيار نموذج متاح لحسابك.' },
  { command: '/cost', description: 'عرض إحصاءات استخدام الجلسة.' },
  { command: '/review', description: 'مراجعة طلب سحب في الإصدارات التي تدعم الأمر.' },
  { command: '/mcp', description: 'عرض خوادم MCP وإدارة اتصالاتها.' },
];
export function simulateCommand(input: string): string {
  const command = input.trim().split(/\s+/)[0]?.toLowerCase();
  switch (command) {
    case '/help': return 'Available commands (simulation):\n/help /init /clear /compact /memory /model /cost /review';
    case '/init': return '✓ Created CLAUDE.md (simulation only — no local files changed)\n# Project instructions\n- Review changes and run tests.';
    case '/clear': return '✓ Conversation context cleared. Project files are unchanged.';
    case '/compact': return '✓ Conversation summarized. Decisions and pending tasks preserved (simulation).';
    case '/memory': return 'Memory files (simulation):\n./CLAUDE.md — shared project instructions\n~/.claude/CLAUDE.md — personal instructions';
    case '/model': return 'Model picker (simulation). Actual choices depend on your account and version.\nNo model is connected to this terminal.';
    case '/cost': return 'Simulation usage: 0 tokens · $0.00\nNo API calls have been made.';
    case '/review': return 'Simulated review:\n✓ Check input validation\n✓ Inspect error handling\n✓ Add tests for edge cases\nNo repository or pull request is connected.';
    default: return 'أمر غير معروف، جرّب /help';
  }
}
export function buildMarkdown(project: string, stack: string, test: string, notes: string) {
  return `# ${project.trim() || 'My project'}\n\n## Stack\n${stack.trim() || 'Describe the project stack.'}\n\n## Testing\n${test.trim() ? `Run: ${test.trim()}` : 'Specify the test command before making changes.'}\n\n## Code style\n${notes.trim() || 'Follow existing conventions. Keep changes focused.'}\n\n## Safety\n- Never commit secrets.\n- Review changes and report test results.\n`;
}
export const questions = [
  { question: 'أين تكتب /help؟', options: ['داخل جلسة Claude Code', 'في ملف CSS', 'في شريط عنوان المتصفح'], answer: 0, explanation: 'أوامر Slash تُكتب داخل الجلسة التفاعلية؛ أما claude فهو أمر تشغيل من طرفية النظام.' },
  { question: 'ما وظيفة CLAUDE.md؟', options: ['تخزين مفاتيح الوصول', 'توثيق تعليمات المشروع المتكررة', 'استبدال جميع ملفات الشيفرة'], answer: 1, explanation: 'يحتوي CLAUDE.md على تعليمات العمل والأسلوب والاختبارات، وليس الأسرار أو شيفرة المشروع.' },
  { question: 'ماذا يفعل /clear؟', options: ['يحذف المشروع', 'يغيّر النموذج', 'يمسح سياق المحادثة'], answer: 2, explanation: 'يبدأ سياقًا جديدًا دون حذف ملفات المشروع أو التراجع عن التعديلات المحفوظة.' },
  { question: 'متى يفيد PostToolUse hook؟', options: ['لتشغيل فحص بعد استخدام أداة محددة', 'لشراء اشتراك', 'لتغيير لغة النظام'], answer: 0, explanation: 'يربط PostToolUse إجراءً بحدث بعد تنفيذ أداة، مثل تشغيل فحص بعد Edit أو Write.' },
  { question: 'لماذا تُستخدم خوادم MCP؟', options: ['لتغيير خط الطرفية', 'لربط المساعد بأدوات ومصادر بيانات', 'لتجاوز جميع الصلاحيات'], answer: 1, explanation: 'يوفر MCP اتصالًا منظمًا بالأدوات والبيانات؛ لا يلغي ضرورة مراجعة الصلاحيات والثقة بالمصدر.' },
];
export function suggestedModule(score: number) { return score <= 2 ? 0 : score <= 4 ? 4 : 5; }
