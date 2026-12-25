# Beautiful Roam

A calmer [Pi Roam](https://pi.dev). Your sessions become a list of conversations, panes lie flat on a quiet frame, and
colour appears only where something waits for you.

![A session in Beautiful Roam: the list of conversations on the left, the agent's answer on the right](https://raw.githubusercontent.com/mertdeveci5/beautifulroam/pictures/conversation.webp)

## Install

```sh
pi-roam plugin install git:github.com/mertdeveci5/beautifulroam
```

Or open **Plugins** in Pi Roam, press **Add plugin** and paste `git:github.com/mertdeveci5/beautifulroam`. It needs Pi
Roam 1.10 or newer.

To go back, turn it off. Pi Roam looks as it did before, and nothing of yours changed:

```sh
pi-roam plugin off mertdeveci.beautifulroam
```

## What changes

| Before | With Beautiful Roam |
| --- | --- |
| ![Pi Roam's own list and conversation](https://raw.githubusercontent.com/mertdeveci5/beautifulroam/pictures/conversation-before.webp) | ![The same session in Beautiful Roam](https://raw.githubusercontent.com/mertdeveci5/beautifulroam/pictures/conversation.webp) |

**The list reads like messages.** Every session has a face with a colour and a shape of its own, so you find it by
sight. Under the name stands what was said last. While an agent works, a small blue light runs at its face and the line
follows along.

**Questions wait in plain sight.** When an answer ends in a question, the list shows that question in ink until you
answer it. The start screen gathers the latest three under **Waiting for you**, so you can begin where you are needed.

![The start screen, with the questions that wait under the composer](https://raw.githubusercontent.com/mertdeveci5/beautifulroam/pictures/start.webp)

**Blue means something.** It marks what you can press, what is working and what is new. Everything else is ink on white,
and the faces have every colour but blue.

**Panes are cards.** Open a file, the agent's steps or a terminal beside the chat and each gets its own card. Drag the
gap between them.

**Your words stand on the page.** No bubble around them, and the lines about the agent's work are as quiet as a note.
Copy, reply and the numbers under the composer show when you point at them, and always on a touch screen.

**At home in the Mac app.** The window has no bar of its own: its buttons stand above the list, and the pane reaches the
top beside them.

**It weighs little.** About 20 kB on the page and no fonts or pictures to download. In the nine seconds in which a session
starts and its agent works, the browser is busy for 0.9 s with the plugin and 0.7 s without it.

It works in light and dark, on a phone, with reduced motion and reduced transparency, and in English and German.

| Dark | Phone |
| --- | --- |
| ![An agent's steps beside the chat, in dark](https://raw.githubusercontent.com/mertdeveci5/beautifulroam/pictures/dark.webp) | <img src="https://raw.githubusercontent.com/mertdeveci5/beautifulroam/pictures/phone.webp" alt="The list on a phone" width="260"> |

## What it stores

The last words of each session, one line of at most 200 characters, in your own Pi. The session's own worker writes it.
Only someone who may read the session can read it, and it is deleted with the session. Nothing leaves your Pi.

## How it is built

Most of it is a stylesheet over Pi Roam's design tokens, so what Pi Roam adds next gets the same look. Two of its
components are replaced, each through its own token.

| Folder | What it holds |
| --- | --- |
| `look/` | the tokens, and one stylesheet per part of the screen |
| `rail/` | the list: its head, a session's line, the person at its foot |
| `words/` | the last words: the worker that reports them, the server that keeps them, the line a list shows |
| `waiting/` | the questions on the start screen |
| `faces/` | a session's face |

## Develop

Use Node 26.15.1 or newer.

```sh
npm install --ignore-scripts
npm run check  # types, format, and the plugin as Pi Roam would load it
npm test       # the last words, on a real server with a session's real worker
```

The tests of the page run in a browser. They are skipped unless you name one:

```sh
PI_ROAM_BROWSER_TESTS=1 CHROMIUM_BIN=<path to Chromium> npm test
```

To try your copy, install its folder with `pi-roam plugin install <folder>`, then run `pi-roam apply` after each change.

MIT. Not made by Earendil, who make Pi Roam.
