// Keyboard and focus behavior for the tavern's own dialogs only.
(function () {
  'use strict';
  const ids = ['tavernChatModal', 'tavernBartenderModal', 'tavernLicenseModal',
    'tavernBoardModal', 'tavernAdventuresModal', 'tavernCreateAnnouncementModal',
    'roleModal', 'createRoomModal'];
  const overlays = ids.map(id => document.getElementById(id)).filter(Boolean);
  const opened = [];
  const returnFocus = new WeakMap();
  const visible = el => !el.classList.contains('hidden') && el.getClientRects().length > 0;
  const focusable = el => Array.from(el.querySelectorAll('button,a[href],input,textarea,select,[tabindex]'))
    .filter(node => !node.disabled && node.tabIndex >= 0 && node.getClientRects().length > 0);
  const triggers = {
    tavernChatModal: 'tavern-hotspot-chat', tavernBartenderModal: 'tavern-hotspot-bartender',
    tavernBoardModal: 'tavern-hotspot-board', tavernAdventuresModal: 'tavern-hotspot-adventures'
  };
  function sync(overlay) {
    const isOpen = visible(overlay);
    const index = opened.indexOf(overlay);
    const trigger = document.getElementById(triggers[overlay.id]);
    trigger?.setAttribute('aria-expanded', String(isOpen));
    overlay.setAttribute('aria-hidden', String(!isOpen));
    if (isOpen && index < 0) {
      returnFocus.set(overlay, document.activeElement);
      opened.push(overlay);
      requestAnimationFrame(() => {
        if (opened.at(-1) !== overlay || !visible(overlay) || overlay.contains(document.activeElement)) return;
        const nodes = focusable(overlay);
        const target = nodes.find(node => node.matches('input,textarea')) || nodes[0];
        target?.focus({ preventScroll: true });
      });
    } else if (!isOpen && index >= 0) {
      const wasTop = index === opened.length - 1;
      opened.splice(index, 1);
      if (overlay.id === 'tavernChatModal') window.closeTavernUsersPopover?.();
      if (wasTop) {
        const target = returnFocus.get(overlay);
        if (target?.isConnected && target.getClientRects().length) target.focus({ preventScroll: true });
      }
    }
    document.body.classList.toggle('inn-modal-open', opened.length > 0);
  }
  overlays.forEach(overlay => {
    overlay.classList.add('inn-overlay');
    const dialog = overlay.querySelector('.modal');
    if (!dialog) return;
    dialog.classList.add('inn-dialog');
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    const title = dialog.querySelector('.modal-title');
    if (title) {
      if (!title.id) title.id = overlay.id + '-title';
      dialog.setAttribute('aria-labelledby', title.id);
    }
    const close = dialog.querySelector('.modal-close');
    close?.setAttribute('type', 'button');
    if (close && !close.hasAttribute('aria-label')) close.setAttribute('aria-label', 'Закрыть окно');
    const observer = new MutationObserver(() => sync(overlay));
    observer.observe(overlay, { attributes: true, attributeFilter: ['class', 'style'] });
    sync(overlay);
  });
  Object.entries(triggers).forEach(([id, triggerId]) => {
    const trigger = document.getElementById(triggerId);
    trigger?.setAttribute('aria-controls', id);
    trigger?.setAttribute('aria-haspopup', 'dialog');
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' && event.key !== 'Tab') return;
    const top = opened.at(-1);
    if (!top || !visible(top)) return;
    // Personal settings and character sheets manage their own nested keyboard behavior.
    if (Array.from(document.querySelectorAll('.modal-overlay')).some(el =>
      !overlays.includes(el) && visible(el))) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopImmediatePropagation();
      const users = top.querySelector('#tavern-chat-users-popover');
      if (users && visible(users)) {
        window.closeTavernUsersPopover?.();
        document.getElementById('tavern-chat-users-btn')?.focus();
      } else top.querySelector('.modal-close')?.click();
      return;
    }
    const nodes = focusable(top);
    const current = nodes.indexOf(document.activeElement);
    if (!nodes.length) { event.preventDefault(); return; }
    if (event.shiftKey && current <= 0) {
      event.preventDefault(); nodes.at(-1).focus();
    } else if (!event.shiftKey && (current < 0 || current === nodes.length - 1)) {
      event.preventDefault(); nodes[0].focus();
    }
  }, true);
})();
