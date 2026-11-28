// Each item here produces a real page. Add entries only when the underlying
// markdown/njk file exists in both /docs and /docs/<locale> so the sidebar never
// hands visitors a 404.
module.exports = [
  {
    group: { en: 'Getting Started', ko: '시작하기', fr: 'Commencer', ja: 'はじめに', 'zh-CN': '入门', 'zh-TW': '開始上手', de: 'Erste Schritte', es: 'Primeros pasos', 'pt-BR': 'Primeiros passos', ru: 'Начало работы', tr: 'Başlarken' },
    items: [
      { slug: 'quickstart', label: { en: 'Quickstart', ko: '빠른 시작', fr: 'Démarrage rapide', ja: 'クイックスタート', 'zh-CN': '快速开始', 'zh-TW': '快速開始', de: 'Schnellstart', es: 'Inicio rápido', 'pt-BR': 'Início rápido', ru: 'Быстрый старт', tr: 'Hızlı başlangıç' } },
      { slug: 'installation', label: { en: 'Installation', ko: '설치', fr: 'Installation', ja: 'インストール', 'zh-CN': '安装', 'zh-TW': '安裝', de: 'Installation', es: 'Instalación', 'pt-BR': 'Instalação', ru: 'Установка', tr: 'Kurulum' } },
      { slug: 'browser-support', label: { en: 'Browser support', ko: '브라우저 지원', fr: 'Compatibilité navigateur', ja: 'ブラウザサポート', 'zh-CN': '浏览器支持', 'zh-TW': '瀏覽器支援', de: 'Browser-Unterstützung', es: 'Compatibilidad de navegadores', 'pt-BR': 'Suporte a navegadores', ru: 'Поддержка браузеров', tr: 'Tarayıcı desteği' } },
      { slug: 'first-session', label: { en: 'First session', ko: '첫 세션', fr: 'Première session', ja: '最初のセッション', 'zh-CN': '第一个会话', 'zh-TW': '第一個工作階段', de: 'Erste Session', es: 'Primera sesión', 'pt-BR': 'Primeira sessão', ru: 'Первая сессия', tr: 'İlk oturum' } },
    ],
  },
  {
    group: { en: 'Workspaces & Terminal', ko: '워크스페이스 & 터미널', fr: 'Espaces de travail & terminal', ja: 'ワークスペース & ターミナル', 'zh-CN': '工作区与终端', 'zh-TW': '工作區與終端機', de: 'Workspaces & Terminal', es: 'Espacios de trabajo y terminal', 'pt-BR': 'Workspaces e Terminal', ru: 'Рабочие пространства и терминал', tr: 'Çalışma alanları & Terminal' },
    items: [
      { slug: 'workspaces-groups', label: { en: 'Workspaces & groups', ko: '워크스페이스와 그룹', fr: 'Espaces de travail & groupes', ja: 'ワークスペースとグループ', 'zh-CN': '工作区与分组', 'zh-TW': '工作區與群組', de: 'Workspaces & Gruppen', es: 'Espacios de trabajo y grupos', 'pt-BR': 'Workspaces e grupos', ru: 'Рабочие пространства и группы', tr: 'Çalışma alanları & gruplar' } },
      { slug: 'tabs-panes', label: { en: 'Tabs, panes & drag-drop', ko: '탭, 창 & 드래그 앤 드롭', fr: 'Onglets, volets & glisser-déposer', ja: 'タブ・ペイン・ドラッグ＆ドロップ', 'zh-CN': '标签页、窗格与拖拽', 'zh-TW': '分頁、窗格與拖放', de: 'Tabs, Panels & Drag-and-Drop', es: 'Pestañas, paneles y arrastrar', 'pt-BR': 'Abas, painéis e arrastar', ru: 'Вкладки, панели и перетаскивание', tr: 'Sekmeler, paneller & sürükle-bırak' } },
      { slug: 'clipboard-context-menus', label: { en: 'Copy, paste & context menus', ko: '복사, 붙여넣기 & 컨텍스트 메뉴', fr: 'Copier-coller & menus contextuels', ja: 'コピー・貼り付け・コンテキストメニュー', 'zh-CN': '复制粘贴与右键菜单', 'zh-TW': '複製貼上與右鍵選單', de: 'Kopieren, Einfügen & Kontextmenüs', es: 'Copiar, pegar y menús contextuales', 'pt-BR': 'Copiar, colar e menus de contexto', ru: 'Копирование, вставка и контекстные меню', tr: 'Kopyalama, yapıştırma & bağlam menüleri' } },
      { slug: 'worktrees-launch', label: { en: 'Git worktrees & launch dialog', ko: 'Git 워크트리 & 실행 대화상자', fr: 'Worktrees Git & lancement', ja: 'Git Worktree と起動ダイアログ', 'zh-CN': 'Git Worktree 与启动对话框', 'zh-TW': 'Git Worktree 與啟動對話框', de: 'Git-Worktrees & Startdialog', es: 'Worktrees Git y diálogo de inicio', 'pt-BR': 'Worktrees Git e diálogo de início', ru: 'Git worktree и диалог запуска', tr: 'Git worktree ve başlatma penceresi' } },
      { slug: 'orphan-tmux-sessions', label: { en: 'Tmux & orphan sessions', ko: 'tmux & 고아 세션 관리', fr: 'Sessions tmux & orphelines', ja: 'tmux と孤立セッション管理', 'zh-CN': 'tmux 与孤立会话管理', 'zh-TW': 'tmux 與孤立工作階段管理', de: 'tmux & verwaiste Sessions', es: 'tmux y sesiones huérfanas', 'pt-BR': 'tmux e sessões órfãs', ru: 'tmux и потерянные сессии', tr: 'tmux ve sahipsiz oturumlar' } },
      { slug: 'save-restore', label: { en: 'Save & restore layouts', ko: '레이아웃 저장 & 복원', fr: 'Sauvegarder & restaurer les mises en page', ja: 'レイアウトの保存と復元', 'zh-CN': '保存与恢复布局', 'zh-TW': '儲存與還原版面', de: 'Layouts speichern & wiederherstellen', es: 'Guardar y restaurar disposiciones', 'pt-BR': 'Salvar e restaurar layouts', ru: 'Сохранение и восстановление раскладок', tr: 'Düzenleri kaydet & geri yükle' } },
      { slug: 'git-workflow', label: { en: 'Git workflow panel', ko: 'Git 워크플로 패널', fr: 'Panneau de workflow Git', ja: 'Git ワークフローパネル', 'zh-CN': 'Git 工作流面板', 'zh-TW': 'Git 工作流面板', de: 'Git-Workflow-Panel', es: 'Panel de flujo de Git', 'pt-BR': 'Painel de Git workflow', ru: 'Панель Git workflow', tr: 'Git workflow paneli' } },
      { slug: 'web-browser-panel', label: { en: 'Web browser panel', ko: '웹 브라우저 패널', fr: 'Panneau navigateur web', ja: 'Web ブラウザパネル', 'zh-CN': 'Web 浏览器面板', 'zh-TW': '網頁瀏覽器面板', de: 'Web-Browser-Panel', es: 'Panel de navegador web', 'pt-BR': 'Painel de navegador web', ru: 'Панель веб-браузера', tr: 'Web tarayıcı paneli' } },
    ],
  },
  {
    group: { en: 'AI Agents & Modes', ko: 'AI 에이전트 & 모드', fr: 'Agents IA & modes', ja: 'AI エージェント & モード', 'zh-CN': 'AI 智能体与模式', 'zh-TW': 'AI 代理與模式', de: 'KI-Agenten & Modi', es: 'Agentes IA y modos', 'pt-BR': 'Agentes IA e Modos', ru: 'AI-агенты и режимы', tr: 'Yapay Zeka Ajanları & Modlar' },
    items: [
      { slug: 'agents-cli-profiles', label: { en: 'Supported agents & CLI profiles', ko: '지원 에이전트 & CLI 프로필', fr: 'Agents supportés & profils CLI', ja: '対応エージェント & CLI プロファイル', 'zh-CN': '支持的智能体与 CLI 配置', 'zh-TW': '支援的代理與 CLI 設定檔', de: 'Unterstützte Agenten & CLI-Profile', es: 'Agentes compatibles y perfiles CLI', 'pt-BR': 'Agentes suportados e perfis CLI', ru: 'Поддерживаемые агенты и профили CLI', tr: 'Desteklenen ajanlar & CLI profilleri' } },
      { slug: 'live-session-view', label: { en: 'Terminal & chat mode (timeline)', ko: '터미널 & 채팅 모드 (타임라인)', fr: 'Mode terminal & chat (timeline)', ja: 'ターミナル & チャットモード (タイムライン)', 'zh-CN': '终端与聊天模式（时间线）', 'zh-TW': '終端機與聊天模式（時間軸）', de: 'Terminal- & Chat-Modus (Timeline)', es: 'Modo terminal y chat (línea temporal)', 'pt-BR': 'Modo terminal e chat (timeline)', ru: 'Режим терминала и чата (таймлайн)', tr: 'Terminal & sohbet modu (zaman akışı)' } },
      { slug: 'session-status', label: { en: 'Session status', ko: '세션 상태', fr: 'Statut de session', ja: 'セッションステータス', 'zh-CN': '会话状态', 'zh-TW': '工作階段狀態', de: 'Session-Status', es: 'Estado de la sesión', 'pt-BR': 'Status da sessão', ru: 'Статус сессии', tr: 'Oturum durumu' } },
      { slug: 'permission-prompts', label: { en: 'Permission prompts', ko: '권한 프롬프트', fr: 'Invites de permission', ja: '権限プロンプト', 'zh-CN': '权限提示', 'zh-TW': '權限提示', de: 'Berechtigungs-Prompts', es: 'Avisos de permisos', 'pt-BR': 'Prompts de permissão', ru: 'Запросы разрешений', tr: 'İzin istemleri' } },
      { slug: 'quick-prompts-attachments', label: { en: 'Quick prompts & attachments', ko: '퀵 프롬프트 & 첨부', fr: 'Prompts rapides & pièces jointes', ja: 'クイックプロンプト & 添付', 'zh-CN': '快捷提示与附件', 'zh-TW': '快速 prompts 與附件', de: 'Quick-Prompts & Anhänge', es: 'Prompts rápidos y adjuntos', 'pt-BR': 'Quick prompts e anexos', ru: 'Быстрые промпты и вложения', tr: 'Hızlı promptlar & ekler' } },
      { slug: 'usage-rate-limits', label: { en: 'Usage, quotas & /stats', ko: '사용량, 할당량 & /stats', fr: 'Usage, quotas & /stats', ja: '使用量・クォータ・/stats', 'zh-CN': '用量、配额与 /stats', 'zh-TW': '用量、配額與 /stats', de: 'Nutzung, Quotas & /stats', es: 'Uso, cuotas y /stats', 'pt-BR': 'Uso, cotas e /stats', ru: 'Использование, квоты и /stats', tr: 'Kullanım, kotalar & /stats' } },
      { slug: 'notes-daily-report', label: { en: 'Notes (AI daily report)', ko: '노트 (AI 데일리 리포트)', fr: 'Notes (rapport quotidien IA)', ja: 'ノート (AI 日次レポート)', 'zh-CN': '笔记（AI 每日报告）', 'zh-TW': '筆記（AI 每日報告）', de: 'Notizen (AI-Tagesbericht)', es: 'Notas (informe diario de IA)', 'pt-BR': 'Notas (relatório diário com IA)', ru: 'Заметки (AI-дайджест дня)', tr: 'Notlar (AI günlük raporu)' } },
    ],
  },
  {
    group: { en: 'Mobile & Remote', ko: '모바일 & 원격', fr: 'Mobile & distant', ja: 'モバイル & リモート', 'zh-CN': '移动与远程', 'zh-TW': '行動與遠端', de: 'Mobile & Remote', es: 'Móvil y remoto', 'pt-BR': 'Mobile e Remoto', ru: 'Мобильные и удалённый доступ', tr: 'Mobil & Uzaktan' },
    items: [
      { slug: 'pwa-setup', label: { en: 'PWA setup', ko: 'PWA 설정', fr: 'Configuration PWA', ja: 'PWA セットアップ', 'zh-CN': 'PWA 设置', 'zh-TW': 'PWA 設定', de: 'PWA-Setup', es: 'Configuración de PWA', 'pt-BR': 'Configuração de PWA', ru: 'Настройка PWA', tr: 'PWA kurulumu' } },
      { slug: 'web-push', label: { en: 'Web Push notifications', ko: '웹 푸시 알림', fr: 'Notifications Web Push', ja: 'Web Push 通知', 'zh-CN': 'Web Push 通知', 'zh-TW': 'Web Push 通知', de: 'Web-Push-Notifications', es: 'Notificaciones Web Push', 'pt-BR': 'Notificações Web Push', ru: 'Web Push уведомления', tr: 'Web Push bildirimleri' } },
      { slug: 'tailscale', label: { en: 'Tailscale access', ko: 'Tailscale 접속', fr: 'Accès Tailscale', ja: 'Tailscale アクセス', 'zh-CN': 'Tailscale 访问', 'zh-TW': 'Tailscale 存取', de: 'Tailscale-Zugriff', es: 'Acceso por Tailscale', 'pt-BR': 'Acesso via Tailscale', ru: 'Доступ через Tailscale', tr: 'Tailscale erişimi' } },
      { slug: 'security-auth', label: { en: 'Security & auth', ko: '보안 & 인증', fr: 'Sécurité & auth', ja: 'セキュリティと認証', 'zh-CN': '安全与认证', 'zh-TW': '安全與認證', de: 'Sicherheit & Auth', es: 'Seguridad y autenticación', 'pt-BR': 'Segurança e autenticação', ru: 'Безопасность и аутентификация', tr: 'Güvenlik & kimlik doğrulama' } },
    ],
  },
  {
    group: { en: 'Customization', ko: '커스터마이즈', fr: 'Personnalisation', ja: 'カスタマイズ', 'zh-CN': '自定义', 'zh-TW': '自訂', de: 'Anpassung', es: 'Personalización', 'pt-BR': 'Personalização', ru: 'Кастомизация', tr: 'Özelleştirme' },
    items: [
      { slug: 'settings-reference', label: { en: 'Complete settings guide', ko: '전체 설정 가이드', fr: 'Guide complet des paramètres', ja: '設定完全ガイド', 'zh-CN': '完整设置指南', 'zh-TW': '完整設定指南', de: 'Vollständige Einstellungsübersicht', es: 'Guía completa de configuración', 'pt-BR': 'Guia completo de configurações', ru: 'Полное руководство по настройкам', tr: 'Tam ayarlar rehberi' } },
      { slug: 'themes-fonts', label: { en: 'Themes & fonts', ko: '테마 & 폰트', fr: 'Thèmes & polices', ja: 'テーマとフォント', 'zh-CN': '主题与字体', 'zh-TW': '主題與字型', de: 'Themes & Schriften', es: 'Temas y fuentes', 'pt-BR': 'Temas e fontes', ru: 'Темы и шрифты', tr: 'Temalar & fontlar' } },
      { slug: 'custom-css', label: { en: 'Custom CSS', ko: '커스텀 CSS', fr: 'CSS personnalisé', ja: 'カスタム CSS', 'zh-CN': '自定义 CSS', 'zh-TW': '自訂 CSS', de: 'Custom CSS', es: 'CSS personalizado', 'pt-BR': 'CSS personalizado', ru: 'Custom CSS', tr: 'Özel CSS' } },
      { slug: 'terminal-themes', label: { en: 'Terminal themes', ko: '터미널 테마', fr: 'Thèmes terminal', ja: 'ターミナルテーマ', 'zh-CN': '终端主题', 'zh-TW': '終端機主題', de: 'Terminal-Themes', es: 'Temas de terminal', 'pt-BR': 'Temas do terminal', ru: 'Темы терминала', tr: 'Terminal temaları' } },
      { slug: 'editor-integration', label: { en: 'Editor integration', ko: '에디터 연동', fr: 'Intégration éditeur', ja: 'エディタ連携', 'zh-CN': '编辑器集成', 'zh-TW': '編輯器整合', de: 'Editor-Integration', es: 'Integración con el editor', 'pt-BR': 'Integração com editor', ru: 'Интеграция с редактором', tr: 'Editör entegrasyonu' } },
      { slug: 'sidebar-options', label: { en: 'Sidebar & agent options', ko: '사이드바 & 에이전트 옵션', fr: "Barre latérale & options d'agents", ja: 'サイドバー & エージェント設定', 'zh-CN': '侧边栏与智能体选项', 'zh-TW': '側邊欄與代理選項', de: 'Seitenleiste & Agenten-Optionen', es: 'Barra lateral y opciones de agentes', 'pt-BR': 'Barra lateral e opções de agentes', ru: 'Боковая панель и опции агентов', tr: 'Kenar çubuğu & ajan seçenekleri' } },
    ],
  },
  {
    group: { en: 'Reference', ko: '레퍼런스', fr: 'Référence', ja: 'リファレンス', 'zh-CN': '参考', 'zh-TW': '參考資料', de: 'Referenz', es: 'Referencia', 'pt-BR': 'Referência', ru: 'Справочник', tr: 'Referans' },
    items: [
      { slug: 'keyboard-shortcuts', label: { en: 'Keyboard shortcuts', ko: '키보드 단축키', fr: 'Raccourcis clavier', ja: 'キーボードショートカット', 'zh-CN': '键盘快捷键', 'zh-TW': '鍵盤快速鍵', de: 'Tastenkürzel', es: 'Atajos de teclado', 'pt-BR': 'Atalhos de teclado', ru: 'Клавиатурные сокращения', tr: 'Klavye kısayolları' } },
      { slug: 'data-directory', label: { en: 'Data directory', ko: '데이터 디렉토리', fr: 'Répertoire de données', ja: 'データディレクトリ', 'zh-CN': '数据目录', 'zh-TW': '資料目錄', de: 'Daten-Verzeichnis', es: 'Directorio de datos', 'pt-BR': 'Diretório de dados', ru: 'Каталог данных', tr: 'Veri dizini' } },
      { slug: 'ports-env-vars', label: { en: 'Ports & env vars', ko: '포트 & 환경변수', fr: "Ports & variables d'environnement", ja: 'ポートと環境変数', 'zh-CN': '端口与环境变量', 'zh-TW': '連接埠與環境變數', de: 'Ports & Umgebungsvariablen', es: 'Puertos y variables de entorno', 'pt-BR': 'Portas e variáveis de ambiente', ru: 'Порты и переменные окружения', tr: 'Portlar & ortam değişkenleri' } },
      { slug: 'architecture', label: { en: 'Architecture', ko: '아키텍처', fr: 'Architecture', ja: 'アーキテクチャ', 'zh-CN': '架构', 'zh-TW': '架構', de: 'Architektur', es: 'Arquitectura', 'pt-BR': 'Arquitetura', ru: 'Архитектура', tr: 'Mimari' } },
      { slug: 'cli-reference', label: { en: 'CLI reference', ko: 'CLI 레퍼런스', fr: 'Référence CLI', ja: 'CLI リファレンス', 'zh-CN': 'CLI 参考', 'zh-TW': 'CLI 參考', de: 'CLI-Referenz', es: 'Referencia del CLI', 'pt-BR': 'Referência da CLI', ru: 'CLI reference', tr: 'CLI referansı' } },
      { slug: 'troubleshooting', label: { en: 'Troubleshooting & FAQ', ko: '문제 해결 & FAQ', fr: 'Dépannage & FAQ', ja: 'トラブルシューティング & FAQ', 'zh-CN': '故障排查与 FAQ', 'zh-TW': '疑難排解與 FAQ', de: 'Troubleshooting & FAQ', es: 'Solución de problemas y FAQ', 'pt-BR': 'Solução de problemas e FAQ', ru: 'Поиск проблем и FAQ', tr: 'Sorun giderme & SSS' } },
    ],
  },
];
