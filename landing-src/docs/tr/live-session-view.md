---
title: Terminal & sohbet modu (zaman akışı)
description: Herhangi bir yapay zeka ajan oturumunda Sohbet/Zaman Akışı modu, ham Terminal modu, yan yana bölünmüş görünüm ve Git Diff arasında özgürce geçiş yapın.
eyebrow: Yapay Zeka Ajanları & Modlar
permalink: /tr/docs/live-session-view/index.html
---
{% from "docs/callouts.njk" import callout %}

**agentmux** içindeki her yapay zeka ajan sekmesi (**Claude Code**, **Codex**, **Gemini (`agy`)**, **Pi**, **Oh My Pi (`omp`)**), `tmux -L purple` içinde gerçek bir shell tarafından desteklenir. Nasıl çalışmayı sevdiğinize bağlı olarak aynı canlı oturumu **Sohbet / Zaman Akışı modu**, **Ham Terminal modu** veya **Yan yana** yönetebilirsiniz.

## Aynı oturumu görüntülemenin üç yolu

1. **Sohbet / Zaman Akışı modu** — ajanın JSONL transkriptini gerçek zamanlı ayrıştırır ve kullanıcı prompt'larını, Markdown yanıtlarını, araç çağrılarını, alt ajanları, görevleri ve satır içi izin istemlerini yapılandırılmış kartlar olarak düzenler.
2. **Terminal modu (`xterm.js`)** — doğrudan tmux PTY'ye bağlı ham etkileşimli terminal görünümü. Slash komutları, TUI seçicileri (`/resume`) veya ajanınızın yanında shell komutları çalıştırmak için idealdir.
3. **Yan yana bölünmüş görünüm** — **Settings → Agent → Show Terminal with Agent** etkinleştirildiğinde (varsayılan), yapılandırılmış Sohbet/Zaman Akışı ve ham Terminal aynı sekmede yan yana durur; böylece geçiş yapmadan ikisini de alırsınız.

Görünüm değiştirmek ajanı asla yeniden başlatmaz veya kesintiye uğratmaz — tmux oturumu altta canlı kalır.

## Görünüm modu kısayolları

| Görünüm modu | macOS | Linux / Windows |
|---|---|---|
| **Terminal** | <kbd>⌘⇧T</kbd> | <kbd>Ctrl+Shift+T</kbd> |
| **Claude** zaman akışı | <kbd>⌘⇧C</kbd> | <kbd>Ctrl+Shift+C</kbd> |
| **Codex** zaman akışı | <kbd>⌘⇧X</kbd> | <kbd>Ctrl+Shift+X</kbd> |
| **Gemini (`agy`)** zaman akışı | <kbd>⌘⇧G</kbd> | <kbd>Ctrl+Shift+G</kbd> |
| **Git Diff** paneli | <kbd>⌘⇧F</kbd> | <kbd>Ctrl+Shift+F</kbd> |

## Sohbet / Zaman Akışı neler gösterir

Her satır etkin ajanın JSONL transkriptindeki bir girişe karşılık gelir:

| Tür | Ne gösterir |
|---|---|
| **Kullanıcı mesajı** | Sohbet balonu olarak prompt'unuz |
| **Asistan mesajı** | Mesajlarda ve kod bloklarında tek tık **Copy** düğmeleriyle Markdown olarak işlenmiş yanıt |
| **Araç çağrısı / Araç grubu** | Araç adı, argümanlar ve çıktı (ardışık çağrılar temizce daraltılır) |
| **Görev / plan** | Onay kutulu ilerleme içeren çok adımlı planlar |
| **Alt ajan** | Kendi ilerlemeleriyle gruplanmış alt ajan çağrıları |
| **İzin istemi** | CLI'nın seçenekleriyle eşleşen satır içi onay istemi |
| **Sıkıştırma** | Bağlam sıkıştırma çalıştığında zarif gösterge |

Bir ajan `busy` iken alt durum çubuğu geçen süre döndürücüsünü, geçerli eylemi (ör. `Reading src/lib/auth.ts`) ve canlı bir metin parçasını gösterir.

## Sekmeyi izleyen oturum & Pi/omp TUI takibi

- Sekme değiştirmek o sekmeye bağlı konuşmayı zaman akışında hemen gösterir.
- **Pi** ve **`omp`** içinde CLI argümanları olmadan TUI içinde `/resume` çalıştırmak `session_before_switch` hook'u aracılığıyla canlı izlenir; böylece zaman akışı yeni seçilen oturumu otomatik olarak takip eder.

## Kaydırma, çapalar & klavye kontrolü

- En alttayken otomatik kaydırır; geçmişi okumak için yukarı kaydırdığınızda yerinde sabitlenir ve kayan bir **Scroll to bottom** düğmesi gösterir.
- Herhangi bir yerden Sohbet girdi çubuğuna odaklanmak için <kbd>⌘I</kbd> / <kbd>Ctrl+I</kbd> tuşlayın.
- Bir ajan meşgulken kesinti göndermek için <kbd>Esc</kbd> tuşuna basın.

## Sıradaki adımlar

- **[Desteklenen ajanlar & CLI profilleri](/agentmux/tr/docs/agents-cli-profiles/)** — Claude, Codex, Gemini (`agy`), Pi ve `omp` için tam özellik matrisi.
- **[Kopyalama, yapıştırma & bağlam menüleri](/agentmux/tr/docs/clipboard-context-menus/)** — terminal sağ tık menüleri, HTTP pano yedeği ve sohbet kopyala düğmeleri.
- **[İzin istemleri](/agentmux/tr/docs/permission-prompts/)** — masaüstünden veya mobil Web Push'tan araç çağrılarını onaylayın ya da reddedin.
