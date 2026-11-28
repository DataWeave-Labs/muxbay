---
title: Sekmeler, paneller & sürükle-bırak
description: Bir çalışma alanı içinde sekmelerin ve bölünmüş panellerin nasıl çalıştığı, tüm panel şablonları, sekme bağlam menüleri ve tüm sürükle-bırak etkileşimleri.
eyebrow: Çalışma alanları & Terminal
permalink: /tr/docs/tabs-panes/index.html
---
{% from "docs/callouts.njk" import callout %}

Bir çalışma alanı **panellere** ayrılır ve her panel bir **sekme** yığını barındırır. Bölmeler size paralel görünümler verir; sekmeler ise tek bir panelin ekran alanı çalmadan birden fazla shell, yapay zeka ajanı, fark (diff) ve tarayıcı önizlemesi barındırmasını sağlar.

## Sekmeler & panel şablonları

Her shell sekmesi yalıtılmış bir `tmux -L purple` oturumuna bağlıdır. Sekme başlığı ön plandaki süreçten güncellenir (veya worktree sekmelerinde özel adınızı / dal adınızı korur).

| Eylem | macOS | Linux / Windows |
|---|---|---|
| Yeni sekme | <kbd>⌘T</kbd> | <kbd>Ctrl+T</kbd> |
| Sekmeyi kapat | <kbd>⌘W</kbd> | <kbd>Ctrl+W</kbd> |
| Önceki sekme | <kbd>⌘⇧[</kbd> | <kbd>Ctrl+Shift+[</kbd> |
| Sonraki sekme | <kbd>⌘⇧]</kbd> | <kbd>Ctrl+Shift+]</kbd> |
| 1–9 sekmeye git | <kbd>⌃1</kbd> – <kbd>⌃9</kbd> | <kbd>Alt+1</kbd> – <kbd>Alt+9</kbd> |

Başlatmak için sekme çubuğunun sonundaki **+** düğmesine tıklayın (veya <kbd>⌘T</kbd> / <kbd>Ctrl+T</kbd> tuşlayın):

- **Terminal** — sade shell
- **Claude**, **Codex**, **Gemini (`agy`)**, **Pi / Oh My Pi (`omp`)** — canlı zaman akışı + terminal görünümlü yapay zeka ajan oturumları
- **CLI Profiles** — **Settings → CLI Profiles** içinde kayıtlı herhangi bir özel önayar
- **Launch Session…** — isteğe bağlı Initial Prompt ve yalıtılmış Git worktree içeren tam başlatıcı
- **Diff** — Git değişiklikleri, commit geçmişi ve senkronizasyon kontrolleri
- **Web browser** — gömülü tarayıcı önizlemesi (macOS Electron uygulaması)

## Sürükle & bırak etkileşimleri

**agentmux** dört yüzeyde sürükle-bırak desteği sunar:

1. **Bir paneldeki sekmeleri yeniden sıralama** — herhangi bir sekmeyi sekme çubuğu boyunca yatay sürükleyin.
2. **Canlı bir sekmeyi başka bir çalışma alanına taşıma** — herhangi bir sekmeyi doğrudan kenar çubuğundaki başka bir çalışma alanının üzerine sürükleyin. agentmux `tmux rename-session` çağırır ve `StatusManager` durumunu taşır; böylece çalışan shell veya yapay zeka ajanı kesintisiz canlı kalır.
3. **Bölünmüş panelleri yeniden boyutlandırma** — iki panel arasındaki bölücüyü sürükleyin.
4. **Çalışma alanlarını & ayarları düzenleme** — çalışma alanlarını kenar çubuğunda gruplara sürükleyin, eklemek için görüntüleri/dosyaları Sohbet/Zaman Akışı girdi çubuğuna sürükleyin ve yeniden sıralamak için **Settings → Quick Prompts** veya **Sidebar Items** içindeki tutamaçları sürükleyin.

## Sekme sağ tık bağlam menüsü

Bir sekmeye sağ tıklamak şunlara hızlı erişim sağlar:

