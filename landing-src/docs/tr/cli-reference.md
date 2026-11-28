---
title: CLI referansı
description: agentmux ve pmux ikili dosyalarının her alt komutu ve bayrağı.
eyebrow: Referans
permalink: /tr/docs/cli-reference/index.html
---
{% from "docs/callouts.njk" import callout %}

`agentmux`, ikili dosyayı kullanmanın iki yolunu sunar: bir sunucu başlatıcısı olarak (`agentmux` / `agentmux start`) ve çalışan bir sunucuyla konuşan bir HTTP API sarmalayıcısı olarak (`agentmux <subcommand>`). Kısa kısayol `pmux` aynıdır.

## İki rol, tek ikili

| Form | Yaptığı |
|---|---|
| `agentmux` | Sunucuyu başlat. `agentmux start` ile aynı. |
| `agentmux <subcommand>` | Çalışan bir sunucunun CLI HTTP API'siyle konuş. |
| `pmux ...` | `agentmux ...` için kısayol. |

`bin/purplemux.js`'deki dağıtıcı ilk argümanı ayırır: bilinen alt komutlar `bin/cli.js`'e gider, başka her şey (veya argüman yok) sunucuyu başlatır.

## Sunucuyu başlatma

```bash
agentmux              # varsayılan
agentmux start        # aynı şey, açık
PORT=9000 agentmux    # özel port
HOST=all agentmux     # her yere bağla
```

Tam env yüzeyi için [Portlar & ortam değişkenleri](/agentmux/tr/docs/ports-env-vars/) sayfasına bakın.

Sunucu bağlandığı URL'leri, modu ve auth durumunu yazdırır:

```
  ⚡ agentmux  v0.x.x
  ➜  Available on:
       http://127.0.0.1:8022
       http://192.168.1.42:8022
  ➜  Mode:   production
  ➜  Auth:   configured
```

`8022` zaten kullanımdaysa sunucu uyarır ve rastgele bir boş porta bağlanır.

## Alt komutlar

Tüm alt komutlar çalışan bir sunucu gerektirir. Portu `~/.purplemux/port`'tan ve auth tokenini `~/.purplemux/cli-token`'dan okurlar; ikisi de sunucu başlangıcında otomatik yazılır.

| Komut | Amaç |
|---|---|
| `agentmux workspaces` | Çalışma alanlarını listele |
| `agentmux tab list [-w WS]` | Sekmeleri listele (isteğe bağlı bir çalışma alanı kapsamına alınmış) |
| `agentmux tab create -w WS [-n NAME] [-t TYPE]` | Yeni bir sekme oluştur |
| `agentmux tab send -w WS TAB_ID CONTENT...` | Bir sekmeye girdi gönder |
| `agentmux tab status -w WS TAB_ID` | Bir sekmenin durumunu incele |
| `agentmux tab result -w WS TAB_ID` | Sekme panelinin geçerli içeriğini yakala |
| `agentmux tab close -w WS TAB_ID` | Sekmeyi kapat |
| `agentmux tab browser ...` | Bir `web-browser` sekmesini sür (yalnızca Electron) |
| `agentmux api-guide` | Tam HTTP API referansını yazdır |
| `agentmux help` | Kullanımı göster |

Belirtilmedikçe çıktı JSON'dur. `--workspace` ve `-w` birbirinin yerine kullanılabilir.

### `tab create` panel türleri

`-t` / `--type` bayrağı panel türünü seçer. Geçerli değerler:

| Değer | Panel |
|---|---|
| `terminal` | Düz shell |
| `claude-code` | `claude` zaten çalışıyor olan shell |
| `web-browser` | Gömülü tarayıcı (yalnızca Electron) |
| `diff` | Git diff paneli |

`-t` olmadan, düz bir terminal alırsınız.

### `tab browser` alt komutları

Bunlar yalnızca sekmenin panel türü `web-browser` olduğunda ve yalnızca macOS Electron uygulamasında çalışır — köprü aksi halde 503 döndürür.

