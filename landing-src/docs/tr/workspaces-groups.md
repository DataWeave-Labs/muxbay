---
title: Çalışma alanları & gruplar
description: İlgili sekmeleri çalışma alanlarında düzenleyin, çalışma alanlarını kenar çubuğunda gruplayın ve canlı sekmeleri sıfır kesintiyle çalışma alanları arasında taşıyın.
eyebrow: Çalışma alanları & Terminal
permalink: /tr/docs/workspaces-groups/index.html
---
{% from "docs/callouts.njk" import callout %}

Bir çalışma alanı ilgili sekmelerden oluşan bir klasördür — bir projenin terminali, diff paneli ve yapay zeka ajan oturumları bir arada durur. Birden fazla projeniz olduğunda kenar çubuğu grupları onları düzenli tutar ve canlı sekmeleri istediğiniz zaman çalışma alanları arasında taşıyabilirsiniz.

## Bir çalışma alanı neler içerir

Her çalışma alanının kendine ait şunları vardır:

- **Birincil dizin** — yeni standart sekmelerin shell'lerinin başladığı yer (`directories[0]`). Yalıtılmış Git worktree sekmeleri açmak bu kök dizini asla üzerine yazmaz.
- **Sekmeler ve paneller** — terminaller, Claude / Codex / Gemini (`agy`) / Pi / `omp` oturumları, özel CLI profilleri, diff panelleri ve web tarayıcı panelleri.
- **Düzen** — bölme oranları, odak ve her paneldeki etkin sekme.

Tüm düzen durumu `~/.purplemux/workspaces.json` ve `~/.purplemux/workspaces/{wsId}/layout.json` altında kalıcı olarak saklanır. Tarayıcıyı kapatmak bir çalışma alanını dağıtmaz; tmux shell'leri açık tutar ve düzen yerinde kalır.

## Çalışma alanı oluşturma

İlk çalıştırma size bir varsayılan çalışma alanı verir. Başka bir tane eklemek için:

1. Kenar çubuğunun üstündeki **+ New workspace** düğmesine tıklayın veya <kbd>⌘N</kbd> / <kbd>Ctrl+N</kbd> tuşlayın.
2. Adlandırın ve varsayılan bir dizin seçin — genellikle o projenin repo kökü.
3. Enter'a basın. Boş çalışma alanı açılır.

{% call callout('tip', 'Doğru başlangıç dizinini seçin') %}
Birincil dizin bu çalışma alanındaki her yeni shell'in başlangıç `cwd`'sidir (ayrıca Launch Session içinde yalıtılmış bir Git worktree açtığınızda kontrol edilen depodur).
{% endcall %}

## Canlı sekmeleri çalışma alanları arasında taşıma

Uzun süren bir ajanı veya derlemeyi yeniden başlatmadan sekmeleri yeniden düzenlemeniz mi gerekiyor? Canlı bir sekmeyi başka bir çalışma alanına taşımanın iki yolu vardır:

- **Sürükle & bırak** — herhangi bir sekmeyi sekme çubuğundan sürükleyin ve kenar çubuğundaki hedef çalışma alanının üzerine bırakın.
- **Bağlam menüsü** — sekmeye sağ tıklayın → **Move to workspace** → hedef çalışma alanını seçin.

Arka planda agentmux `POST /api/layout/pane/[paneId]/tabs/[tabId]/move-workspace` çağırır, alttaki tmux oturumunu yeniden adlandırır (`tmux rename-session`) ve her iki düzeni güncellemeden önce `StatusManager` durumunu taşır — böylece süreç kesintisiz çalışmaya devam eder.

## Yeniden adlandırma ve silme

Kenar çubuğunda bir çalışma alanına sağ tıklayın (veya üç nokta menüsünü kullanın) ve **Rename** ile **Delete** seçeneklerine ulaşın. Yeniden adlandırma, o anda etkin çalışma alanı için <kbd>⌘⇧R</kbd> / <kbd>Ctrl+Shift+R</kbd> tuşlarına da atanmıştır.

Bir çalışma alanını silmek tmux oturumlarını kapatır ve onu `workspaces.json`'dan kaldırır. Geri alma yoktur.

## Çalışma alanları arasında geçiş

Kenar çubuğundaki herhangi bir çalışma alanına tıklayın veya sayı satırını kullanın:

| Eylem | macOS | Linux / Windows |
|---|---|---|
| 1–9 çalışma alanına geç | <kbd>⌘1</kbd> – <kbd>⌘9</kbd> | <kbd>Ctrl+1</kbd> – <kbd>Ctrl+9</kbd> |
| Kenar çubuğunu aç/kapat | <kbd>⌘B</kbd> | <kbd>Ctrl+B</kbd> |
| Kenar çubuğu modunu değiştir (Workspace ↔ Sessions) | <kbd>⌘⇧B</kbd> | <kbd>Ctrl+Shift+B</kbd> |

Kenar çubuğundaki sıra, sayı tuşlarının eşleştiği sıradır. Hangi yuvada duracağını değiştirmek için bir çalışma alanını yukarı veya aşağı sürükleyin.

## Çalışma alanlarını gruplama

Birkaç çalışma alanınız olduğunda kenar çubuğunda sürükle-bırak ile onları gruplara ayırın:

- **Grup oluştur** — bir çalışma alanını diğerinin üzerine sürükleyin; kenar çubuğu onları gruplamayı önerir.
- **Yeniden adlandır** — grup başlığına sağ tıklayın.
- **Yeniden sırala** — grupları yukarı ve aşağı sürükleyin ya da çalışma alanlarını içine ve dışına taşıyın.
- **Daralt** — grup başlığındaki oka tıklayın.

Gruplar yalnızca görsel düzenlemedir. <kbd>⌘1</kbd> – <kbd>⌘9</kbd> yine yukarıdan aşağı düz sırayı takip eder.

## Sıradaki adımlar

- **[Sekmeler, paneller & sürükle-bırak](/agentmux/tr/docs/tabs-panes/)** — sekmeleri bölün, yeniden sıralayın ve sürükleyin.
- **[tmux ve sahipsiz oturumlar](/agentmux/tr/docs/orphan-tmux-sessions/)** — **SESSIONS** kenar çubuğu sekmesinden bağlı olmayan oturumları kurtarın.
- **[Düzenleri kaydet & geri yükle](/agentmux/tr/docs/save-restore/)** — çalışma alanlarının tarayıcı kapanmaları ve sunucu yeniden başlatmalarında nasıl korunduğu.
