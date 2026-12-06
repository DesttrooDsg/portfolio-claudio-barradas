(() => {
  const form = document.getElementById('quoteForm');
  if (!form) return;
  const steps = [...form.querySelectorAll('.quote-step')];
  const bars = [...form.querySelectorAll('.quote-progress span')];
  const label = document.getElementById('quoteStepLabel');
  const back = document.getElementById('quoteBack');
  const next = document.getElementById('quoteNext');
  const feedback = document.getElementById('quoteFeedback');
  const summary = document.getElementById('quoteSummary');
  let step = 0;

  function field(name) { return form.elements.namedItem(name); }
  function selected(name) { return form.querySelector(`input[name="${name}"]:checked`)?.value || ''; }
  function canContinue() {
    if (step === 0) return Boolean(selected('projectType'));
    if (step === 1) return Boolean(selected('budget'));
    if (step === 2) return Boolean(field('clientName').value.trim()) && field('clientEmail').checkValidity() && Boolean(field('clientEmail').value.trim());
    return true;
  }
  function render() {
    steps.forEach((item, index) => { item.hidden = index !== step; });
    bars.forEach((bar, index) => bar.classList.toggle('is-complete', index <= step));
    label.textContent = `ETAPA 0${step + 1} / 04`;
    back.hidden = step === 0;
    next.disabled = !canContinue();
    next.innerHTML = step === 3 ? 'Abrir e-mail <span aria-hidden="true">↗</span>' : 'Próximo <span aria-hidden="true">→</span>';
    if (step === 3) {
      summary.textContent = `${selected('projectType')} · ${selected('budget')} · ${field('clientName').value.trim()}`;
    }
    feedback.textContent = '';
  }
  form.addEventListener('input', () => { next.disabled = !canContinue(); });
  form.addEventListener('change', () => { next.disabled = !canContinue(); });
  back.addEventListener('click', () => { step--; render(); steps[step].querySelector('legend')?.focus(); });
  next.addEventListener('click', () => {
    if (!canContinue()) return;
    if (step < 3) { step++; render(); return; }
    const name = field('clientName').value.trim();
    const email = field('clientEmail').value.trim();
    const description = field('projectDescription').value.trim() || 'Não informado';
    const subject = `Orçamento pelo portfólio — ${selected('projectType')}`;
    const body = `Olá, Claudio!\n\nGostaria de conversar sobre um projeto.\n\nTipo: ${selected('projectType')}\nOrçamento previsto: ${selected('budget')}\nNome: ${name}\nE-mail: ${email}\nDescrição: ${description}\n\nEnviado a partir do formulário do portfólio.`;
    feedback.textContent = 'Revise e envie a mensagem no seu aplicativo de e-mail.';
    window.location.href = `mailto:claudiobarradas1309@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
  render();
})();
