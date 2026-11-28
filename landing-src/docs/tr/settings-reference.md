---
title: Tam ayarlar rehberi
description: Settings (⌘, / Ctrl+,) içindeki her sekme ve seçenek için referans — General, Appearance, Terminal, Agent, CLI Profiles, Notifications, Editor, Auth, Tailscale, Quick Prompts, Sidebar Items ve System.
eyebrow: Özelleştirme
permalink: /tr/docs/settings-reference/index.html
---
{% from "docs/callouts.njk" import callout %}

**Settings**'i istediğiniz zaman <kbd>⌘,</kbd> (macOS) veya <kbd>Ctrl+,</kbd> (Linux/Windows) tuşlarıyla ya da kenar çubuğundaki dişli düğmesinden açabilirsiniz. Ayarlar **12 sekmeye** ayrılmıştır ve yerel olarak `~/.purplemux/config.json` dosyasına (ayrıca profiller, promptlar ve kenar çubuğu bağlantıları için özel JSON dosyalarına) kaydedilir.

## 1. General

- **Language** — arayüzü ve AI Günlük Raporlarını **11 dil** arasında değiştirin: English, 한국어, 日本語, 中文（简体）, 中文（繁體）, Español, Français, Deutsch, Português (BR), Русский, Türkçe.
- **Theme** — **Light**, **Dark** veya **System** (Electron uygulamasında macOS yerel temasıyla senkronize olur).
- **Font Size** — **Normal**, **Large** veya **X-Large**.
- **Line Spacing** — **Tight**, **Normal**, **Relaxed** veya **Custom** (sayısal satır yüksekliği girişi).
- **Keyboard Shortcuts** — doğrudan etkileşimli kısayol kopya kağıdına ve tuş atama düzenleyicisine atlayan düğme.
- **Sürüm altbilgisi** — çalışan `agentmux` sürümünü ve commit özetini gösterir.

## 2. Appearance

- **Custom CSS** — **Apply** ve **Reset** eylemleriyle uygulama arayüzünün üzerine enjekte edilen canlı CSS düzenleyicisi.
- **Available CSS Variables** — **Surface**, **Text**, **Interactive**, **Border**, **Palette** ve **Semantic** belirteçlerine göre gruplanmış açılır referans (`--background`, `--sidebar`, `--primary`, `--ui-purple`, `--positive`, `--claude-active` vb.).

Örnek tarifler için [Özel CSS](/agentmux/tr/docs/custom-css/) sayfasına bakın.

## 3. Terminal

- **Terminal Color Theme** — `xterm.js` için bağımsız **Dark** ve **Light** tema ızgaraları (ör. Catppuccin, Dracula, Tokyo Night, GitHub Light); uygulama teması değiştiğinde otomatik olarak geçiş yapar.
- **Mobile Touch Key Bar** — mobil klavyelerin üzerinde görünen ekran yardımcı çubuğunun (`Esc`, `Tab`, `Ctrl`, oklar, `Paste`) ne zaman görüneceğini seçin: **Auto** (yalnızca dokunmatik cihazlar), **Always** veya **Never**.

## 4. Agent

Panodan başlatılan yapay zeka ajan sekmeleri için varsayılanları denetler:

- **Skip Permission Checks** — **Claude** ve **Gemini (`agy`)** için `--dangerously-skip-permissions`, **Codex** için `--yolo` geçirir. Yalnızca güvenilen depolarda etkinleştirin.
- **Show Terminal with Agent** — **On** olduğunda ajan sekmeleri canlı Sohbet/Zaman Akışı görünümü ve alttaki ham terminali **yan yana** bölünmüş açar; **Off** olduğunda Sohbet/Zaman Akışı paneli doldurur (istediğiniz zaman görünümleri değiştirebilirsiniz).
- **Git Help Agent** — başarısız bir Git Sync işleminde **Ask Agent**'a tıkladığınızda hangi sağlayıcının (**Claude**, **Codex** veya **Gemini**) bağlam alacağını seçin.
- **Daily Report Agent** — **Notlar**'da özetleri hangi sağlayıcının (**Claude**, **Codex** veya **Gemini**) üreteceğini seçin.

## 5. CLI Profiles

`~/.purplemux/cli-profiles.json` içinde saklanan yeniden kullanılabilir önayarları oluşturun, düzenleyin, çoğaltın, açıp kapatın veya silin:

- Bir **Base Provider** (`claude`, `codex`, `agy`, `pi`, `omp` veya `custom`) seçin, ekstra bayraklar veya tam özel komut ekleyin, isteğe bağlı **Default Prompt** belirleyin ve **Use Git worktree by default** seçeneğini açın.
- Etkin profiller hem tek tık **+** menüsünde hem de **Launch Session** penceresinde görünür.

