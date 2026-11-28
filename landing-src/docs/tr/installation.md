---
title: Kurulum
description: Kurulum seçenekleri — npx, global, macOS yerel uygulaması veya kaynaktan çalıştırma.
eyebrow: Başlarken
permalink: /tr/docs/installation/index.html
---
{% from "docs/callouts.njk" import callout %}

[Hızlı başlangıç](/muxbay/tr/docs/quickstart/)'ta `git clone https://github.com/byackee/muxbay.git` çalıştırdıysanız ve bu yeterli olduysa işiniz bitti. Bu sayfa kalıcı bir kurulum, masaüstü uygulaması veya kaynaktan çalıştırma isteyenler için.

## Gereksinimler

- **macOS 13+ veya Linux** — Windows desteklenmez. WSL2 genelde çalışır ama test matrisimizin dışındadır.
- **[Node.js](https://nodejs.org) 20 veya üstü** — `node -v` ile kontrol edin.
- **[tmux](https://github.com/tmux/tmux)** — 3.0+ herhangi bir sürüm.

## Kurulum yöntemleri

### npx (kurulumsuz)

```bash
npx muxbay@latest
```

İlk çalıştırmada muxbay'ı indirir ve `~/.npm/_npx/` altına önbelleğe alır. Hızlıca denemek veya uzak bir makinede ad-hoc çalıştırmak için en uygunu. Her çalıştırmada en güncel sürüm kullanılır.

### Global kurulum

```bash
npm install -g muxbay
muxbay
```

pnpm ve yarn da aynı şekilde çalışır (`pnpm add -g muxbay` / `yarn global add muxbay`). Sonraki çalıştırmalar daha hızlı başlar çünkü çözümlemeye gerek kalmaz. Güncelleme: `npm update -g muxbay`.

İkili dosya kısa olsun diye `pmux` adıyla da kullanılabilir.

### macOS yerel uygulaması

[Releases](https://github.com/byackee/muxbay/releases/latest) sayfasından en son `.dmg`'yi indirin — Apple Silicon ve Intel yapıları sağlanır. Otomatik güncelleme yerleşik.

Uygulama Node, tmux ve muxbay sunucusunu içerir; ayrıca şunları sağlar:

- Sunucu durumunu gösteren menü çubuğu simgesi
- Yerel bildirimler (Web Push'tan ayrı)
- Oturum açıldığında otomatik başlatma (**Ayarlar → Genel** içinden açılır)

### Kaynaktan çalıştırma

```bash
git clone https://github.com/byackee/muxbay.git
cd muxbay
pnpm install
pnpm start
```

Geliştirme için (sıcak yeniden yükleme):

```bash
pnpm dev
```

## Port ve ortam değişkenleri

muxbay **8022** portunda dinler (mizah olsun diye web + ssh). `PORT` ile değiştirin:

```bash
PORT=9000 muxbay
```

Loglama `LOG_LEVEL` (varsayılan `info`) ve modül başına geçersiz kılma için `LOG_LEVELS` ile kontrol edilir:

```bash
LOG_LEVEL=debug muxbay
# yalnızca Claude hook modülünü debug et
LOG_LEVELS=hooks=debug muxbay
# birden fazla modülü aynı anda
LOG_LEVELS=hooks=debug,status=warn muxbay
```

Mevcut seviyeler: `trace` · `debug` · `info` · `warn` · `error` · `fatal`. `LOG_LEVELS`'ta listelenmeyen modüller `LOG_LEVEL`'a düşer.

Tam liste için [Portlar & ortam değişkenleri](/muxbay/tr/docs/ports-env-vars/) sayfasına bakın.

## Açılışta başlatma

{% call callout('tip', 'En kolay yol') %}
macOS uygulamasını kullanıyorsanız **Ayarlar → Genel → Oturum açıldığında başlat**'ı etkinleştirin. Yazılacak betik yok.
{% endcall %}

CLI kurulumu için launchd (macOS) veya systemd (Linux) ile sarmalayın. Asgari bir systemd birimi şöyle görünür:

```ini
# ~/.config/systemd/user/purplemux.service
[Unit]
Description=muxbay

[Service]
ExecStart=/usr/local/bin/purplemux
Restart=on-failure

[Install]
WantedBy=default.target
```

```bash
systemctl --user enable --now muxbay
```

## Güncelleme

| Yöntem | Komut |
|---|---|
| npx | otomatik (her çalıştırmada en güncel) |
| Global npm | `npm update -g muxbay` |
| macOS uygulaması | otomatik (açılışta günceller) |
| Kaynaktan | `git pull && pnpm install && pnpm start` |

## Kaldırma

```bash
npm uninstall -g muxbay          # veya pnpm remove -g / yarn global remove
rm -rf ~/.purplemux                 # ayarları ve oturum verisini siler
```

Yerel uygulama olağan şekilde Çöp Kutusu'na sürüklenir. `~/.purplemux/` altında tam olarak ne saklandığı için [Veri dizini](/muxbay/tr/docs/data-directory/) sayfasına bakın.
