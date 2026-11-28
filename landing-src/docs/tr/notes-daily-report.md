---
title: Notlar (AI günlük raporu)
description: Seçtiğiniz yapay zeka sağlayıcısı tarafından yerel olarak üretilen, Claude, Codex ve Gemini oturumlarınızın gün sonu Markdown özetleri.
eyebrow: Yapay Zeka Ajanları & Modlar
permalink: /tr/docs/notes-daily-report/index.html
---
{% from "docs/callouts.njk" import callout %}

Günün sonunda **agentmux**, **Claude Code**, **Codex** ve **Gemini (`agy`)** genelindeki oturum transkriptlerinizi okuyabilir ve **Notes** (<kbd>⌘⇧E</kbd> / <kbd>Ctrl+Shift+E</kbd>) içinde tek satırlık bir özet ile proje bazlı bir Markdown raporu yazabilir.

## Gün başına aldıklarınız

- **Tek satırlık özet** — Notes listesinde görünen kısa özet.
- **Ayrıntılı görünüm** — H3 konu başlıkları ve madde işaretli öne çıkanlarla projeye göre gruplanmış genişletilebilir Markdown raporu, ayrıca oturum sayısı ve Est. API Value başlığı.

## Rapor üretme & yapay zeka sağlayıcısını seçme

Raporlar Notes görünümünden isteğe bağlı olarak üretilir (eksik günleri sırayla geriye dönük doldurmak için **Generate**, **Regenerate** veya **Generate all**).

Özetleri hangi yapay zeka CLI'ının yazacağını **Settings (<kbd>⌘,</kbd>) → Agent → Daily Report Agent** altından seçebilirsiniz:

- **Claude** (`claude`)
- **Codex** (`codex`)
- **Gemini (`agy`)** (`agy`)

{% call callout('note', 'Dil uygulamayı takip eder') %}
Raporlar **agentmux**'ın ayarlı olduğu dilde üretilir (desteklenen 11 yerel ayarın tamamında). **Settings → General** içinden dili değiştirin ve bir günü o dilde yeniden yazmak için **Regenerate**'e tıklayın.
{% endcall %}

## Depolama & kısayollar

| Yüzey | Yol |
|---|---|
| Kenar çubuğu | **Notes** girişi |
| Kısayol | <kbd>⌘⇧E</kbd> (macOS) · <kbd>Ctrl+Shift+E</kbd> (Linux/Windows) |
| Depolama | `~/.purplemux/stats/daily-reports/<date>.json` |

Tüm transkriptler ve üretilen raporlar `~/.purplemux/` altında yerel kalır.

## Sıradaki adımlar

- **[Kullanım, kotalar & /stats](/agentmux/tr/docs/usage-rate-limits/)** — çoklu sağlayıcılı token grafikleri ve Est. API Value KPI'ları.
- **[Tam ayarlar rehberi](/agentmux/tr/docs/settings-reference/)** — Daily Report Agent sağlayıcısını değiştirin.
- **[Klavye kısayolları](/agentmux/tr/docs/keyboard-shortcuts/)** — Notes için <kbd>⌘⇧E</kbd> dahil.
