---
title: Kopyalama, yapıştırma & bağlam menüleri
description: HTTPS ve düz HTTP (LAN/Tailscale) kökenlerinde pano kopyalama/yapıştırma, OSC 52, terminal ve sekme sağ tık menüleri ile sohbet kopyala düğmelerinin nasıl çalıştığı.
eyebrow: Çalışma alanları & Terminal
permalink: /tr/docs/clipboard-context-menus/index.html
---
{% from "docs/callouts.njk" import callout %}

Tarayıcı tabanlı bir terminalden kopyalamak veya yapıştırmak düz HTTP üzerinden (örneğin bir LAN IP'si veya şifrelenmemiş Tailscale adresi) ince şekillerde bozulabilir. **agentmux** pano G/Ç'sini, terminal seçimini ve sağ tık menülerini sararak masaüstünde ve mobilde terminal odağını çalmadan kopyalama/yapıştırmanın güvenilir kalmasını sağlar.

## Klavye kısayolları

| Eylem | macOS | Linux / Windows | Notlar |
|---|---|---|---|
| Terminal seçimini kopyala | <kbd>⌘C</kbd> | <kbd>Ctrl+Shift+C</kbd> | Etkin seçimi kopyalar; yalnızca hiçbir şey seçili değilken `SIGINT` gönderir |
| Terminale yapıştır | <kbd>⌘V</kbd> | <kbd>Ctrl+Shift+V</kbd> | HTTPS üzerinde panoyu okur; HTTP'de engellenirse Yapıştır penceresini açar |
| Terminal arabelleğini temizle | <kbd>⌘K</kbd> | <kbd>Ctrl+K</kbd> | Yalnızca görünür alanı temizler; shell çalışmaya devam eder |
| Yapıştır penceresinde gönder | <kbd>⌘Enter</kbd> | <kbd>Ctrl+Enter</kbd> | Shell'de Enter'a basmadan metni ekler |

## HTTPS ve düz HTTP (LAN / Tailscale)

Tarayıcılar `navigator.clipboard.readText()` ve eşzamansız `writeText()` işlevlerini yalnızca güvenli bağlamlarla (`https://` veya `http://localhost`) sınırlar.

- **Kopyalama (`src/lib/clipboard.ts`)**: Güvenli kökenlerde agentmux `navigator.clipboard.writeText()` kullanır. Düz HTTP kökenlerinde (ör. `http://192.168.x.x:8022`), geçici kullanıcı aktivasyonunu korumak için **herhangi bir `await` öncesinde** eşzamanlı olarak gizli bir `<textarea>` + `document.execCommand('copy')` yöntemine geçer ve hemen ardından odağı terminale geri döndürür.
- **Yapıştırma**: `navigator.clipboard.readText()` kullanılamadığında veya reddedildiğinde **Paste** düğmesine tıklamak (veya <kbd>Ctrl+Shift+V</kbd> tuşlamak) otomatik olarak **Yapıştır penceresini** açar.

{% call callout('tip', 'Tailscale üzerinden en iyi deneyim') %}
[Tailscale Serve](/agentmux/tr/docs/tailscale/) kullanmak size otomatik HTTPS (`https://<machine>.<tailnet>.ts.net`) sağlar; böylece yerel eşzamansız pano okuma/yazma ve Web Push bildirimleri açılır.
{% endcall %}

## Yapıştır penceresi (Paste ve Paste & Send)

Doğrudan pano okumaya izin verilmediğinde — veya masaüstünde ya da mobilde araç çubuğundaki **Paste** düğmesine tıkladığınızda — **agentmux** Yapıştır penceresini (`TerminalPasteDialog`) açar:

- **Paste** (<kbd>⌘Enter</kbd> / <kbd>Ctrl+Enter</kbd>) — Enter göndermeden metni bracketed paste (`pasteTerminalText`) aracılığıyla shell'e temizce gönderir. Çok satırlı komutlar veya çalıştırmadan önce gözden geçirme için güvenlidir.
- **Paste & Send** — metni ekler ve komutun ya da prompt'un hemen çalışması için satır sonu/satır başı karakteri iliştirir.

Dokunmatik cihazlarda, mobil kullanıcıların çok satırlı parçacıkları güvenle yapıştırabilmesi için terminal araç çubuğunda kompakt bir **Paste** düğmesi gösterilir.

## OSC 52 yedeği

tmux içindeki uzak araçlar (örneğin OSC 52 ile yapılandırılmış `vim`, `neovim` veya `less`), metin kopyaladığınızda (yank) terminal kaçış dizileri yayar. agentmux her terminal paneli için en son OSC 52 yükünü yakalar:

- Tarayıcı arka plan pano yazımını engellediyse, bir bildirim balonu tek tıkla kopyalamanıza olanak tanır.
- Terminal sağ tık menüsünde o anda vurgulanmış bir xterm.js seçimi yoksa, **Copy** öğesi **Copy last selection** olur ve en son OSC 52 yükünü kopyalar.

## Terminal sağ tık bağlam menüsü

Herhangi bir terminalin içinde sağ tıklamak (tmux fare modunu tetiklemeden veya xterm.js seçiminizi temizlemeden) özel terminal bağlam menüsünü açar:

| Öğe | Kısayol | Ne yapar |
|---|---|---|
| **Copy** / **Copy last selection** | <kbd>⌘C</kbd> / <kbd>Ctrl+Shift+C</kbd> | Seçili terminal metnini kopyalar veya en son OSC 52 arabelleğine başvurur |
| **Paste** | <kbd>⌘V</kbd> / <kbd>Ctrl+Shift+V</kbd> | Panodan yapıştırır veya Yapıştır penceresini açar |
| **Select All** | — | Tüm xterm.js kaydırma geçmişi arabelleğini seçer |
| **Copy output…** | — | Büyük çıktıları temizce inceleyip kopyalayabilmeniz için tam kaydırılabilir terminal yakalama çekmecesini açar |
| **Clear** | <kbd>⌘K</kbd> / <kbd>Ctrl+K</kbd> | Görünür alanı temizler |

{% call callout('note', 'Tarayıcının yerel bağlam menüsü mü lazım?') %}
Özel menüyü atlayıp tarayıcınızın yerel bağlam menüsünü (İncele, Çevir, Yazım Denetimi vb.) açmak için terminal içinde herhangi bir yerde <kbd>Shift</kbd> tuşunu basılı tutup sağ tıklayın (<kbd>Shift+Right-Click</kbd>).
{% endcall %}

## Sekme sağ tık bağlam menüsü

Bir panelin sekme çubuğundaki herhangi bir sekmeye sağ tıklamak o sekmeye özel eylemleri açar:

- **Rename** — sekme etiketini satır içi yeniden adlandırma.
- **Copy terminal output…** — kaydırılabilir çıktı yakalama çekmecesini açar (terminal/ajan sekmeleri için).
- **Copy worktree path** — `~/.purplemux/worktrees/` altındaki yalıtılmış bir Git worktree sekmesinin tam yolunu kopyalar.
- **Move to workspace** — diğer tüm çalışma alanlarını listeleyen alt menü; çalışan süreci sonlandırmadan canlı sekmeyi taşır ve tmux oturumunu yerinde yeniden adlandırır.
- **Close** / **Close other tabs** — sekmeyi kapatır (worktree sekmeleri için kirli durum onayını gösterir) veya aynı paneldeki kardeş sekmeleri kapatır.

## Sohbet / Zaman akışı kopyala düğmeleri

**Sohbet / Zaman akışı** modunda, oluşturulan her kod bloğu ve asistan mesajı aynı HTTPS/HTTP pano yardımcısını kullanan erişilebilir bir tek tık **Copy** düğmesi içerir; böylece LAN veya Tailscale üzerinden kod kopyalamak konumunuzu hiç bozmaz.

## Sıradaki adımlar

- **[Sekmeler, paneller & sürükle-bırak](/agentmux/tr/docs/tabs-panes/)** — sekmeleri yeniden sıralama ve canlı sekmeleri çalışma alanları arasında sürükleme.
- **[Git worktree ve başlatma penceresi](/agentmux/tr/docs/worktrees-launch/)** — worktree yollarını kopyalama ve başlangıç prompt'uyla başlatma.
- **[Tailscale erişimi](/agentmux/tr/docs/tailscale/)** — sorunsuz yerel pano erişimi için otomatik HTTPS'i etkinleştirin.
