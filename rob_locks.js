(function () {
  const TEACHER_PASS = 'jgr';
  const STORAGE_KEY = 'cursorob_unlocked_v1';
  let isTeacher = false;
  let hideCodes = false;

  function getUnlocked() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveUnlocked(id) {
    try {
      const map = getUnlocked();
      map[id] = true;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
    } catch (e) {}
  }

  function injectStyles() {
    const style = document.createElement('style');
    style.textContent = `
      .lock-hidden { display: none !important; }
      .lock-box {
        margin-top: 12px;
        padding: 12px 14px;
        background: rgba(15, 23, 42, 0.82);
        border: 1.5px dashed rgba(251, 191, 36, 0.55);
        border-radius: 12px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .lock-trigger {
        width: 100%;
        padding: 12px 14px;
        border-radius: 10px;
        border: 1px solid #fbbf24;
        background: linear-gradient(135deg, rgba(217, 119, 6, 0.35), rgba(180, 83, 9, 0.45));
        color: #fef3c7;
        font-size: 0.95rem;
        font-weight: 800;
        cursor: pointer;
        text-align: center;
      }
      .lock-trigger:hover { filter: brightness(1.12); }
      .lock-form {
        display: none;
        gap: 8px;
        align-items: center;
        justify-content: center;
        flex-wrap: wrap;
      }
      .lock-form.open { display: flex; }
      .lock-input {
        width: 118px;
        height: 46px;
        font-size: 22px;
        font-weight: 800;
        text-align: center;
        letter-spacing: 6px;
        border-radius: 10px;
        border: 2px solid #fbbf24;
        background: #0f172a;
        color: #ffffff;
        outline: none;
      }
      .lock-submit {
        height: 46px;
        padding: 0 18px;
        border-radius: 10px;
        border: 1px solid #4ade80;
        background: linear-gradient(135deg, #16a34a, #15803d);
        color: #ffffff;
        font-size: 0.98rem;
        font-weight: 800;
        cursor: pointer;
      }
      .lock-error {
        width: 100%;
        text-align: center;
        font-size: 0.86rem;
        color: #fca5a5;
        font-weight: 700;
        display: none;
      }
      .teacher-code-pill {
        display: inline-block;
        margin-left: 8px;
        padding: 3px 10px;
        border-radius: 999px;
        background: #facc15;
        color: #0f172a;
        font-size: 0.8rem;
        font-weight: 900;
        vertical-align: middle;
        letter-spacing: 0.04em;
      }
      .teacher-footer {
        margin-top: 40px;
        padding: 16px 18px;
        border-top: 1px solid rgba(255, 255, 255, 0.12);
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        gap: 10px;
        opacity: 0.85;
      }
      .teacher-footer:hover { opacity: 1; }
      .teacher-btn {
        height: 44px;
        padding: 0 15px;
        border-radius: 10px;
        border: 1px solid rgba(148, 163, 184, 0.45);
        background: rgba(30, 41, 59, 0.88);
        color: #cbd5e1;
        font-size: 0.92rem;
        font-weight: 800;
        cursor: pointer;
      }
      .teacher-input {
        width: 118px;
        height: 44px;
        font-size: 18px;
        font-weight: 800;
        text-align: center;
        letter-spacing: 5px;
        border-radius: 10px;
        border: 1.5px solid rgba(148, 163, 184, 0.45);
        background: #0f172a;
        color: #f8fafc;
        outline: none;
      }
      .teacher-input:disabled { opacity: 0.45; cursor: not-allowed; }
      .teacher-ok {
        height: 44px;
        padding: 0 16px;
        border-radius: 10px;
        border: 1px solid #60a5fa;
        background: #1d4ed8;
        color: #fff;
        font-size: 0.92rem;
        font-weight: 800;
        cursor: pointer;
      }
      .teacher-bar-active {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        gap: 10px;
        width: 100%;
      }
      .teacher-status {
        color: #fde047;
        font-size: 0.9rem;
        font-weight: 800;
      }
      .teacher-msg {
        width: 100%;
        text-align: center;
        color: #fca5a5;
        font-size: 0.86rem;
        font-weight: 700;
      }
    `;
    document.head.appendChild(style);
  }

  function renderCards() {
    const unlocked = getUnlocked();
    const cards = document.querySelectorAll('.card[data-lock-id]');

    cards.forEach((card) => {
      const id = card.getAttribute('data-lock-id');
      const code = card.getAttribute('data-lock-code');
      const isOpen = isTeacher || !!unlocked[id];

      const descNodes = card.querySelectorAll('p');
      const btnGroup = card.querySelector('.btn-group');
      const h2 = card.querySelector('h2');

      const oldBox = card.querySelector('.lock-box');
      if (oldBox) oldBox.remove();
      const oldPill = card.querySelector('.teacher-code-pill');
      if (oldPill) oldPill.remove();

      if (isOpen) {
        descNodes.forEach((n) => n.classList.remove('lock-hidden'));
        if (btnGroup) btnGroup.classList.remove('lock-hidden');

        if (isTeacher && !hideCodes && h2) {
          const pill = document.createElement('span');
          pill.className = 'teacher-code-pill';
          pill.textContent = '🔑 Clave: ' + code;
          h2.appendChild(pill);
        }
      } else {
        descNodes.forEach((n) => n.classList.add('lock-hidden'));
        if (btnGroup) btnGroup.classList.add('lock-hidden');

        const box = document.createElement('div');
        box.className = 'lock-box';

        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'lock-trigger';
        trigger.textContent = '🔒 Bloqueada · Pulsar para introducir clave (3 números)';

        const form = document.createElement('div');
        form.className = 'lock-form';

        const input = document.createElement('input');
        input.type = 'tel';
        input.inputMode = 'numeric';
        input.pattern = '[0-9]*';
        input.maxLength = 3;
        input.placeholder = '•••';
        input.className = 'lock-input';
        input.setAttribute('aria-label', 'Clave de 3 números');

        const submit = document.createElement('button');
        submit.type = 'button';
        submit.className = 'lock-submit';
        submit.textContent = '🔓 Abrir';

        const err = document.createElement('div');
        err.className = 'lock-error';
        err.textContent = 'Clave incorrecta. Pídela al profesor en clase.';

        const tryUnlock = () => {
          const val = (input.value || '').trim();
          if (val === code) {
            saveUnlocked(id);
            renderCards();
          } else {
            err.style.display = 'block';
            input.value = '';
            input.focus();
          }
        };

        trigger.addEventListener('click', () => {
          trigger.style.display = 'none';
          form.classList.add('open');
          setTimeout(() => input.focus(), 50);
        });

        submit.addEventListener('click', tryUnlock);
        input.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter') tryUnlock();
        });
        input.addEventListener('input', () => {
          err.style.display = 'none';
          if (input.value.trim().length === 3 && input.value.trim() === code) {
            tryUnlock();
          }
        });

        form.appendChild(input);
        form.appendChild(submit);
        form.appendChild(err);
        box.appendChild(trigger);
        box.appendChild(form);
        card.appendChild(box);
      }
    });
  }

  function renderTeacherFooter() {
    let footer = document.getElementById('rob-teacher-footer');
    if (!footer) {
      footer = document.createElement('div');
      footer.id = 'rob-teacher-footer';
      footer.className = 'teacher-footer';
      const container = document.querySelector('.container') || document.body;
      container.appendChild(footer);
    }
    footer.innerHTML = '';

    if (!isTeacher) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'teacher-btn';
      btn.textContent = '👨‍🏫 Profesor';

      const input = document.createElement('input');
      input.type = 'password';
      input.maxLength = 6;
      input.placeholder = '***';
      input.disabled = true;
      input.className = 'teacher-input';
      input.setAttribute('aria-label', 'Clave de profesor');

      const okBtn = document.createElement('button');
      okBtn.type = 'button';
      okBtn.className = 'teacher-ok';
      okBtn.textContent = 'Entrar';
      okBtn.style.display = 'none';

      const msg = document.createElement('div');
      msg.className = 'teacher-msg';

      const tryLogin = () => {
        if ((input.value || '').trim().toLowerCase() === TEACHER_PASS) {
          isTeacher = true;
          hideCodes = false;
          renderCards();
          renderTeacherFooter();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          msg.textContent = 'Clave de profesor incorrecta.';
          input.value = '';
          input.focus();
        }
      };

      btn.addEventListener('click', () => {
        input.disabled = false;
        okBtn.style.display = 'inline-block';
        msg.textContent = '';
        setTimeout(() => input.focus(), 50);
      });

      okBtn.addEventListener('click', tryLogin);
      input.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter') tryLogin();
      });

      footer.appendChild(btn);
      footer.appendChild(input);
      footer.appendChild(okBtn);
      footer.appendChild(msg);
    } else {
      const bar = document.createElement('div');
      bar.className = 'teacher-bar-active';

      const status = document.createElement('span');
      status.className = 'teacher-status';
      status.textContent = '👨‍🏫 Modo Profesor ACTIVO (todas las clases abiertas · se cierra al salir)';

      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'teacher-btn';
      toggleBtn.textContent = hideCodes ? '👁️ Mostrar claves' : '🙈 Ocultar claves (proyector)';
      toggleBtn.addEventListener('click', () => {
        hideCodes = !hideCodes;
        renderCards();
        renderTeacherFooter();
      });

      const resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'teacher-btn';
      resetBtn.style.borderColor = '#fbbf24';
      resetBtn.style.color = '#fde68a';
      resetBtn.textContent = '🔄 Reiniciar pruebas (este dispositivo)';
      resetBtn.addEventListener('click', () => {
        try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
        isTeacher = false;
        hideCodes = false;
        renderCards();
        renderTeacherFooter();
      });

      const exitBtn = document.createElement('button');
      exitBtn.type = 'button';
      exitBtn.className = 'teacher-btn';
      exitBtn.style.borderColor = '#f87171';
      exitBtn.style.color = '#fecaca';
      exitBtn.textContent = '🔒 Salir Modo Profesor';
      exitBtn.addEventListener('click', () => {
        isTeacher = false;
        hideCodes = false;
        renderCards();
        renderTeacherFooter();
      });

      bar.appendChild(status);
      bar.appendChild(toggleBtn);
      bar.appendChild(resetBtn);
      bar.appendChild(exitBtn);
      footer.appendChild(bar);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    injectStyles();
    renderCards();
    renderTeacherFooter();
  });
})();
