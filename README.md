<div align="center">

# ✦ Pocket Diva ✦

### You have 1 new text 💌

**A Y2K flip phone that lives on a web page. Byte has your number and opinions about everything.**

![HTML](https://img.shields.io/badge/HTML-no_build_step-F4C8EA?style=for-the-badge&labelColor=202842)
![JS](https://img.shields.io/badge/vanilla_JS-zero_dependencies-C6B6F3?style=for-the-badge&labelColor=202842)
![Pages](https://img.shields.io/badge/GitHub_Pages-ready-A8E8DC?style=for-the-badge&labelColor=202842)
![Signal](https://img.shields.io/badge/signal-4_bars-AED8F5?style=for-the-badge&labelColor=202842)

*A little web toy from [CyberStudios™](https://github.com/CyberStudiosTM).*

[Flip it open](https://cyberthreed.github.io/pocket-diva/) · [What's on it](#-whats-on-the-phone) · [Controls](#-controls) · [Make it yours](#01--make-it-yours) · [My portfolio](https://cyberthreed.github.io/portfolio/)

![Pocket Diva](share.png)

---

**Flip it. Text back. Don't let Byte win at snake.**

</div>

---

## ◇ Meet Pocket Diva

Haiii ♡ It's 2003 and your phone is pink, glittery and has a lip gloss charm dangling off it.

Flip it open and **Byte**, Cy's cat, starts texting you. Byte has thoughts about your portfolio, your ringtone, your wallpaper and whether you're the main character. You pick what to text back. Byte always gets the last word.

No accounts. No real texts. No tracking.
**Just you, a flip phone, and a cat with attitude.**

---

## ✧ What's on the phone

| | App | Description |
|---|---|---|
| 💌 | **Texts** | Byte texts you every little while. pick a reply, get sassed. (cy is busy and your ex is blocked) |
| 🎶 | **Tunes** | a Nokia-style ringtone composer. punch in notes on the keypad, play them back, set your own ringtone |
| 🎀 | **Wallpaper** | 7 backgrounds and 15 stickers. drag them around or nudge them with the arrows |
| 💄 | **Gloss Snake** | snake, but you're a string of pearls collecting lip glosses. it speeds up as you go |
| ⚙️ | **Settings** | sound, vibrate, test your ringtone, or reset the whole phone |
| 🔇 | **Sound starts off** | nothing beeps until you turn sound on up top |

---

## ✧ Controls

| Key | Does |
|---|---|
| `space` | flip the phone open |
| `← ↑ ↓ →` | move around |
| `enter` | select |
| `esc` | back (backing out of the home screen shuts the phone) |
| `1`–`9` `*` `#` `0` | the keypad. on the home screen, `1`–`6` opens an app |

Everything works with a mouse or tap too: press the real buttons on the phone.

### Composing a ringtone

| Key | Note |
|---|---|
| `1`–`7` | C D E F G A B |
| `0` | a rest |
| `8` / `9` | make the last note shorter / longer |
| `*` | move the last note up an octave |
| `#` | make the last note sharp |
| `ok` | play it |
| left soft key | save it |

---

## 01 / Make it yours

Everything lives in [`phone.js`](phone.js):

- **Byte's texts** are the `SCRIPT` list. Each beat has the lines Byte sends, then two `[your reply, byte's comeback]` pairs.
- **Preset ringtones** are in `PRESETS`, written like `8e6 8e6 8- 4g6` (length, note, octave).
- **Stickers** are the `STICKERS` list.

---

## 02 / Run it on your computer

It's plain HTML, CSS and JS, so there's nothing to install:

```
python -m http.server 5197
```

Then visit `http://localhost:5197`.

---

## ☁️ Good to know

> **IMPORTANT**
> Your texts, tunes, wallpaper and snake score live in your browser's local storage. Clearing your browser data resets the phone.

- Byte only texts while the page is open and showing.
- Reduced motion turns off the flip, buzz and sway animations.

---

<div align="center">

### ✦ Built within CyberStudios™

*dream in pixels. create without limits.*

**You have 1 new text.**

[My portfolio](https://cyberthreed.github.io/portfolio/) · [CyberStudios wiki](https://cyberthreed.github.io/CyberStudios/) · [GitHub](https://github.com/cyberthreed)

Code: MIT Licensed · Art: © cyber · © CyberStudios™

*Byte is typing...* 🐈‍⬛

</div>