Bkz. [Desteklenen ajanlar & CLI profilleri](/agentmux/tr/docs/agents-cli-profiles/).

## 6. Notifications

- **Enable Web Push Notifications** — geçerli tarayıcıyı/PWA'yı abone eder (HTTPS veya `localhost` gerektirir). Tarayıcı izni reddedilirse veya Push API kullanılamıyorsa net bir uyarı gösterir.
- **Subscribed Devices** — platforma göre (`Apple`, `Chrome / Android`, `Firefox`, `Windows`) etiketlenmiş kayıtlı uç noktaları listeler, **This device** işaretini gösterir ve eski abonelikleri kaldırmanıza olanak tanır.
- **Completion Toasts** — bir ajan turu tamamladığında uygulama içi bildirim balonlarını açıp kapatın, **Toast Duration** (`1–60` saniye) ayarlayın ve bağımsız **Desktop** ve **Mobile** ekran konumlarını seçin.

## 7. Editor

Çalışma alanlarında ve fark görünümlerinde gösterilen **Open in Editor** eylemini yapılandırın:

- **Önayarlar**: **Off**, **VS Code**, **Cursor**, **code-server** veya **Custom**.
- **code-server**: HTTP/HTTPS URL'nizi girin (`?folder=...` ekler).
- **Custom template**: `{folder}` veya `{folderEncoded}` kullanan herhangi bir URI veya URL şablonu girin (ör. `myeditor://open?path={folderEncoded}`); alanın altında canlı önizleme görünür.

## 8. Auth

- **Change Password** — pano giriş parolasını ayarlayın veya güncelleyin (`~/.purplemux/config.json` içinde `scrypt` ile özetlenir). 8 karakterlik rastgele onaltılık parola üretmek için bir zar düğmesi içerir.
- Yeni parola uygulamak sunucuyu/uygulamayı yeniden başlatmayı gerektirir. Unutulan parolayı sıfırlamak için `~/.purplemux/config.json` dosyasını silip ilk kurulumu yeniden çalıştırmak üzere yeniden başlatın.

## 9. Tailscale

- Tailscale kurulum/bağlantı durumunu inceleyin ve Tailscale Serve (`tailscale serve --bg 8022`) aracılığıyla uzak HTTPS erişimini yönetin. Bkz. [Tailscale erişimi](/agentmux/tr/docs/tailscale/).

## 10. Quick Prompts

- Sohbet/Zaman Akışı girdi çubuğunun üstünde gösterilen tek tık prompt çiplerini (`~/.purplemux/quick-prompts.json`) yönetin: yeniden sıralamak için tutamaçları sürükleyin, yerleşik promptları (**Commit**, **Simplify**) açıp kapatın, özel çok satırlı promptlar ekleyin/düzenleyin/silin veya varsayılanlara sıfırlayın.

## 11. Sidebar Items

- Kenar çubuğunun altındaki kısayol simgelerini (`~/.purplemux/sidebar-items.json`) özelleştirin: yeniden sıralamak için sürükleyin, yerleşik bağlantıları açıp kapatın veya aranabilir bir `lucide-react` simge seçiciyle özel URL'ler ekleyin.

## 12. System

- **Network Access** — bağlama arayüzü politikası: **Localhost only** (`127.0.0.1`), **Tailscale** veya **All interfaces** (`0.0.0.0`). `HOST` ortam değişkeniyle geçersiz kılındığında kilitlenir; localhost dışına değiştirmek yeniden başlatma ister.
- **Start Server at Login** *(yalnızca macOS Electron uygulaması)* — `com.purplemux.server` LaunchAgent'ını kurar/yönetir.
- **Show System Resources** *(yalnızca Electron uygulaması)* — arayüzde canlı CPU/RAM göstergelerini açıp kapatır.
- **Attached Images** — **Clean now** düğmesi `~/.purplemux/uploads/` altındaki tüm geçici yüklenmiş görüntüleri hemen siler (24 saatten eski dosyalar başlangıçta da temizlenir).
- **Reset tmux Server** — `/reset` aracılığıyla yalıtılmış `purple` tmux durumunu yeniden başlatan yıkıcı sıfırlama (`Reset`).

## Sıradaki adımlar

- **[Kenar çubuğu & ajan seçenekleri](/agentmux/tr/docs/sidebar-options/)** — hızlı promptlar, kenar çubuğu bağlantıları ve ajan anahtarlarına derin bakış.
- **[Veri dizini](/agentmux/tr/docs/data-directory/)** — her ayar sekmesinin arkasındaki tam JSON dosyaları.
- **[Güvenlik & kimlik doğrulama](/agentmux/tr/docs/security-auth/)** — parola özetleme, `x-pmux-token` ve güvenli ağ bağlama.
