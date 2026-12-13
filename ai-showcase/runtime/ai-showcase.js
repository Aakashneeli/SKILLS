// AI showcase runtime, served at /assets/runtime/ai-showcase.js. Load it with
// <script src="/assets/runtime/ai-showcase.js" defer>.
document.querySelectorAll('[data-chat]').forEach((chat) => {
  const log = chat.querySelector('.ai-chat__log');
  const chips = [...chat.querySelectorAll('.ai-chip:not(.ai-chat__reset)')];
  const reset = chat.querySelector('.ai-chat__reset');
  const welcome = log.innerHTML;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let timer = 0;
  const add = (who, content) => {
    const message = document.createElement('div');
    message.className = `ai-msg ai-msg--${who} is-new`;
    message.append(content);
    log.append(message);
    log.scrollTo({ top: log.scrollHeight, behavior: reduce.matches ? 'auto' : 'smooth' });
    return message;
  };
  chat.addEventListener('click', (event) => {
    if (event.target.closest('.ai-chat__reset')) {
      clearTimeout(timer);
      delete chat.dataset.busy;
      log.innerHTML = welcome;
      chips.forEach((chip) => { chip.hidden = false; });
      reset.hidden = true;
      chips[0].focus();
      return;
    }
    const chip = event.target.closest('.ai-chip');
    if (!chip || chat.dataset.busy) return;
    const question = document.createElement('p');
    question.textContent = chip.textContent;
    add('user', question);
    const answer = document.getElementById(chip.dataset.answer).content.cloneNode(true);
    const hadFocus = document.activeElement === chip;
    chip.hidden = true;
    const next = chips.find((c) => !c.hidden);
    if (!next) reset.hidden = false;
    if (hadFocus) (next || reset).focus();
    if (reduce.matches || event.detail === 0) { add('bot', answer); return; }   // keyboard and reduced motion: answer at once
    chat.dataset.busy = 'true';
    const typing = add('bot', document.createRange().createContextualFragment('<span></span><span></span><span></span>'));
    typing.classList.add('ai-msg--typing');
    typing.setAttribute('aria-hidden', 'true');
    timer = setTimeout(() => { typing.remove(); add('bot', answer); delete chat.dataset.busy; }, 700);
  });
});

document.querySelectorAll('[data-voice]').forEach((card) => {
  const button = card.querySelector('.ai-voice__play');
  const label = card.querySelector('.ai-voice__label');
  const icon = card.querySelector('.ai-voice__icon');
  const state = card.querySelector('.ai-voice__state');
  const lines = [...card.querySelectorAll('.ai-voice__script li')];
  const speech = 'speechSynthesis' in window ? window.speechSynthesis : null;
  card.querySelectorAll('.ai-voice__wave i').forEach((bar, n) => {
    bar.style.setProperty('--n', n);
    bar.style.setProperty('--h', (0.35 + ((n * 37) % 60) / 100).toFixed(2));   // fixed, varied bar heights
  });
  let run = 0, timer = 0;
  const stop = (done) => {
    run++;
    clearTimeout(timer);
    speech?.cancel();
    lines.forEach((line) => line.classList.remove('is-current'));
    card.classList.remove('is-playing');
    card.classList.toggle('is-done', done);
    button.setAttribute('aria-pressed', 'false');
    label.textContent = done ? 'Play again' : 'Play sample call';
    icon.setAttribute('d', 'M3 2l9 5-9 5z');
    state.textContent = done ? 'Call ended' : 'Sample call';
  };
  const say = (index, id) => {
    if (id !== run) return;
    if (index >= lines.length) { stop(true); return; }
    lines.forEach((line, i) => line.classList.toggle('is-current', i === index));
    const text = lines[index].lastChild.textContent.trim();
    let advanced = false;
    const next = () => { if (!advanced) { advanced = true; clearTimeout(timer); timer = setTimeout(() => say(index + 1, id), 350); } };
    timer = setTimeout(next, 900 + text.split(/\s+/).length * 380);   // fallback when speech is unavailable or silent
    if (speech) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1;
      utterance.pitch = lines[index].dataset.speaker === 'caller' ? 1.15 : 0.95;
      utterance.onend = next;
      speech.speak(utterance);
    }
  };
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') === 'true') { stop(false); return; }
    stop(false);
    card.classList.remove('is-done');
    card.classList.add('is-playing');
    button.setAttribute('aria-pressed', 'true');
    label.textContent = 'Stop sample call';
    icon.setAttribute('d', 'M3 3h8v8H3z');
    state.textContent = 'On a call';
    say(0, run);
  });
});
