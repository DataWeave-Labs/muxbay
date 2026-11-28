---
title: Kullanım, kotalar & /stats
description: Claude, Codex ve Gemini (agy) için gerçek zamanlı 5 saatlik ve 7 günlük kota çubukları, ayrıca Est. API Value KPI'larıyla çoklu sağlayıcılı /stats v4 analizleri.
eyebrow: Yapay Zeka Ajanları & Modlar
permalink: /tr/docs/usage-rate-limits/index.html
---
{% from "docs/callouts.njk" import callout %}

Bir görevin ortasında hız sınırına çarpmak akışı keser. **agentmux**, **Claude Code**, **Codex** ve **Gemini (`agy`)** için **5 saatlik** ve **7 günlük** kota göstergelerini doğrudan kenar çubuğuna çeker ve yerel çoklu sağlayıcılı bir **`/stats`** analiz panosu sunar.

## Çoklu sağlayıcılı kenar çubuğu kota göstergeleri

Kenar çubuğunun altındaki **5h** ve **7d** çubukları tüketilen yüzdeyi, sıfırlamaya kalan süreyi ve soluk bir hız projeksiyon çubuğunu gösterir:

| Sağlayıcı | Veri kaynağı |
|---|---|
| **Claude Code** | Claude statusline JSON'unu `/api/status/statusline` adresine gönderen `~/.purplemux/statusline.sh` |
| **Codex** | Yerleşik Codex oturumu hız sınırı takibi |
| **Gemini (`agy`)** | `~/.cache/antigravity-quota-gauge/latest.json` (`antigravity-quota-gauge` kaynağından) |

### Renk eşikleri

| Kullanım | Renk |
|---|---|
| 0–49 % | Turkuaz — rahat |
| 50–79 % | Kehribar — hızınızı ayarlayın |
| 80–100 % | Kırmızı — pencere sınırına yaklaşıyor |

{% call callout('tip', 'Projeksiyon ham yüzdeden iyidir') %}
Her dolu çubuğun arkasındaki soluk çubuk, pencere sıfırlanmadan önce mevcut tüketim hızınızın nereye varacağını gösterir — %100'e ulaşmadan çok önce erken uyarı verir.
{% endcall %}

## `/stats` panosu (`⌘⇧U` / `Ctrl+Shift+U`)

Kullanım analizlerini kenar çubuğundan veya <kbd>⌘⇧U</kbd> / <kbd>Ctrl+Shift+U</kbd> ile açın. **Claude**, **Codex**, **Gemini** veya **birleşik (`Claude + Codex + Gemini`)** görünümünü inceleyebilirsiniz:

### Genel bakış kartları & **Est. API Value**

Dört KPI kartı — **Total sessions**, **Est. API Value (Total)**, **Est. API Value (Today)** ve **Est. API Value (This month)** — dönemden döneme eğilimlerle birlikte.

{% call callout('note', '"Est. API Value" ne anlama gelir') %}
Claude, Codex ve Gemini genelinde etkinliği tek biçimde karşılaştırabilmeniz için token kullanımı genel API tarifeleri üzerinden fiyatlandırılır. Sabit ücretli bir abonelikle (Claude Pro/Max, ChatGPT Plus/Pro, Google AI planı) çalışıyorsanız, **Est. API Value** aylık faturanızı değil, eşdeğer API tüketimini temsil eder.
{% endcall %}

### Grafikler & dağılımlar

- **Modele göre token kullanımı** — modele ve token türüne (girdi, çıktı, önbellek okumaları, önbellek yazmaları) göre bölünmüş yığılmış günlük çubuklar.
- **Proje başına dağılım** — çalışma dizini başına oturumlar, mesajlar, tokenlar ve Est. API Value, detay grafiklerle.
- **Etkinlik & seriler** — en uzun seri, mevcut seri, aktif günler ve günlük ortalama oturumlarla 30 günlük etkinlik eğrisi.
- **Haftalık zaman çizelgesi** — hafta boyunca eşzamanlılık kalıplarını gösteren gün × saat ısı haritası.

## Doğruluk & önbellek v4

İstatistik motoru (`~/.purplemux/stats/cache.json`, `CACHE_VERSION = 4`), yerel JSONL transkriptlerini (`~/.claude/projects/`, `~/.codex/sessions/` ve Gemini transkriptleri) tamamen çevrimdışı okur ve üç doğruluk koruması uygular:

- **Dosyalar arası tekilleştirme** (`usageId` ile); böylece devam ettirilen veya çakışan JSONL günlükleri asla çift sayılmaz.
- **Sentetik mesaj filtreleme**; yalnızca araç sonucu içeren `user` girişlerinin insan prompt'u olarak şişirilmesini önler.
- **Yerel saat dilimi gruplaması**; günlük ve saatlik grafiklerin UTC yerine yerel saatinizle hizalanmasını sağlar.

## Sıradaki adımlar

- **[Notlar (AI günlük raporu)](/agentmux/tr/docs/notes-daily-report/)** — bu oturumlardan üretilen gün sonu Markdown özetleri.
- **[Desteklenen ajanlar & CLI profilleri](/agentmux/tr/docs/agents-cli-profiles/)** — Claude, Codex ve Gemini (`agy`) için kurulum ayrıntıları.
- **[Veri dizini](/agentmux/tr/docs/data-directory/)** — `~/.purplemux/stats/` önbelleklerinin nasıl saklandığı.
