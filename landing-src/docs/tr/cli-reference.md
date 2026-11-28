---
title: CLI referansı
description: muxbay, purplemux ve pmux ikili dosyalarının her alt komutu, panel türü ve bayrağı.
eyebrow: Referans
permalink: /tr/docs/cli-reference/index.html
---
{% from "docs/callouts.njk" import callout %}

**`muxbay`** üç eşdeğer ikili dosya adıyla birlikte gelir — `muxbay`, `purplemux` ve `pmux` (tümü `bin/purplemux.js` üzerinden yönlendirilir) — hem sunucuyu başlatmak hem de yerel HTTP API üzerinden sekmeleri/tarayıcıları betiklemek için kullanılır.

## İki rol, tek ikili dosya

| Biçim | Ne yapar |
|---|---|
| `muxbay` / `muxbay start` | Sunucuyu `:8022` üzerinde başlat |
| `muxbay <subcommand>` | Çalışan bir sunucunun CLI HTTP API'siyle konuş |
| `purplemux ...` / `pmux ...` | `muxbay ...` için geriye dönük uyumlu takma adlar |

## Sunucuyu başlatma

```bash
muxbay              # varsayılan 127.0.0.1:8022
muxbay start        # açık başlatma
PORT=9000 muxbay    # özel port
HOST=all muxbay     # tüm arayüzlere bağla (0.0.0.0)
```

Tüm ortam değişkenleri için [Portlar & ortam değişkenleri](/muxbay/tr/docs/ports-env-vars/) sayfasına bakın.

## Alt komutlar

Alt komutlar `~/.purplemux/port` ve `~/.purplemux/cli-token` dosyalarını otomatik okur:

| Komut | Amaç |
|---|---|
| `muxbay workspaces` | Çalışma alanlarını listele |
| `muxbay tab list [-w WS]` | Sekmeleri listele (isteğe bağlı olarak çalışma alanına göre süz) |
| `muxbay tab create -w WS [-n NAME] [-t TYPE]` | Yeni bir sekme oluştur |
| `muxbay tab send -w WS TAB_ID CONTENT...` | Bir sekmeye girdi gönder |
| `muxbay tab status -w WS TAB_ID` | Bir sekmenin durumunu incele |
| `muxbay tab result -w WS TAB_ID` | Sekme panelinin geçerli içeriğini yakala |
| `muxbay tab close -w WS TAB_ID` | Bir sekmeyi kapat |
| `muxbay tab browser ...` | Bir `web-browser` sekmesini yönet (yalnızca macOS Electron) |
| `muxbay api-guide` | Tam `/api/cli/*` HTTP API referansını yazdır |
| `muxbay help` | Kullanımı göster |

### `tab create` panel türleri (`-t` / `--type`)

| Değer | Panel |
|---|---|
| `terminal` | Sade shell (`-t` atlandığında varsayılan) |
| `claude-code` | Claude Code oturumu |
| `codex-cli` | OpenAI Codex CLI oturumu |
| `agy-cli` | Gemini (`agy`) CLI oturumu |
| `agent-sessions` | Birleşik son oturumlar seçicisi |
| `web-browser` | Gömülü tarayıcı (yalnızca macOS Electron) |
| `diff` | Git diff & senkronizasyon paneli |

### `tab browser` alt komutları

macOS Electron uygulaması içinde bir sekmenin türü `web-browser` olduğunda kullanılabilir:

| Alt komut | Ne döndürür |
|---|---|
| `muxbay tab browser url -w WS TAB_ID` | Geçerli URL + sayfa başlığı |
| `muxbay tab browser screenshot -w WS TAB_ID [-o FILE] [--full]` | PNG ekran görüntüsü (`--full` tüm sayfayı yakalar) |
| `muxbay tab browser console -w WS TAB_ID [--since MS] [--level LEVEL]` | Son konsol girdileri |
| `muxbay tab browser network -w WS TAB_ID [--since MS] [--method M] [--url SUBSTR] [--status CODE] [--request ID]` | Son ağ istekleri / gövdeleri |
| `muxbay tab browser eval -w WS TAB_ID EXPR` | Sayfada bir JS ifadesini değerlendir |

## Örnekler

```bash
muxbay workspaces
muxbay tab create -w ws-MMKl07 -t claude-code -n "refactor auth"
muxbay tab create -w ws-MMKl07 -t codex-cli -n "fix tests"
muxbay tab create -w ws-MMKl07 -t agy-cli -n "gemini review"
muxbay tab send -w ws-MMKl07 tb-abc "Run the unit test suite"
```

## Kimlik doğrulama (`x-pmux-token`)

Her CLI isteği `timingSafeEqual` ile doğrulanan `x-pmux-token: $(cat ~/.purplemux/cli-token)` başlığını gönderir. `~` erişimi olmayan bir betikten çağırıyorsanız `PMUX_PORT` ve `PMUX_TOKEN` ile geçersiz kılın.

{% call callout('warning') %}
CLI tokenı çalışan sunucunuz üzerinde tam denetim verir. Asla commit etmeyin veya paylaşmayın. Döndürmek için `~/.purplemux/cli-token` dosyasını silip yeniden başlatın.
{% endcall %}

## Sıradaki adımlar

- **[Portlar & ortam değişkenleri](/muxbay/tr/docs/ports-env-vars/)** — `PMUX_PORT`, `PMUX_TOKEN`, `LOG_LEVEL` ve `HOST`.
- **[tmux ve sahipsiz oturumlar](/muxbay/tr/docs/orphan-tmux-sessions/)** — `tmux -L purple`'ı doğrudan inceleyin.
- **[Mimari](/muxbay/tr/docs/architecture/)** — CLI çağrılarının `tmux` ve `node-pty`'ye nasıl ulaştığı.
