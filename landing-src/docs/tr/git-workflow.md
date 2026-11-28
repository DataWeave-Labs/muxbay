---
title: Git workflow paneli
description: Yan yana veya satır içi diff görüntüleyici, commit geçmişi, fetch/pull/push senkronizasyonu, tek tık Ask Agent kurtarma ve yalıtılmış Git worktree'ler.
eyebrow: Çalışma alanları & Terminal
permalink: /tr/docs/git-workflow/index.html
---
{% from "docs/callouts.njk" import callout %}

Git paneli, terminalinizin ve ajan oturumlarınızın hemen yanında yer alan birinci sınıf bir sekme türüdür. Çalışma ağacı değişikliklerini inceleyin, commit geçmişine göz atın, uzak depolarla senkronize olun ve senkronizasyon hatalarını tek tıkla tercih ettiğiniz yapay zeka ajanına devredin.

## Paneli açma

Yeni bir sekme ekleyip **Diff** seçin veya etkin sekmede açıp kapatın:

| Eylem | macOS | Linux / Windows |
|---|---|---|
| Git Diff panelini aç/kapat | <kbd>⌘⇧F</kbd> | <kbd>Ctrl+Shift+F</kbd> |

Panel otomatik olarak geçerli sekmenin çalışma dizinine bağlanır (sekme yalıtılmış bir Git worktree içinde çalıştığında dahil).

## Diff görüntüleyici

- **Yan yana veya satır içi** — panel başlığında bölünmüş ve birleşik diff görünümleri arasında geçiş yapın.
- **Sözdizimi vurgulama** — kaynak dosyalarında otomatik dil algılama.
- **Satır içi hunk genişletme** — çevreleyen kodu ortaya çıkarmak için bir hunk etrafındaki bağlam satırlarına tıklayın.
- **Dosya listesi** — değiştirilen dosyalar arasında hızla atlayın.

Değişiklikler görünürken her 10 saniyede bir ve harici kaydetmelerden hemen sonra otomatik yenilenir.

## Commit geçmişi

Geçerli daldaki sayfalanmış commit'lere (özet/hash, konu, yazar, zaman damgası) göz atmak için **History** sekmesine geçin ve farkını incelemek üzere herhangi bir commit'e tıklayın.

## Senkronizasyon kontrolleri

Üst çubuk geçerli dalı, izlenen upstream dalını ve ileri/geri sayılarını üç eylemle birlikte gösterir:

- **Fetch** — arka planda her 3 dakikada bir otomatik çalışır, ayrıca isteğe bağlı tetiklenebilir.
- **Pull** — güvenli olduğunda fast-forward pull yapar.
- **Push** — commit'leri yapılandırılan upstream'e gönderir.

{% call callout('warning', 'Senkronizasyon gitmediğinde') %}
Sync güvenli olmayan eylemleri — **No upstream**, **Auth failure**, **Diverged branches**, **Local uncommitted changes** veya **Rejected non-fast-forward** — kasıtlı olarak reddeder ve nedenini açıklar.
{% endcall %}

## Tek tık Ask Agent

Bir senkronizasyon hatası oluştuğunda hata balonu bir **Ask Agent** düğmesi sunar. Buna tıklamak tam hata bağlamını, `git` çıktısını ve dal durumunu etkin bir ajan oturumuna aktarır (**Settings → Agent → Git Help Agent** altından **Claude**, **Codex** ve **Gemini (`agy`)** arasında yapılandırılabilir).

## Yalıtılmış Git worktree'ler

Dosya çakışmaları olmadan aynı depoda birden fazla görevi paralel mi yürütmeniz gerekiyor? `~/.purplemux/worktrees/` altında sekme başına özel bir **Git worktree** açmak için **Launch Session…** kullanın; dal önerisi ve sekme kapatırken kirli-durum denetimli temizlikle birlikte gelir. Bkz. [Git worktree ve başlatma penceresi](/agentmux/tr/docs/worktrees-launch/).

## Sıradaki adımlar

- **[Git worktree ve başlatma penceresi](/agentmux/tr/docs/worktrees-launch/)** — sekme başına paralel yalıtılmış dallar.
- **[Sekmeler, paneller & sürükle-bırak](/agentmux/tr/docs/tabs-panes/)** — Diff panelini bir ajanla yan yana yerleştirin.
- **[Tam ayarlar rehberi](/agentmux/tr/docs/settings-reference/)** — Git Help Agent sağlayıcınızı yapılandırın.
