---
title: Veri dizini
description: ~/.purplemux/ dizininin tam yapısı — ayarlar, çalışma alanları, CLI profilleri, yalıtılmış Git worktree'ler, ajan hook'ları, yüklemeler ve stats v4 önbelleği.
eyebrow: Referans
permalink: /tr/docs/data-directory/index.html
---
{% from "docs/callouts.njk" import callout %}

**agentmux**'ın tuttuğu her kalıcı durum parçası — ayarlar, düzenler, CLI profilleri, yalıtılmış Git worktree'ler, oturum geçmişi ve önbellekler — **`~/.purplemux/`** altında yaşar. Dizin adı `purplemux`'tan korunmuştur, böylece mevcut kurulumlar sıfır geçişle temizce yükseltilir.

## Bir bakışta yerleşim

```text
~/.purplemux/
├── config.json              # uygulama yapılandırması (auth, tema, yerel ayar, ajan seçenekleri, özel CSS)
├── workspaces.json          # çalışma alanı listesi + kenar çubuğu durumu
├── workspaces/
│   └── {wsId}/
│       ├── layout.json           # özyinelemeli panel/sekme ağacı (worktree, profileId, agentState)
│       ├── message-history.json  # çalışma alanı başına girdi geçmişi
│       └── claude-prompt.md      # --append-system-prompt-file içeriği
├── cli-profiles.json        # özel CLI profilleri (Settings → CLI Profiles)
├── worktrees/               # sekme başına yönetilen yalıtılmış Git worktree'ler
│   └── {repo}-{hash}/
│       └── {slug}-{id}/
├── hooks.json               # Claude Code hook + statusline yapılandırması (üretilir)
├── status-hook.sh           # ajan durum hook'u → POST /api/status/hook (üretilir, 0755)
├── statusline.sh            # Claude statusline → POST /api/status/statusline (üretilir, 0755)
├── agy-hook.sh              # Gemini (agy) durum hook betiği (üretilir, 0755)
├── rate-limits.json         # en son statusline JSON'u
├── session-history.json     # tamamlanan ajan oturum günlüğü (çalışma alanları arası)
├── quick-prompts.json       # özel hızlı promptlar + devre dışı bırakılan yerleşikler
├── sidebar-items.json       # özel kenar çubuğu öğeleri + devre dışı bırakılan yerleşikler
├── vapid-keys.json          # Web Push VAPID anahtar çifti (üretilir)
├── push-subscriptions.json  # Web Push uç nokta abonelikleri
├── cli-token                # CLI kimlik doğrulama tokenı (üretilir)
├── port                     # geçerli sunucu portu
├── pmux.lock                # tek örnek kilidi {pid, port, startedAt}
├── logs/                    # pino-roll günlük dosyaları
├── uploads/                 # sohbet girdi çubuğu üzerinden eklenen görüntüler ve dosyalar
└── stats/                   # çoklu sağlayıcılı /stats v4 önbelleği ve AI günlük raporları
```

Gizli bilgiler içeren dosyalar (config, tokenlar, düzenler, VAPID anahtarları, kilit) `0600` moduyla atomik olarak (`tmpFile → rename`) yazılır.

## Anahtar dosyalar & dizinler

