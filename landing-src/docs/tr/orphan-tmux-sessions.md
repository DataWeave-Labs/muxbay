---
title: tmux ve sahipsiz oturumlar
description: agentmux'ın her oturumu tmux -L purple üzerinde nasıl yalıttığı, bağlı olmayan sahipsiz oturumları nasıl tespit ettiği ve güvenle bağlamanıza veya temizlemenize nasıl izin verdiği.
eyebrow: Çalışma alanları & Terminal
permalink: /tr/docs/orphan-tmux-sessions/index.html
---
{% from "docs/callouts.njk" import callout %}

**agentmux** içindeki her terminal ve ajan sekmesi, oturumların tarayıcı yenilemeleri, ağ kopmaları ve cihaz değişimlerinde canlı kalması için yalıtılmış bir tmux sunucusu içinde çalışır. Bazen — bir çökme, manuel tmux komutu veya çalışma alanı değişikliği sonrasında — bir tmux oturumu kendisine işaret eden hiçbir sekme olmadan diskte çalışmaya devam eder. **agentmux** bu **sahipsiz (orphan) oturumları** ortaya çıkarır ve güvenle kurtarmanıza veya temizlemenize olanak tanır.

## Yalıtılmış `purple` soketi

agentmux kişisel `~/.tmux.conf` dosyanıza veya varsayılan tmux sunucunuza asla dokunmaz:

- **Özel soket**: `tmux -L purple`
- **Özel yapılandırma**: `src/config/tmux.conf` (prefix tuşu devre dışı, durum çubuğu gizli, fare etkin)
- **Sekme oturumları**: `pt-{wsId}-{paneId}-{tabId}` olarak adlandırılır ve `~/.purplemux/workspaces/{wsId}/layout.json` içinde izlenir
- **Paylaşılan GPTWork Codex oturumları**: `pt-gptwork-*` olarak adlandırılır ve GPTWork bildirimlerinden keşfedilir (dışarıdan GPTWork'e aittir; paylaşılan bir sekmeyi kapatmak GPTWork'ün oturumunu asla sonlandırmaz)

## Sahipsiz tmux oturumu nedir?

**Sahipsiz (orphan)** oturum, `purple` tmux soketinde çalışan (`listDetailedSessions()`), hiçbir çalışma alanı düzenindeki etkin bir sekmeye **bağlı olmayan** ve harici bir GPTWork oturumu olmayan canlı bir oturumdur.

Yaygın nedenler:

- Sekme temizliği tamamlanmadan sunucu çökmesi veya zorunlu yeniden başlatma.
- `tmux -L purple new-session` ile manuel oturum oluşturma.
- Shell'ler hâlâ çalışırken bir `layout.json` dosyasını silme veya düzenleme.

## Arayüzde tespit ve yönetim

Kenar çubuğunu **SESSIONS** sekmesine geçirin (kenar çubuğunun üstündeki **Sessions**'a tıklayın veya <kbd>⌘⇧B</kbd> / <kbd>Ctrl+Shift+B</kbd> tuşlayın):

- Sahipsiz oturumlar mevcut olduğunda **SESSIONS** sekmesi tam sayıyı gösteren **sarı bir rozet** gösterir.
- Sessions panelinin içinde **Orphan tmux** bölümü, bağlı olmayan her oturumu oturum adı, çalışma dizini ve süreç bilgisiyle listeler.

Buradan üç eyleminiz vardır:

| Eylem | Ne yapar |
|---|---|
| **Attach** | Sahipsiz tmux oturumunu etkin (veya seçili) çalışma alanınızda yeni bir sekmeye bağlar ve doğrudan oraya gider — hiçbir şey kaybolmaz |
| **Kill** | Yalnızca o sahipsiz tmux oturumunu hemen sonlandırır |
| **Clean all** | Bir onay penceresi açar ve bağlı olmayan tüm sahipsiz oturumları topluca sonlandırır |

{% call callout('tip', 'Önce kaybolan işi kurtarın') %}
**Clean all** düğmesine tıklamadan önce listelenen sahipsiz oturumların çalışma dizinini ve başlığını kontrol edin. Birinin içinde uzun süren bir derleme veya ajan süreci hâlâ yaşıyorsa, hemen bir çalışma alanı sekmesine geri getirmek için **Attach**'e tıklayın.
{% endcall %}

## `409 Conflict` güvenlik koruması

Arka uç (`/api/system/tmux-sessions`), bir oturumu sonlandırmadan önce tüm çalışma alanı düzenleriyle çapraz kontrol yapar. Bir oturum gerçekte etkin bir sekmeye bağlıysa, `DELETE` **`409 Conflict`** döndürür ve sonlandırmayı reddeder — etkin işlerin kazara kaybolmasını önler.

## HTTP API ve CLI incelemesi

`purple` soketini doğrudan shell'inizden de inceleyebilirsiniz:

```bash
# Yalıtılmış agentmux soketindeki tüm oturumları listele
tmux -L purple list-sessions
```

Veya sunucu API'si üzerinden:

- `GET /api/system/tmux-sessions` — `attachedCount` ve `orphans` envanterini döndürür.
- `POST /api/system/tmux-sessions` — belirtilen sahipsiz oturumu bir çalışma alanı sekmesine bağlar.
- `DELETE /api/system/tmux-sessions` — tek bir sahipsizi sonlandırır veya bağlı olmayan tüm sahipsizleri temizler (`409` etkin sekme korumasıyla).

## Sıradaki adımlar

- **[Düzenleri kaydet & geri yükle](/agentmux/tr/docs/save-restore/)** — etkin sekmelerin tarayıcı kapanmaları ve sunucu yeniden başlatmalarında nasıl korunduğu.
- **[Çalışma alanları & gruplar](/agentmux/tr/docs/workspaces-groups/)** — `tmux rename-session` aracılığıyla canlı sekmeleri çalışma alanları arasında taşıma.
- **[Mimari](/agentmux/tr/docs/architecture/)** — `node-pty`, WebSocket'ler ve `tmux -L purple`'ın nasıl bir araya geldiği.
