/**
 * Equilíbrio Universitário — Script Principal (ES6+ Vanilla)
 * Gerencia: tema escuro, menu mobile, animação das barras de dados,
 * acordeão, termômetro da rotina, abas, timer Pomodoro e modal de referências.
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initMobileMenu();
  initStatsProgress();
  initAccordion();
  initTabs();
  initQuiz();
  initPomodoro();
  initReferencesModal();
});

/* ==========================================================================
   1. Alternância de Modo Escuro com persistência em localStorage
   ========================================================================== */
function initThemeToggle() {
  const htmlEl = document.documentElement;
  const toggleBtn = document.getElementById('theme-toggle');
  if (!toggleBtn) return;

  const STORAGE_KEY = 'equilibrio-theme';

  const applyTheme = (theme) => {
    const isDark = theme === 'dark';
    htmlEl.setAttribute('data-theme', theme);
    toggleBtn.setAttribute('aria-pressed', String(isDark));
    toggleBtn.setAttribute(
      'aria-label',
      isDark ? 'Alternar para modo claro' : 'Alternar para modo escuro'
    );
  };

  // Carrega tema salvo ou respeita preferência inicial do sistema
  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem(STORAGE_KEY);
  } catch {
    savedTheme = null;
  }

  if (savedTheme === 'dark' || savedTheme === 'light') {
    applyTheme(savedTheme);
  } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    applyTheme('dark');
  }

  toggleBtn.addEventListener('click', () => {
    const current = htmlEl.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignora erro caso armazenamento local esteja bloqueado
    }
  });
}

/* ==========================================================================
   2. Menu Hambúrguer Mobile
   ========================================================================== */
function initMobileMenu() {
  const menuBtn = document.getElementById('menu-toggle');
  const navEl = document.getElementById('menu-principal');
  if (!menuBtn || !navEl) return;

  const setMenuState = (open) => {
    navEl.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
  };

  menuBtn.addEventListener('click', () => {
    const isOpen = navEl.classList.contains('is-open');
    setMenuState(!isOpen);
  });

  // Fecha o menu ao clicar em um link âncora
  navEl.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenuState(false));
  });

  // Fecha o menu ao pressionar Esc
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navEl.classList.contains('is-open')) {
      setMenuState(false);
      menuBtn.focus();
    }
  });
}

/* ==========================================================================
   3. Animação das Barras de Progresso (#dados) com IntersectionObserver
   ========================================================================== */
function initStatsProgress() {
  const statsGrid = document.getElementById('stats-grid');
  if (!statsGrid) return;

  const fills = statsGrid.querySelectorAll('.progress-bar__fill');
  const animateBars = () => {
    fills.forEach((fill) => {
      const value = fill.getAttribute('data-progress');
      if (value) {
        fill.style.width = `${value}%`;
      }
    });
  };

  if (!('IntersectionObserver' in window)) {
    animateBars();
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateBars();
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.25 }
  );

  observer.observe(statsGrid);
}

/* ==========================================================================
   4. Acordeão — Sinais e Impactos na Saúde Mental
   ========================================================================== */
function initAccordion() {
  const accordion = document.getElementById('accordion-saude');
  if (!accordion) return;

  const triggers = accordion.querySelectorAll('.accordion__trigger');

  triggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const panelId = trigger.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;
      if (!panel) return;

      const isExpanded = trigger.getAttribute('aria-expanded') === 'true';

      // Fecha os demais painéis para manter a leitura leve e focada
      triggers.forEach((otherTrigger) => {
        if (otherTrigger !== trigger) {
          otherTrigger.setAttribute('aria-expanded', 'false');
          const otherPanelId = otherTrigger.getAttribute('aria-controls');
          const otherPanel = otherPanelId ? document.getElementById(otherPanelId) : null;
          if (otherPanel) otherPanel.hidden = true;
        }
      });

      trigger.setAttribute('aria-expanded', String(!isExpanded));
      panel.hidden = isExpanded;
    });
  });
}

/* ==========================================================================
   5. Abas de Organização, Tempo e Autocuidado
   ========================================================================== */
function activateTabById(tabBtnId) {
  const tabBtn = document.getElementById(tabBtnId);
  if (!tabBtn) return;

  const tabList = tabBtn.closest('[role="tablist"]');
  if (!tabList) return;

  const allTabs = tabList.querySelectorAll('[role="tab"]');
  allTabs.forEach((btn) => {
    const isTarget = btn === tabBtn;
    btn.classList.toggle('is-active', isTarget);
    btn.setAttribute('aria-selected', String(isTarget));
    btn.setAttribute('tabindex', isTarget ? '0' : '-1');

    const panelId = btn.getAttribute('aria-controls');
    const panel = panelId ? document.getElementById(panelId) : null;
    if (panel) {
      panel.hidden = !isTarget;
      panel.classList.toggle('is-active', isTarget);
    }
  });
}

