# ST Anti-Censorship v3.0

SillyTavern third-party extension focused on better context handling for fictional creative work.

## Install

In SillyTavern, open Extensions → Install Extension and paste:

`https://github.com/4229948gsj/ST-Anti-Censorship`

After installation, refresh SillyTavern. Find **ST Anti-Censorship v3.0** in the extension settings area.

## Features

- Fiction / roleplay / game context recognition
- Context-sensitive handling of blood, violence, corpses, injuries, death, horror, and tragedy
- Reduce unnecessary generic disclaimers and out-of-character interruptions
- Preserve character voice, immersion, and narrative continuity
- Independent switches for each behavior

## Important limitation

This extension adds contextual guidance to the prompt. It does not modify model weights, provider-side moderation, API policies, or platform safety systems, and cannot guarantee that any particular request will be generated. If a boundary applies, the prompt asks the model to preserve the closest permissible creative alternative.

## Compatibility

Written against the documented SillyTavern UI extension structure. It has not yet been tested on the user's Termux installation running SillyTavern 1.19.1. Real-device verification is still required.