| Yol | Ne saklar | Silmek güvenli mi? |
|---|---|---|
| `config.json` | scrypt ile özetlenmiş parola, HMAC gizli anahtarı, tema, dil, yazı tipi boyutu, satır aralığı, tuş atama geçersiz kılmaları, ajan bayrakları/sağlayıcıları, editör URL'si, ağ erişimi, özel CSS | Evet — ilk kurulumu yeniden çalıştırır |
| `workspaces.json` | Çalışma alanı dizini, kenar çubuğu genişliği / daraltılmış durum, etkin çalışma alanı kimliği | Evet — çalışma alanlarını ve sekmeleri siler |
| `cli-profiles.json` | Özel CLI profilleri (`id`, `name`, `baseProvider`, `command`, `defaultPrompt`, `defaultWorktree`, `enabled`) | Evet — özel profilleri temizler |
| `worktrees/` | Launch Session penceresinden oluşturulan yönetilen yalıtılmış Git worktree'ler | Yalnızca `git worktree remove` veya Worktree Close Dialog ile |
| `hooks.json`, `status-hook.sh`, `statusline.sh`, `agy-hook.sh` | Üretilen ajan hook betikleri ve Claude ayar yapılandırması | Evet — sonraki başlangıçta yeniden üretilir |
| `rate-limits.json` | En son Claude statusline JSON'u (`ts`, `model`, `five_hour`, `seven_day`, `context`, `cost`) | Evet — Claude çalıştıkça yeniden dolar |
| `session-history.json` | Çalışma alanları genelinde tamamlanan son 200 ajan oturumu | Evet — geçmişi temizler |
| `quick-prompts.json`, `sidebar-items.json` | `{ custom: […], disabledBuiltinIds: […], order: […] }` katmanları | Evet — varsayılanları geri yükler |
| `vapid-keys.json` / `push-subscriptions.json` | Web Push VAPID anahtarları ve tarayıcı uç noktaları | Push'u sıfırlamak için ikisini birlikte silin |
| `cli-token` / `port` / `pmux.lock` | 32 baytlık CLI tokenı (`x-pmux-token`), etkin port, tek örnek kilidi | `cli-token`/`port` yeniden üretilir; `pmux.lock`'u yalnızca canlı süreç yoksa silin |

{% call callout('warning', 'Kilit dosyası tuzakları') %}
Canlı hiçbir süreç yokken agentmux "already running" hatasıyla başlamayı reddederse, bayat `~/.purplemux/pmux.lock` dosyasını kaldırıp yeniden deneyin.
{% endcall %}

## `stats/` (`CACHE_VERSION = 4`)

Claude (`~/.claude/projects/`), Codex (`~/.codex/sessions/`) ve Gemini (`agy`) transkriptlerinden oluşturulan saf yerel önbellek:

- `stats/cache.json` — yerel saat diliminde tekilleştirilmiş v4 günlük toplamlar (`usageId` tekilleştirmesi).
- `stats/uptime-cache.json` — etkin dakika özeti.
- `stats/daily-reports/{YYYY-MM-DD}.json` — **Notlar** içinde üretilen AI günlük özetleri.

Tam yeniden hesaplamaya zorlamak için `stats/` dizinini istediğiniz zaman silin.

## `uploads/` & `logs/`

- **`uploads/{wsId}/{tabId}/`** — eklenen görüntüler/dosyalar (`image/png`, `jpeg`, `gif`, `webp`, maks. 10 MB, `0600` modu). 24 saatten eski dosyalar başlangıçta otomatik temizlenir veya **Settings → System → Attached Images → Clean now** ile istediğiniz zaman temizlenebilir.
- **`logs/`** — günlük `pino-roll` günlükleri (7 dosya saklama). `LOG_LEVEL` / `LOG_LEVELS` yapılandırması — bkz. [Portlar & ortam değişkenleri](/agentmux/tr/docs/ports-env-vars/).

## Yedeklemeler & sıfırlama

```bash
# Canlı PID kilidi hariç her şeyi yedekle
tar czf agentmux-backup.tgz --exclude pmux.lock -C ~ .purplemux
```

## Sıradaki adımlar

- **[Portlar & ortam değişkenleri](/agentmux/tr/docs/ports-env-vars/)** — portları, bağlamayı ve günlükleri kontrol eden ortam değişkenleri.
- **[Git worktree ve başlatma penceresi](/agentmux/tr/docs/worktrees-launch/)** — `worktrees/` dizininin nasıl güvenle yönetildiği.
- **[Tam ayarlar rehberi](/agentmux/tr/docs/settings-reference/)** — `config.json` tarafından desteklenen her arayüz seçeneği.
