(function (global) {
  'use strict';

  const PixelForge = (global.PixelForge = global.PixelForge || {});

  /**
   * Copy text to the clipboard with an honest result.
   *
   * Tries the async Clipboard API first (only present in secure contexts) and
   * falls back to a selection + document.execCommand('copy'). Both paths are
   * optional: a missing API, a rejected permission or a legacy copy that
   * returns false all resolve with `{ ok: false }` instead of rejecting, so the
   * caller never claims success for a copy that did not happen.
   *
   * @param {string} text
   * @param {object} [options]
   * @param {object|null} [options.clipboard] Clipboard API stand-in (defaults to navigator.clipboard)
   * @param {Function|null} [options.execCommand] Legacy copy call (defaults to document.execCommand)
   * @param {Function} [options.beforeFallback] Runs before execCommand, e.g. to select the field
   * @returns {Promise<{ ok: boolean, method: 'clipboard'|'execCommand'|null }>}
   */
  function copyText(text, options) {
    const opts = options || {};
    const value = text === undefined || text === null ? '' : String(text);
    const clipboard =
      'clipboard' in opts
        ? opts.clipboard
        : typeof navigator !== 'undefined'
          ? navigator.clipboard
          : undefined;
    const execCommand =
      'execCommand' in opts
        ? opts.execCommand
        : typeof document !== 'undefined' && typeof document.execCommand === 'function'
          ? document.execCommand.bind(document)
          : null;
    const beforeFallback = typeof opts.beforeFallback === 'function' ? opts.beforeFallback : null;

    function runFallback() {
      if (typeof execCommand !== 'function') {
        return Promise.resolve({ ok: false, method: null });
      }
      let copied = false;
      try {
        if (beforeFallback) beforeFallback();
        copied = execCommand('copy') === true;
      } catch (err) {
        copied = false;
      }
      return Promise.resolve({ ok: copied, method: copied ? 'execCommand' : null });
    }

    if (clipboard && typeof clipboard.writeText === 'function') {
      let pending;
      try {
        pending = clipboard.writeText(value);
      } catch (err) {
        // Synchronous throw (e.g. insecure context): still worth the fallback.
        return runFallback();
      }
      return Promise.resolve(pending).then(
        () => ({ ok: true, method: 'clipboard' }),
        () => runFallback()
      );
    }

    return runFallback();
  }

  PixelForge.Clipboard = { copyText };
})(typeof window !== 'undefined' ? window : globalThis);
