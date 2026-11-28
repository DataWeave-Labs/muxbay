---
title: Kenar çubuğu & ajan seçenekleri
description: Kenar çubuğu kısayollarını yeniden sıralayın ve gizleyin, hızlı promptları yönetin ve Settings → Agent altında varsayılan bayrakları ve sağlayıcıları yapılandırın.
eyebrow: Özelleştirme
permalink: /tr/docs/sidebar-options/index.html
---
{% from "docs/callouts.njk" import callout %}

Sürükle-bırak kullanarak hem alttaki **Kenar çubuğu** kısayol çubuğunu hem de sohbet girdisinin üstündeki **Quick Prompts** çubuğunu yeniden şekillendirebilir ve **Settings (<kbd>⌘,</kbd>) → Agent** altında yapay zeka ajanları için genel varsayılanları yapılandırabilirsiniz.

## Kenar çubuğu öğeleri

**Settings → Sidebar Items** bölümünü açın. Her giriş kenar çubuğunun altındaki bir simge düğmesini kontrol eder:

- Hem yerleşik hem de özel kısayolları yeniden sıralamak için tutamacı **sürükleyin**.
- Bir bağlantıyı silmeden gizlemek için anahtarı **kapatın**.
- **Add Item** — bir **Name** verin, aranabilir `lucide-react` **Icon** seçin ve herhangi bir `http(s)://` **URL** belirleyin.
- Özel öğeleri **düzenleyin / silin** veya yerleşikleri geri yüklemek için **Reset to Default**'a tıklayın.

## Hızlı promptlar

Sohbet/Zaman Akışı girdi çubuğunun üstündeki tek tık çipleri özelleştirmek için **Settings → Quick Prompts** bölümünü açın:

- Yerleşik çipler (**Commit** `/commit-commands:commit`, **Simplify** `/simplify`) açılıp kapatılabilir ve yeniden sıralanabilir.
- Çok satırlı promptları veya slash komutlarını kaydetmek için **Add prompt**'a tıklayın, yeniden sıralamak için tutamaçları sürükleyin ve özel girişleri istediğiniz zaman düzenleyin veya silin.

## Ajan seçenekleri (**Settings → Agent**)

Bu ayarlar panodan başlatılan yeni ajan oturumlarını ve yapay zeka yardımcılarını yönetir:

### Skip Permission Checks

Etkinleştirildiğinde agentmux yeni oturumlara sağlayıcının etkileşimsiz bayrağını otomatik olarak geçirir:

| Ajan | Geçirilen bayrak |
|---|---|
| **Claude Code** | `--dangerously-skip-permissions` |
| **Codex** | `--yolo` |
| **Gemini (`agy`)** | `--dangerously-skip-permissions` |

{% call callout('warning', 'Yalnızca güvenilen depolar') %}
**Skip Permission Checks**'i etkinleştirmek, ajanların her adımda onay istemeden araçları çalıştırmasına ve dosyaları düzenlemesine izin verir. Yalnızca güvenilen depolarda veya yalıtılmış Git worktree'ler içinde çalışırken etkinleştirin.
{% endcall %}

### Show Terminal with Agent

- **On (varsayılan)** — yeni ajan sekmelerini **Sohbet/Zaman Akışı** görünümü ve **ham Terminal** yan yana bölünmüş olarak açar.
- **Off** — yeni ajan sekmelerini Sohbet/Zaman Akışı paneli dolduracak şekilde Terminal daraltılmış olarak açar (<kbd>⌘⇧T</kbd> / <kbd>Ctrl+Shift+T</kbd> ile istediğiniz zaman Terminal moduna geçebilirsiniz).

### Git Help Agent & Daily Report Agent

- **Git Help Agent** — başarısız bir Git Sync bildiriminde **Ask Agent**'a tıklandığında hedef olarak **Claude**, **Codex** veya **Gemini (`agy`)** seçin.
- **Daily Report Agent** — **Notlar** içinde günlük Markdown özetleri üretmek için **Claude**, **Codex** veya **Gemini (`agy`)** seçin.

## Sıradaki adımlar

- **[Tam ayarlar rehberi](/agentmux/tr/docs/settings-reference/)** — tüm 12 Settings sekmesi için referans.
- **[Desteklenen ajanlar & CLI profilleri](/agentmux/tr/docs/agents-cli-profiles/)** — görev başına ajan bayrakları ve varsayılan worktree'ler kaydedin.
- **[Temalar & fontlar](/agentmux/tr/docs/themes-fonts/)** — görünüm, yazı tipi boyutları ve özel satır aralığı.