| Eylem | Açıklama |
|---|---|
| **Rename** | Sekme etiketini satır içi düzenle |
| **Copy terminal output…** | Sekmenin tmux paneli için kaydırılabilir yakalama çekmecesini açar |
| **Copy worktree path** | Yalıtılmış `~/.purplemux/worktrees/...` yolunu kopyalar (yalnızca worktree sekmeleri) |
| **Move to workspace** | Canlı sekmeyi yeniden başlatmadan başka bir çalışma alanına taşımak için alt menü |
| **Close** / **Close other tabs** | Sekmeyi kapatır (worktree sekmelerinde kirli dosyaları denetler) veya kardeş sekmeleri kapatır |

## Panelleri bölme

Sekmeler ekran alanını paylaşır. İki şeyi aynı anda görmek için paneli bölün.

| Eylem | macOS | Linux / Windows |
|---|---|---|
| Sağa böl | <kbd>⌘D</kbd> | <kbd>Ctrl+D</kbd> |
| Aşağı böl | <kbd>⌘⇧D</kbd> | <kbd>Ctrl+Shift+D</kbd> |

Yeni bölme çalışma alanının birincil kök dizinini miras alır ve boş bir terminal sekmesiyle başlar. Her panelin kendi sekme çubuğu vardır, bu yüzden sağdaki panel fark görüntüleyicisini barındırırken soldaki panel bir yapay zeka ajanını çalıştırabilir.

## Paneller arasında odağı taşıma

Yön kısayollarını kullanın — bölme ağacında dolaşırlar, böylece derin iç içe bir panelden gelen <kbd>⌘⌥→</kbd> hâlâ görsel olarak komşu olana iner.

| Eylem | macOS | Linux / Windows |
|---|---|---|
| Sola odakla | <kbd>⌘⌥←</kbd> | <kbd>Ctrl+Alt+←</kbd> |
| Sağa odakla | <kbd>⌘⌥→</kbd> | <kbd>Ctrl+Alt+→</kbd> |
| Yukarı odakla | <kbd>⌘⌥↑</kbd> | <kbd>Ctrl+Alt+↑</kbd> |
| Aşağı odakla | <kbd>⌘⌥↓</kbd> | <kbd>Ctrl+Alt+↓</kbd> |

## Yeniden boyutlandır ve eşitle

İnce kontrol için paneller arasındaki bölücüyü sürükleyin ya da klavyeyi kullanın.

| Eylem | macOS | Linux / Windows |
|---|---|---|
| Sola yeniden boyutlandır | <kbd>⌘⌃⇧←</kbd> | <kbd>Ctrl+Alt+Shift+←</kbd> |
| Sağa yeniden boyutlandır | <kbd>⌘⌃⇧→</kbd> | <kbd>Ctrl+Alt+Shift+→</kbd> |
| Yukarı yeniden boyutlandır | <kbd>⌘⌃⇧↑</kbd> | <kbd>Ctrl+Alt+Shift+↑</kbd> |
| Aşağı yeniden boyutlandır | <kbd>⌘⌃⇧↓</kbd> | <kbd>Ctrl+Alt+Shift+↓</kbd> |
| Bölmeleri eşitle | <kbd>⌘⌥=</kbd> | <kbd>Ctrl+Alt+=</kbd> |

## Ekranı temizle

| Eylem | macOS | Linux / Windows |
|---|---|---|
| Ekranı temizle | <kbd>⌘K</kbd> | <kbd>Ctrl+K</kbd> |

Yalnızca görünür kaydırma arabelleği silinir; alttaki shell çalışmaya devam eder.

## Sıradaki adımlar

- **[Kopyalama, yapıştırma & bağlam menüleri](/agentmux/tr/docs/clipboard-context-menus/)** — terminal seçimi, HTTP pano yedeği, OSC 52 ve Paste & Send.
- **[Git worktree ve başlatma penceresi](/agentmux/tr/docs/worktrees-launch/)** — paralel ajanları yalıtılmış dallarda çalıştırın.
- **[tmux ve sahipsiz oturumlar](/agentmux/tr/docs/orphan-tmux-sessions/)** — bağlı olmayan oturumları bağlayın veya temizleyin.
