---
name: ai-showcase
description: A small, themed "AI assistants" section for every redesigned business website, with a scripted chat demo and a sample voice-agent call answered from the site's own facts, showing the owner that Worksmith builds AI chatbots and voice agents. Markup for the host runtime, no data collection.
disable-model-invocation: true
---

# AI showcase

Every redesigned website carries one compact section that shows what AI assistants for this business would feel like: a **chat assistant** and a **voice agent** that answers the phone. Its job is to make the owner think "we could have that". Both demos are **scripted**. The visitor picks a suggested question or plays a sample call, and the assistant answers from facts already on the site. Nothing is sent anywhere, typing is disabled, and the sample call is spoken by the browser's own speech synthesis, so the engine's demo-form and no-binary-asset rules hold.

The design takes the parts that read best in current assistants:
- **Chat:** a two-tone conversation (HubSpot's HubBot), a welcome line followed by suggested-question chips (Intercom Fin), a pill composer (ChatGPT, Perplexity) and a short spring entrance for each message (Linear's chat rows).
- **Voice:** a live-call card with a slim waveform and a transcript that highlights line by line as it plays (voice-agent consoles such as ElevenLabs and Vapi).
- **Section:** a rounded panel on the raised surface, inset about 12px inside the page (Amperos' inset band), with a sticky pitch on the left and the two demo cards overlapping as a collage on the right.

It is small, clean and styled entirely by its runtime with the site's own tokens.

## Rules

1. **Exactly one section per site**, on the home page. Place it after the main offer (services, menu, rooms) and before contact. Do not add a hero link or navigation item for it. It sits inline in the page, never as a floating launcher, so it shows in screenshots and never covers content.
2. **Lay it out as an inset collage.** The section is a rounded panel about 12px inside the page edges. On wide screens the intro (eyebrow, heading, proof points, credit) is a sticky left column. The right column is a collage: the chat card is the larger card, and the voice card overlaps its lower right, offset by about 48px (`--ai-offset`). Decorative inline-SVG layers, a soft ring and a faint sound-wave arc, sit behind the cards and are hidden from assistive technology. The voice card sits in a `.ai-voice-tilt` wrapper with two more small shapes at its corners, because it carries the depth tilt. On narrow screens it is one column with the chat first and no overlap.
3. **Pitch from the customer's side, in the business's name.** The heading names the business and says what its customers get, along the lines of "Questions answered at 11pm, in Casa Salina's own words". The hour describes the assistant, so never imply the business itself is open then. Three short proof points with small icons follow: "Answers from this website", "Chat and phone" and "Any hour". Do not add a paragraph of sales copy.
4. **Everything the assistants say restates facts already on the site.** Chat gets three or four suggested questions that real visitors ask this business: hours, location, booking or ordering, a signature service or price. The sample call is a short exchange of four to six lines: the caller asks one or two of those questions and the voice agent answers. Each answer is one or two short sentences that reuse the site's exact wording for times, prices, addresses and contact details. Chat answers may link to the in-page section that holds the full detail. Never invent a fact, offer, availability or capability the site does not state. If the site has fewer facts, write fewer questions and lines.
5. **It is labelled as a concept.** The eyebrow says "AI assistants · concept", each demo's status says "Demo preview" or "Sample call", and one quiet credit line says that Worksmith builds chat and voice assistants trained on the business's own content.
6. **The voice card says "Not real voice outputs".** This exact text is a small caption directly under the voice card's title bar, visible at all times, not only while the call plays. The sample is spoken by the browser's speech synthesis, and the caption stops owners judging real voice agents by it. Keep it through every repair.
7. **Nothing collects data.** The chat input and send button are disabled with visible placeholder text. There is no `<form>`. The voice card plays a scripted sample and never asks for the microphone.
8. **It fits the theme.** The runtime maps the `--ai-*` colours to the visual-system tokens (the panel takes `--raised`, the demo cards `--bg`, both with `--ink`), takes the site's fonts and radii (`--radius-media` for the inset, `--radius-card` for the cards), and follows the light and dark theme. Declare no `--ai-*` token and keep `--ai-offset` at 48px. Two tones only inside the cards: the assistant on a soft tint of the surface, the visitor or caller on the brand accent.
9. **Motion follows the other skills.**
   - **Chat:** new messages enter with a 415ms `--spring-ui` blur-rise, and a typing indicator shows for 700ms before each answer.
   - **Voice:** the waveform moves only while the sample plays, and the current transcript line brightens.
   - **Keyboard and reduced motion:** keyboard activation answers chat questions immediately. Reduced motion removes every entrance, the typing dots and the waveform movement; the sample call still speaks, and lines still highlight.
   - **Depth tilt:** the voice card always carries a depth tilt. `.ai-voice-tilt` has `data-hover="tilt"` and three layers: the card (`--depth: 3`, so its transcript and button barely move), a ring (`--depth: -14`) and a sound-wave arc (`--depth: 7`). The motion runtime drives it: it runs only for fine pointers, settles once on touch, and is off under reduced motion.
   - **Spotlight:** `.ai-showcase__inset` carries `data-hover="spotlight"`, so a soft light in the inset's own text colour follows the pointer across the panel. Fine pointers only, off under reduced motion.
   - **Inventory:** list both demos in the motion inventory, plus `.ai-voice-tilt` (tilt) and `.ai-showcase__inset` (spotlight) as their own rows.
10. **Content is visible without playing anything.** The full call transcript is on the page from the start, dimmed until played. With JavaScript off, the chat shows its welcome line and the transcript reads as a normal list.
11. **Record it.** Note the section in `design-brief.md` as an introduced concept section, and in `content-inventory.json` as introduced content rather than source content.

## Build

Copy this markup whole, then replace the business name, avatar initials, welcome line, chat questions and answers, and call lines. Keep the structure, classes, roles, proof points, caption and decorative layers as they are. `data-speaker` is `caller` or `agent`.

```html
<section class="ai-showcase" id="assistants" aria-labelledby="ai-showcase-title">
  <div class="ai-showcase__inset" data-hover="spotlight">
    <div class="ai-showcase__intro">
      <p class="ai-showcase__eyebrow">AI assistants · concept</p>
      <h2 id="ai-showcase-title">Questions answered at 11pm, in Casa Salina's own words</h2>
      <ul class="ai-showcase__points">
        <li><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 1.75h5.5L12.5 4.75v9.5h-8.5zM6.5 7.5h4M6.5 10.5h4" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linejoin="round"/></svg>Answers from this website</li>
        <li><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 3.5h8.5v6H6L3.5 12V9.5H2zM12.5 6.5H14v6h-1.5V14l-2.5-1.5H7" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linejoin="round"/></svg>Chat and phone</li>
        <li><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.25" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M8 4.5V8l2.5 1.5" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>Any hour</li>
      </ul>
      <p class="ai-showcase__credit">Concept by Worksmith. We build chat and voice assistants trained on your own content.</p>
    </div>
    <div class="ai-showcase__collage">
      <svg class="ai-showcase__decor" viewBox="0 0 400 400" aria-hidden="true" focusable="false">
        <circle cx="290" cy="130" r="110" fill="none" stroke="currentColor" stroke-width="36" opacity=".07"/>
        <path d="M70 330a60 60 0 0 1 0-84M44 352a96 96 0 0 1 0-128M18 374a132 132 0 0 1 0-172" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".14"/>
      </svg>

      <div class="ai-card ai-chat" data-chat>
        <div class="ai-card__bar">
          <span class="ai-card__avatar" aria-hidden="true">CS</span>
          <div><p class="ai-card__name">Chat assistant</p><p class="ai-card__status">Demo preview</p></div>
        </div>
        <div class="ai-chat__log" role="log" aria-live="polite" aria-label="Conversation">
          <div class="ai-msg ai-msg--bot"><p>Hello! Ask me about rooms, dining or getting to the island.</p></div>
        </div>
        <div class="ai-chat__chips" role="group" aria-label="Suggested questions">
          <button type="button" class="ai-chip" data-answer="ai-a1">What time is check-in?</button>
          <button type="button" class="ai-chip" data-answer="ai-a2">How much is a Terrace Room?</button>
          <button type="button" class="ai-chip" data-answer="ai-a3">Do I need a car?</button>
          <button type="button" class="ai-chip ai-chat__reset" hidden>Start over</button>
        </div>
        <template id="ai-a1"><p>Check-in is from 15:00. We can arrange ferry transfers on request.</p></template>
        <template id="ai-a2"><p>Terrace Rooms are from €320/night: 30 m² with a private terrace and sea view. <a href="#rooms">See all rooms</a>.</p></template>
        <template id="ai-a3"><p>No cars are needed on the island.</p></template>
        <div class="ai-chat__composer">
          <label class="ai-sr" for="ai-chat-input">Message</label>
          <input id="ai-chat-input" type="text" placeholder="Typing is off in this preview" disabled>
          <button type="button" class="ai-chat__send" disabled aria-label="Send, unavailable in this preview">
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" stroke="currentColor" stroke-width="1.75" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
        </div>
      </div>

      <div class="ai-voice-tilt" data-hover="tilt">
        <div class="tilt__stage">
          <div class="ai-card ai-voice tilt__layer" data-voice style="--depth: 3">
            <div class="ai-card__bar">
              <span class="ai-card__avatar" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 16 16"><path d="M5.5 2.5 4 2 2.5 3.5c0 5.5 4.5 10 10 10L14 12l-.5-1.5-2.5-1-1.5 1.5a6 6 0 0 1-3-3L8 6.5l-1-2.5Z" fill="currentColor"/></svg>
              </span>
              <div><p class="ai-card__name">Phone assistant</p><p class="ai-card__status ai-voice__state">Sample call</p></div>
            </div>
            <p class="ai-voice__note">Not real voice outputs</p>
            <div class="ai-voice__wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
            <ol class="ai-voice__script" aria-label="Sample call transcript">
              <li data-speaker="agent"><span>Assistant</span> Good afternoon, Casa Salina. How can I help?</li>
              <li data-speaker="caller"><span>Caller</span> Hi, what time can we check in?</li>
              <li data-speaker="agent"><span>Assistant</span> Check-in is from 15:00, and we can arrange ferry transfers on request.</li>
              <li data-speaker="caller"><span>Caller</span> Do we need a car on the island?</li>
              <li data-speaker="agent"><span>Assistant</span> No cars are needed on the island.</li>
            </ol>
            <button type="button" class="ai-voice__play" aria-pressed="false">
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path class="ai-voice__icon" d="M3 2l9 5-9 5z" fill="currentColor"/></svg>
              <span class="ai-voice__label">Play sample call</span>
            </button>
          </div>
          <svg class="ai-voice-tilt__shape ai-voice-tilt__ring tilt__layer" style="--depth: -14" width="72" height="72" viewBox="0 0 72 72" aria-hidden="true" focusable="false">
            <circle cx="36" cy="36" r="28" fill="none" stroke="currentColor" stroke-width="10" opacity=".14"/>
          </svg>
          <svg class="ai-voice-tilt__shape ai-voice-tilt__arc tilt__layer" style="--depth: 7" width="48" height="48" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
            <path d="M16 0A32 32 0 0 0 48 32M30 0A18 18 0 0 0 48 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".22"/>
          </svg>
        </div>
      </div>
    </div>
  </div>
</section>
```

The section's CSS and script are host files that every site already links (`/assets/runtime/ai-showcase.css` in `<head>`, `/assets/runtime/ai-showcase.js` deferred at the end of `<body>`, as the visual system's COMPONENTS.md shows), so write none and restyle nothing. Their source is readable at `/workspace/inputs/skills/ai-showcase/runtime/` when a check names a class.

## Check

Confirm every rule above, then:

- At 320–430px both cards, including the send button, fit inside the inset's padding with nothing clipped.
- The home page links both runtime files, and the site has no CSS rule or script of its own.
- Chips and the play button work with mouse, touch, Enter and Space. Focus moves to the next chip, "Start over" restores the chat, and the play button toggles to "Stop sample call" and back.