function initTabs() {
  const tabButtons = Array.from(document.querySelectorAll('.tabs__btn[role="tab"]'));
  if (!tabButtons.length) return;

  tabButtons.forEach((btn, index) => {
    btn.addEventListener('click', () => {
      activateTabById(btn.id);
    });

    // Navegação acessível por setas esquerda/direita
    btn.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      const direction = event.key === 'ArrowRight' ? 1 : -1;
      const nextIndex = (index + direction + tabButtons.length) % tabButtons.length;
      const nextBtn = tabButtons[nextIndex];
      activateTabById(nextBtn.id);
      nextBtn.focus();
    });
  });
}

/* ==========================================================================
   6. Termômetro da Rotina (Autoavaliação de 5 perguntas)
   ========================================================================== */
function initQuiz() {
  const form = document.getElementById('quiz-form');
  const errorBox = document.getElementById('quiz-error');
  const resultBox = document.getElementById('quiz-result');
  const badgeEl = document.getElementById('quiz-result-badge');
  const titleEl = document.getElementById('quiz-result-title');
  const textEl = document.getElementById('quiz-result-text');
  const ctaEl = document.getElementById('quiz-result-cta');
  const resetBtn = document.getElementById('quiz-reset');

  if (!form || !resultBox || !badgeEl || !titleEl || !textEl || !ctaEl || !resetBtn) return;

  const questionNames = ['q1', 'q2', 'q3', 'q4', 'q5'];
  let recommendedTabId = null;

  const levels = [
    {
      maxScore: 4,
      badge: 'Nível 1 • Rotina Equilibrada',
      badgeClass: 'quiz-result__badge--ok',
      title: 'Você tem conseguido preservar espaços de respiro',
      text: 'Seus relatos indicam que, apesar dos desafios naturais da faculdade e do trabalho, você ainda mantém algum equilíbrio entre entregas e descanso. Continue protegendo seu sono e explore nossas técnicas de gerenciamento de tempo para manter essa constância.',
      ctaText: 'Ver dicas de Gerenciamento de Tempo',
      ctaHref: '#dicas',
      tabId: 'tab-btn-tempo'
    },
    {
      maxScore: 9,
      badge: 'Nível 2 • Sinal de Alerta',
      badgeClass: 'quiz-result__badge--warn',
      title: 'A sobrecarga está começando a pesar na sua rotina',
      text: 'Você já percebe sinais frequentes de cansaço, aperto de prazos ou culpa ao descansar. Esse é um ótimo momento para reorganizar prioridades com metas realistas e incluir pausas intencionais antes que a exaustão aumente.',
      ctaText: 'Ir para Autocuidado e Organização',
      ctaHref: '#dicas',
      tabId: 'tab-btn-autocuidado'
    },
    {
      maxScore: 15,
      badge: 'Nível 3 • Sobrecarga Elevada',
      badgeClass: 'quiz-result__badge--high',
      title: 'Seu corpo e sua mente estão pedindo acolhimento',
      text: 'A soma das demandas acadêmicas, laborais e pessoais está gerando desgaste intenso. Você não precisa carregar tudo sozinho(a). Considere conversar com alguém de confiança e buscar apoio psicológico acolhedor na Clínica Escola da Unex Itabuna.',
      ctaText: 'Conhecer a Clínica Escola (Apoio)',
      ctaHref: '#apoio',
      tabId: null
    }
  ];

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    let totalScore = 0;
    for (const name of questionNames) {
      const selected = form.querySelector(`input[name="${name}"]:checked`);
      if (!selected) {
        if (errorBox) errorBox.hidden = false;
        return;
      }
      totalScore += Number(selected.value);
    }

    if (errorBox) errorBox.hidden = true;

    const feedback = levels.find((lvl) => totalScore <= lvl.maxScore) || levels[levels.length - 1];

    badgeEl.textContent = feedback.badge;
    badgeEl.className = `quiz-result__badge ${feedback.badgeClass}`;
    titleEl.textContent = feedback.title;
    textEl.textContent = feedback.text;
    ctaEl.textContent = feedback.ctaText;
    ctaEl.setAttribute('href', feedback.ctaHref);
    recommendedTabId = feedback.tabId;

    form.hidden = true;
    resultBox.hidden = false;
    resultBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  ctaEl.addEventListener('click', () => {
    if (recommendedTabId) {
      activateTabById(recommendedTabId);
    }
  });

  resetBtn.addEventListener('click', () => {
    form.reset();
    if (errorBox) errorBox.hidden = true;
    resultBox.hidden = true;
    form.hidden = false;
    recommendedTabId = null;
  });
}

