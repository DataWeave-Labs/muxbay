---
title: CLI referansı
description: agentmux, purplemux ve pmux ikili dosyalarının her alt komutu, panel türü ve bayrağı.
eyebrow: Referans
permalink: /tr/docs/cli-reference/index.html
---
{% from "docs/callouts.njk" import callout %}

**`agentmux`** üç eşdeğer ikili dosya adıyla birlikte gelir — `agentmux`, `purplemux` ve `pmux` (tümü `bin/purplemux.js` üzerinden yönlendirilir) — hem sunucuyu başlatmak hem de yerel HTTP API üzerinden sekmeleri/tarayıcıları betiklemek için kullanılır.

## İki rol, tek ikili dosya

| Biçim | Ne yapar |
|---|---|
| `agentmux` / `agentmux start` | Sunucuyu `:8022` üzerinde başlat |
| `agentmux <subcommand>` | Çalışan bir sunucunun CLI HTTP API'siyle konuş |
| `purplemux ...` / `pmux ...` | `agentmux ...` için geriye dönük uyumlu takma adlar |

## Sunucuyu başlatma

```bash
agentmux              # varsayılan 127.0.0.1:8022
agentmux start        # açık başlatma
PORT=9000 agentmux    # özel port
HOST=all agentmux     # tüm arayüzlere bağla (0.0.0.0)
```

Tüm ortam değişkenleri için [Portlar & ortam değişkenleri](/agentmux/tr/docs/ports-env-vars/) sayfasına bakın.

## Alt komutlar

Alt komutlar `~/.purplemux/port` ve `~/.purplemux/cli-token` dosyalarını otomatik okur:

| Komut | Amaç |
|---|---|
| `agentmux workspaces` | Çalışma alanlarını listele |
| `agentmux tab list [-w WS]` | Sekmeleri listele (isteğe bağlı olarak çalışma alanına göre süz) |
| `agentmux tab create -w WS [-n NAME] [-t TYPE]` | Yeni bir sekme oluştur |
| `agentmux tab send -w WS TAB_ID CONTENT...` | Bir sekmeye girdi gönder |
| `agentmux tab status -w WS TAB_ID` | Bir sekmenin durumunu incele |
| `agentmux tab result -w WS TAB_ID` | Sekme panelinin geçerli içeriğini yakala |
| `agentmux tab close -w WS TAB_ID` | Bir sekmeyi kapat |
| `agentmux tab browser ...` | Bir `web-browser` sekmesini yönet (yalnızca macOS Electron) |
| `agentmux api-guide` | Tam `/api/cli/*` HTTP API referansını yazdır |
| `agentmux help` | Kullanımı göster |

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
| `agentmux tab browser url -w WS TAB_ID` | Geçerli URL + sayfa başlığı |
| `agentmux tab browser screenshot -w WS TAB_ID [-o FILE] [--full]` | PNG ekran görüntüsü (`--full` tüm sayfayı yakalar) |
| `agentmux tab browser console -w WS TAB_ID [--since MS] [--level LEVEL]` | Son konsol girdileri |
| `agentmux tab browser network -w WS TAB_ID [--since MS] [--method M] [--url SUBSTR] [--status CODE] [--request ID]` | Son ağ istekleri / gövdeleri |
| `agentmux tab browser eval -w WS TAB_ID EXPR` | Sayfada bir JS ifadesini değerlendir |

## Örnekler

```bash
agentmux workspaces
agentmux tab create -w ws-MMKl07 -t claude-code -n "refactor auth"
agentmux tab create -w ws-MMKl07 -t codex-cli -n "fix tests"
agentmux tab create -w ws-MMKl07 -t agy-cli -n "gemini review"
agentmux tab send -w ws-MMKl07 tb-abc "Run the unit test suite"
```

## Kimlik doğrulama (`x-pmux-token`)

Her CLI isteği `timingSafeEqual` ile doğrulanan `x-pmux-token: $(cat ~/.purplemux/cli-token)` başlığını gönderir. `~` erişimi olmayan bir betikten çağırıyorsanız `PMUX_PORT` ve `PMUX_TOKEN` ile geçersiz kılın.

{% call callout('warning') %}
CLI tokenı çalışan sunucunuz üzerinde tam denetim verir. Asla commit etmeyin veya paylaşmayın. Döndürmek için `~/.purplemux/cli-token` dosyasını silip yeniden başlatın.
{% endcall %}

## Sıradaki adımlar

- **[Portlar & ortam değişkenleri](/agentmux/tr/docs/ports-env-vars/)** — `PMUX_PORT`, `PMUX_TOKEN`, `LOG_LEVEL` ve `HOST`.
- **[tmux ve sahipsiz oturumlar](/agentmux/tr/docs/orphan-tmux-sessions/)** — `tmux -L purple`'ı doğrudan inceleyin.
- **[Mimari](/agentmux/tr/docs/architecture/)** — CLI çağrılarının `tmux` ve `node-pty`'ye nasıl ulaştığı.
