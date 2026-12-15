(() => {
  'use strict';
  const container = document.getElementById('artistas-catalogo');
  if (!container) return;
  const drafts = new Map();
  const keyFor = box => `festival-brasil:camila:${box.dataset.artistId}:${box.dataset.questionId}:v1`;
  const read = key => {
    try {
      const item = JSON.parse(localStorage.getItem(key) || 'null');
      return item && typeof item.resposta === 'string' ? item : null;
    } catch (_) { return null; }
  };
  const status = (box, message) => { box.querySelector('.camila-duvida-status').textContent = message; };
  const refresh = box => {
    const key = keyFor(box), saved = read(key), field = box.querySelector('textarea');
    field.value = drafts.has(key) ? drafts.get(key) : saved?.resposta || '';
    box.querySelector('[data-camila-acao="copiar"]').disabled = !field.value.trim();
    status(box, field.value !== (saved?.resposta || '') ? 'Alterações ainda não salvas.' : field.value ? 'Resposta salva neste navegador.' : 'Sem resposta registrada.');
  };
  const hydrate = () => container.querySelectorAll('.camila-duvida').forEach(refresh);
  container.addEventListener('input', event => {
    if (!event.target.matches('.camila-duvida textarea')) return;
    const box = event.target.closest('.camila-duvida');
    drafts.set(keyFor(box), event.target.value);
    box.querySelector('[data-camila-acao="copiar"]').disabled = !event.target.value.trim();
    status(box, 'Alterações ainda não salvas.');
  });
  container.addEventListener('click', async event => {
    const button = event.target.closest('[data-camila-acao]');
    if (!button) return;
    const box = button.closest('.camila-duvida'), field = box.querySelector('textarea');
    const text = field.value.trim(), key = keyFor(box);
    if (button.dataset.camilaAcao === 'salvar') {
      try {
        if (text) localStorage.setItem(key, JSON.stringify({ resposta: text, atualizadoEm: new Date().toISOString() }));
        else localStorage.removeItem(key);
        drafts.set(key, text);
        refresh(box);
      } catch (_) { status(box, 'Não foi possível salvar neste navegador. Copie a resposta para guardá-la.'); }
    } else if (text) {
      try { await navigator.clipboard.writeText(text); status(box, 'Resposta copiada.'); }
      catch (_) { field.focus(); field.select(); status(box, 'Selecione e copie a resposta acima.'); }
    }
  });
  new MutationObserver(hydrate).observe(container, { childList: true });
  hydrate();
})();