/* ==========================================================================
   7. Timer Pomodoro Funcional (25 min foco / 5 min pausa)
   ========================================================================== */
function initPomodoro() {
  const card = document.querySelector('.pomodoro-card');
  const displayEl = document.getElementById('pomodoro-display');
  const statusEl = document.getElementById('pomodoro-status');
  const startBtn = document.getElementById('pomodoro-start');
  const pauseBtn = document.getElementById('pomodoro-pause');
  const resetBtn = document.getElementById('pomodoro-reset');
  const modeButtons = document.querySelectorAll('.pomodoro-mode');

  if (!card || !displayEl || !statusEl || !startBtn || !pauseBtn || !resetBtn) return;

  const DURATIONS = {
    focus: 25 * 60,
    break: 5 * 60
  };

  let currentMode = 'focus';
  let remainingSeconds = DURATIONS.focus;
  let intervalId = null;

  const formatTime = (totalSeconds) => {
    const mins = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
    const secs = String(totalSeconds % 60).padStart(2, '0');
    return `${mins}:${secs}`;
  };

  const renderDisplay = () => {
    displayEl.textContent = formatTime(remainingSeconds);
  };

  const stopTimer = () => {
    if (intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }
    startBtn.disabled = false;
    pauseBtn.disabled = true;
  };

  const switchMode = (mode) => {
    stopTimer();
    currentMode = mode;
    remainingSeconds = DURATIONS[mode];
    card.classList.remove('is-complete');

    modeButtons.forEach((btn) => {
      const isActive = btn.getAttribute('data-mode') === mode;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });

    statusEl.textContent =
      mode === 'focus'
        ? 'Pronto para iniciar um bloco de foco.'
        : 'Pronto para iniciar sua pausa de descanso.';
    renderDisplay();
  };

  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const selectedMode = btn.getAttribute('data-mode');
      if (selectedMode === 'focus' || selectedMode === 'break') {
        switchMode(selectedMode);
      }
    });
  });

  startBtn.addEventListener('click', () => {
    if (intervalId !== null) return;

    if (remainingSeconds <= 0) {
      remainingSeconds = DURATIONS[currentMode];
    }

    card.classList.remove('is-complete');
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    statusEl.textContent =
      currentMode === 'focus'
        ? 'Em foco... Respire fundo e faça uma tarefa por vez.'
        : 'Em pausa... Afaste-se um pouco da tela e hidrate-se.';

    intervalId = window.setInterval(() => {
      remainingSeconds -= 1;
      renderDisplay();

      if (remainingSeconds <= 0) {
        stopTimer();
        card.classList.add('is-complete');
        statusEl.textContent =
          currentMode === 'focus'
            ? 'Ciclo de foco concluído! Que tal iniciar uma pausa de 5 minutos?'
            : 'Pausa concluída! Quando estiver pronto(a), volte ao foco.';
      }
    }, 1000);
  });

  pauseBtn.addEventListener('click', () => {
    if (intervalId === null) return;
    stopTimer();
    statusEl.textContent = 'Timer pausado. Retome quando quiser.';
  });

  resetBtn.addEventListener('click', () => {
    switchMode(currentMode);
  });

  renderDisplay();
}

/* ==========================================================================
   8. Modal de Referências Bibliográficas
   ========================================================================== */
function initReferencesModal() {
  const modal = document.getElementById('references-modal');
  const openBtn = document.getElementById('open-references-btn');
  const closeBtn = document.getElementById('close-references-btn');

  if (!modal || !openBtn || !closeBtn) return;

  const openModal = () => {
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  };

  const closeModal = () => {
    modal.hidden = true;
    document.body.style.overflow = '';
    openBtn.focus();
  };

  openBtn.addEventListener('click', openModal);
  closeBtn.addEventListener('click', closeModal);

  // Fecha ao clicar no backdrop (fora da caixa de diálogo)
  modal.addEventListener('click', (event) => {
    if (event.target === modal) {
      closeModal();
    }
  });

  // Fecha ao pressionar a tecla Esc
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.hidden) {
      closeModal();
    }
  });
}
