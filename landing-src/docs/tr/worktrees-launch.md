---
title: Git worktree ve başlatma penceresi
description: Yapay zeka ajanlarını isteğe bağlı başlangıç prompt'uyla sekme başına yalıtılmış Git worktree'ler içinde başlatın ve sekmeyi kapatırken güvenli kirli-durum denetimiyle temizleyin.
eyebrow: Çalışma alanları & Terminal
permalink: /tr/docs/worktrees-launch/index.html
---
{% from "docs/callouts.njk" import callout %}

Aynı çalışma dizininde iki ajan çalıştırmak dosya çakışmalarına ve bozuk `git status` durumlarına yol açar. **agentmux** bunu birleşik **Launch Session** penceresiyle çözer: yerleşik herhangi bir ajanı veya özel CLI profilini, isteğe bağlı bir **Initial Prompt** ile kendi yalıtılmış **Git worktree** ortamında başlatın.

## Launch Session penceresi

**+** sekme menüsündeki (ve mobil yeni sekme sayfasındaki) tüm tek tık hızlı başlatma girişleri yerinde kalırken, **Launch Session…** seçeneğini seçmek tam başlatıcıyı açar:

1. **Agent or Profile** — yerleşik hedeflerden birini (**Claude**, **Codex**, **Gemini (`agy`)**, **Pi**, **Oh My Pi (`omp`)**, **Terminal**) veya **Settings → CLI Profiles** içinde yapılandırılmış etkin bir özel **CLI Profile** seçin.
2. **Initial Prompt (isteğe bağlı)** — çok satırlı bir görev prompt'u yazın (istediğiniz zaman <kbd>⌘Enter</kbd> / <kbd>Ctrl+Enter</kbd> ile gönderin).
3. **Isolated Git Worktree (anahtar)** — bu sekme için özel bir dal (branch) çalışma kopyası oluşturun veya bağlayın.
4. **Tab Name (isteğe bağlı)** — varsayılan olarak dal adını (worktree sekmeleri için) veya profil adını alır.

## Sunucu tarafında Initial Prompt teslimi

Yeni açılan bir ajan sekmesine prompt yazmak, CLI hâlâ açılıyorsa veya klasör güven isteminde bekliyorsa çoğu zaman başarısız olur.

agentmux, `initialPrompt` değerini sunucuda kuyruğa alır (`src/lib/initial-prompt-delivery.ts`) ve ajan `cliState === 'idle'` durumuna ulaşana kadar bekler:

- Başlatma sürecini ve tüm `needs-input` klasör güven onaylarını otomatik olarak bekler.
- Hazır olduğunda metni `tmux send-keys -l` / bracketed paste (`sendPromptText`) üzerinden güvenle iletir ve ardından gönderir.
- `defaultPrompt` tanımlı bir **CLI Profile** seçtiyseniz, Launch Session penceresi başlatmadan önce gözden geçirip düzenleyebilmeniz için alanı otomatik doldurur.

## Sekme başına yalıtılmış Git worktree'ler

Bir Git deposuna işaret eden çalışma alanında (`GET /api/git/worktrees`) **Create isolated worktree** etkinleştirildiğinde:

- **Base branch** — depoda algılanan tüm yerel ve uzak dallar arasından seçim yapın.
- **Branch name** — gerçek zamanlı doğrulanır (`isValidGitBranchName`). Initial Prompt'unuzdan temiz bir slug otomatik üretmek için **Suggest branch** düğmesine tıklayın (örneğin `feat/fix-oauth-callback`).
- **Use existing branch** — yerel dal adı zaten varsa, bir onay kutusu hata vermek yerine worktree'yi o mevcut dala bağlamanızı sağlar.

### Worktree'lerin konumu ve çalışma alanlarının temiz kalması

Yönetilen worktree'ler şu yolda oluşturulur:

```text
~/.purplemux/worktrees/<repo>-<hash>/<slug>-<id>/
```

- Worktree sekmeleri sekme çubuğunda dal adını gösteren mor bir `GitBranch` rozeti taşır.
- Sekmeye sağ tıklayıp **Copy worktree path** seçeneğini seçerek tam dizin yolunu panonuza kopyalayabilirsiniz.
- **Çalışma alanı kök güvenliği**: bir worktree sekmesini açmak veya odaklamak çalışma alanının birincil kök dizinini (`directories[0]`) **asla üzerine yazmaz**; böylece yeni standart sekmeler yine ana deponuzda başlar.

{% call callout('tip', 'CLI Profili başına otomatik worktree') %}
**Settings → CLI Profiles** içinde bir profilde (örneğin kod inceleme veya refaktör önayarında) **Use Git worktree by default** seçeneğini açın; böylece o profili her seçtiğinizde Launch Session penceresi worktree yalıtımını otomatik olarak etkinleştirir.
{% endcall %}

## Sekme kapatırken güvenli temizlik

Bir worktree tarafından desteklenen sekmeyi kapattığınızda, agentmux dosyaları sessizce silmek yerine **Worktree Close Dialog** (`WorktreeCloseDialog`) penceresini açar:

1. Kaydedilmemiş veya izlenmeyen değişiklikleri (`dirty` + değişen dosya sayısı) tespit etmek için canlı durum denetimi (`GET /api/git/worktrees?statusPath=...`) çalıştırır.
2. Sonrasında ne olacağını siz seçersiniz:
   - **Keep on disk** — worktree dizinini ve dalı diskte koruyarak sekmeyi ve tmux oturumunu kapatır.
   - **Remove worktree** — dizini kaldırır (kaydedilmemiş değişiklikler varsa önce **Force remove even with uncommitted changes** kutusunu açıkça işaretlemeniz gerekir).
   - **Also delete branch** — worktree kaldırılırken yerel Git dalını da silmek için isteğe bağlı onay kutusu.

{% call callout('warning', 'Yol sınırlama koruması') %}
Sunucu tarafındaki silme işlemi her yolu `isManagedWorktreePath` üzerinden doğrular; böylece yalnızca `~/.purplemux/worktrees/` içindeki worktree'ler otomatik olarak silinebilir — ana depo dizininiz asla tehlikeye girmez.
{% endcall %}

## Sıradaki adımlar

- **[Desteklenen ajanlar & CLI profilleri](/agentmux/tr/docs/agents-cli-profiles/)** — `defaultPrompt` ve `defaultWorktree` ile yeniden kullanılabilir önayarlar oluşturun.
- **[Kopyalama, yapıştırma & bağlam menüleri](/agentmux/tr/docs/clipboard-context-menus/)** — worktree yollarını kopyalayın ve sekmeleri çalışma alanları arasında taşıyın.
- **[Git workflow paneli](/agentmux/tr/docs/git-workflow/)** — herhangi bir worktree sekmesinde farkları inceleyin ve senkronize edin.