| Alt komut | Döndürdüğü |
|---|---|
| `agentmux tab browser url -w WS TAB_ID` | Geçerli URL + sayfa başlığı |
| `agentmux tab browser screenshot -w WS TAB_ID [-o FILE] [--full]` | PNG. `-o` ile diske kaydeder; onsuz base64 döner. `--full` tam sayfayı yakalar. |
| `agentmux tab browser console -w WS TAB_ID [--since MS] [--level LEVEL]` | Son console girişleri (halka tampon, 500 girdi) |
| `agentmux tab browser network -w WS TAB_ID [--since MS] [--method M] [--url SUBSTR] [--status CODE] [--request ID]` | Son network girişleri; `--request ID` bir gövde alır |
| `agentmux tab browser eval -w WS TAB_ID EXPR` | Bir JS ifadesi değerlendir ve sonucu serileştir |

## Örnekler

```bash
# Çalışma alanınızı bulun
agentmux workspaces

# ws-MMKl07 çalışma alanında bir Claude sekmesi oluşturun
agentmux tab create -w ws-MMKl07 -t claude-code -n "refactor auth"

# Ona bir prompt gönderin (TAB_ID `tab list`'ten gelir)
agentmux tab send -w ws-MMKl07 tb-abc "Refactor src/lib/auth.ts to remove the cookie path"

# Durumunu izleyin
agentmux tab status -w ws-MMKl07 tb-abc

# Paneli yakalayın
agentmux tab result -w ws-MMKl07 tb-abc

# Bir web-browser sekmesini tam sayfa ekran görüntüsü
agentmux tab browser screenshot -w ws-MMKl07 tb-xyz -o page.png --full
```

## Kimlik doğrulama

Her alt komut `x-pmux-token: $(cat ~/.purplemux/cli-token)` gönderir ve sunucu tarafında `timingSafeEqual` ile doğrulanır. `~/.purplemux/cli-token` dosyası ilk sunucu başlangıcında `randomBytes(32)` ile üretilir ve `0600` modunda saklanır.

CLI'yı `~/.purplemux/`'u göremeyen başka bir shell veya betikten sürmeniz gerekirse, env değişkenlerini kullanın:

| Değişken | Varsayılan | Etki |
|---|---|---|
| `PMUX_PORT` | `~/.purplemux/port`'un içeriği | CLI'nın konuştuğu port |
| `PMUX_TOKEN` | `~/.purplemux/cli-token`'ın içeriği | `x-pmux-token` olarak gönderilen Bearer token |

```bash
PMUX_PORT=8022 PMUX_TOKEN=$(cat ~/.purplemux/cli-token) agentmux workspaces
```

{% call callout('warning') %}
CLI tokeni tam sunucu erişimi verir. Onu bir parola gibi ele alın. Sohbete yapıştırmayın, commit etmeyin veya bir build env değişkeni olarak açmayın. `~/.purplemux/cli-token`'ı silip sunucuyu yeniden başlatarak döndürün.
{% endcall %}

## update-notifier

`agentmux` her açılışta npm'i daha yeni bir sürüm için kontrol eder (`update-notifier` ile) ve varsa bir banner yazdırır. `NO_UPDATE_NOTIFIER=1` veya [standart `update-notifier` opt-out'larından](https://github.com/yeoman/update-notifier#user-settings) herhangi biri ile devre dışı bırakın.

## Tam HTTP API

`agentmux api-guide`, her `/api/cli/*` uç noktası için istek gövdeleri ve yanıt biçimleri dahil tam HTTP API referansını yazdırır — agentmux'ı doğrudan `curl` veya başka bir runtime'dan sürmek istediğinizde yararlıdır.

## Sıradaki adımlar

- **[Portlar & ortam değişkenleri](/agentmux/tr/docs/ports-env-vars/)** — daha geniş env yüzeyinde `PMUX_PORT` / `PMUX_TOKEN`.
- **[Mimari](/agentmux/tr/docs/architecture/)** — CLI'nın gerçekte ne ile konuştuğu.
- **[Sorun giderme](/agentmux/tr/docs/troubleshooting/)** — CLI "sunucu çalışıyor mu?" dediğinde.
