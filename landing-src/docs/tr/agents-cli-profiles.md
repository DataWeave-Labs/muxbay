---
title: Desteklenen ajanlar & CLI profilleri
description: Claude Code, Codex, Gemini (agy), Pi, Oh My Pi (omp) ve özel CLI profillerini canlı zaman akışları, kotalar ve yeniden kullanılabilir önayarlarla yan yana çalıştırın.
eyebrow: Yapay Zeka Ajanları & Modlar
permalink: /tr/docs/agents-cli-profiles/index.html
---
{% from "docs/callouts.njk" import callout %}

**agentmux**, çoklu ajan mühendislik kokpitidir. **Claude Code**, **OpenAI Codex**, **Google Gemini (`agy`)**, **Pi**, **Oh My Pi (`omp`)** ve kendi özel CLI araçlarınızı aynı çalışma alanında yan yana çalıştırabilir — ve tek tıkla başlatma için yeniden kullanılabilir **CLI Profilleri** kaydedebilirsiniz.

## Desteklenen ajanlar matrisi

| Ajan | Canlı Zaman Akışı | 5s / 7g Kotalar | Oturum Devam Ettirme | Git Worktree'ler | Başlangıç Prompt'u | İzin Atlama Bayrağı |
|---|---|---|---|---|---|---|
| **Claude Code** | ✅ `~/.claude/projects/` | ✅ Statusline (`statusline.sh`) | ✅ Tek tık & otomatik devam | ✅ | ✅ | `--dangerously-skip-permissions` |
| **Codex** | ✅ `~/.codex/sessions/` | ✅ Yerleşik | ✅ Liste & paylaşılan GPTWork | ✅ | ✅ | `--yolo` |
| **Gemini (`agy`)** | ✅ Transcript JSONL | ✅ `antigravity-quota-gauge` | ✅ Liste & <kbd>⌘⇧G</kbd> | ✅ | ✅ | `--dangerously-skip-permissions` |
| **Pi / `omp`** | ✅ `~/.pi/`, `~/.omp/` | ✅ | ✅ `--resume` & TUI hook | ✅ | ✅ | — |
| **Özel Profiller** | Terminal (veya temel UI) | `baseProvider` üzerinden | Komut üzerinden | ✅ İsteğe bağlı varsayılan | ✅ `defaultPrompt` | Özel komut / bayraklar |

## Sağlayıcı öne çıkanları

### Claude Code
- `~/.claude/projects/` altından JSONL transkriptlerini okur ve hook'lar (`~/.purplemux/hooks.json`) aracılığıyla gerçek zamanlı durum (`busy`, `needs-input`, `ready-for-review`) üretir.
- `~/.purplemux/statusline.sh` üzerinden 5s/7g kotalarını izler.
- Tek tıkla devam ettirme, sunucu yeniden başlatmada otomatik devam ettirme ve **Skip Permission Checks** açıkken `--dangerously-skip-permissions` desteğine sahiptir.

### OpenAI Codex
- `~/.codex/sessions/` altını okur ve yerleşik hız sınırlarını izler.
- **Skip Permission Checks** açıkken `--yolo` destekler.
- Yinelenen bir süreç başlatmadan `pt-gptwork-*` bildirimleri aracılığıyla paylaşılan **GPTWork** Codex tmux oturumlarına (`GPTWORK_CODEX_TUI_TRANSPORT=tmux`) doğrudan bağlanabilir — ve paylaşılan bir sekmeyi kapatmak GPTWork'ün oturumunu asla sonlandırmaz.

### Gemini (`agy`)
- Canlı JSONL transkript zaman akışı, çalışma alanı oturum listesi (`/api/agy/sessions`) ve durum hook'ları (`agy-hook.sh`) sunan yerel `agy-cli` panelleri.
- `~/.cache/antigravity-quota-gauge/latest.json` dosyasını okuyarak kenar çubuğunda 5s/7g kota çubuklarını gösterir.
- `/stats` analizlerine, **Git Help Agent**, **Daily Reports**, **Skip Permission Checks** (`--dangerously-skip-permissions`) ve hızlı mod geçişine (<kbd>⌘⇧G</kbd> / <kbd>Ctrl+Shift+G</kbd>) dahildir.

### Pi & Oh My Pi (`omp`)
- `~/.pi/` ve `~/.omp/` okuyan özel paneller; zaman akışı akışı, `--resume` / `--session` ile başlatma ve `session_before_switch` hook'u sayesinde TUI içi `/resume` geçişlerinin canlı takibini sağlar.

## Yapılandırılabilir CLI Profilleri

Her sekme açtığınızda aynı CLI bayraklarını, model geçersiz kılmalarını veya prompt'ları yazmak yerine, **Settings (<kbd>⌘,</kbd>) → CLI Profiles** bölümünde yeniden kullanılabilir **CLI Profilleri** tanımlayın.

Profiller `~/.purplemux/cli-profiles.json` içinde kalıcı olarak saklanır.

### Profil alanları

| Alan | Açıklama |
|---|---|
| **Profile Name** | **+** menüsünde, mobil yeni sekme penceresinde ve Launch Session penceresinde gösterilen görünen etiket (60 karaktere kadar) |
| **Base Provider** | `claude`, `codex`, `agy` (Gemini), `pi`, `omp` veya `custom` |
| **Extra Flags** *(yerleşik sağlayıcılar için)* | Sağlayıcının başlatma komutuna eklenir (ör. `--model opus`, `--sandbox workspace-write`) |
| **Full Command** *(`custom` için)* | Yeni terminal sekmesinin içinde çalıştırılacak tam shell komutu (tek satır, `custom` için zorunlu) |
| **Default Prompt** *(isteğe bağlı)* | Launch Session ile başlatıldığında Initial Prompt olarak önceden doldurulur (veya başlatmada otomatik kuyruğa alınır) |
| **Use Git worktree by default** | Bu profil Launch Session içinde seçildiğinde yalıtılmış worktree oluşturmayı otomatik açar |
| **Enabled anahtarı** | Profili silmeden başlatma menülerindeki görünürlüğü açıp kapatır |

### Örnek önayarlar

- **Claude Opus Reviewer**: Base `claude` · Extra flags `--model opus` · Default worktree `On` · Default prompt `"Review the current branch diff for regressions and missing tests."`
- **Gemini Fast Fix**: Base `agy` · Extra flags *(herhangi bir özel CLI bayrağı)* · Default worktree `On`
- **Custom Aider / Script**: Base `custom` · Command `aider --watch-files` · Özel bir terminal sekmesinde çalışır

{% call callout('tip', 'Tek tık veya Launch Session') %}
Etkin CLI Profilleri, tek tıkla başlatma için doğrudan **+** sekme menüsünde ve başlatmadan önce prompt'u, dalı veya worktree'yi değiştirebileceğiniz **Launch Session…** hedef açılır listesinde görünür.
{% endcall %}

## Sıradaki adımlar

- **[Terminal & sohbet modu (zaman akışı)](/agentmux/tr/docs/live-session-view/)** — zaman akışı, terminal, yan yana ve fark görünümleri arasında geçiş yapın.
- **[Git worktree ve başlatma penceresi](/agentmux/tr/docs/worktrees-launch/)** — herhangi bir ajanı veya profili yalıtılmış bir dal worktree'sinde başlatın.
- **[Tam ayarlar rehberi](/agentmux/tr/docs/settings-reference/)** — Skip Permission Checks ve varsayılan ajan sağlayıcılarını yapılandırın.
