(() => {
  const SENSITIVE_KEY = /(email|e-mail|phone|telefone|whatsapp|cpf|cnpj|token|secret|password|senha|authorization|cookie|api[_-]?key|apikey|creditCard|cardNumber|card_number|cvv|^name$|^nome$|customerName|payerName|firstName|lastName)/i;
  const MAX_STRING = 1000;
  const PENDING_LIMIT = 100;
  const LOGGER_WAIT_MS = 10000;

  function sanitizeText(value) {
    if (typeof value !== 'string') return value;
    const clean = value
      .replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, '[REDACTED_EMAIL]')
      .replace(/(Bearer\s+)[A-Za-z0-9._~+/=-]+/gi, '$1[REDACTED]')
      .replace(/(^|[?&\s])((?:token|secret|key|password|senha|email|e-mail|phone|telefone|cpf|cnpj)=)[^&\s"'<>]+/gi, '$1$2[REDACTED]');
    return clean.length > MAX_STRING ? `${clean.slice(0, MAX_STRING)}...` : clean;
  }

  function stripUrlQuery(value) {
    if (typeof value !== 'string') return value;
    try {
      const parsed = new URL(value, window.location.href);
      return `${parsed.origin}${parsed.pathname}`;
    } catch (_) {
      return value.split(/[?#]/)[0];
    }
  }

  function sanitize(value, depth, seen) {
    if (typeof value === 'string') return sanitizeText(value);
    if (value === null || typeof value !== 'object') return value;
    const currentDepth = depth || 0;
    if (currentDepth >= 4) return '[TRUNCATED]';
    const visited = seen || new WeakSet();
    if (visited.has(value)) return '[CIRCULAR]';
    visited.add(value);
    if (Array.isArray(value)) {
      return value.slice(0, 50).map((item) => sanitize(item, currentDepth + 1, visited));
    }
    const output = {};
    for (const [key, item] of Object.entries(value)) {
      if (SENSITIVE_KEY.test(key)) {
        const isProjectToken = key === 'token' && typeof item === 'string' && item.startsWith('phc_');
        output[key] = isProjectToken ? item : '[REDACTED]';
      } else if (typeof item === 'string' && /url|referrer|referer|path/i.test(key)) {
        output[key] = stripUrlQuery(item);
      } else {
        output[key] = sanitize(item, currentDepth + 1, visited);
      }
    }
    return output;
  }

  window.__rcSanitizeUrl = stripUrlQuery;

  window.__rcBeforeSend = (event) => {
    if (!event || typeof event !== 'object') return event;
    if (event.properties && typeof event.properties === 'object') {
      event.properties = sanitize(event.properties);
    }
    return event;
  };

  window.__rcLogBeforeSend = (record) => {
    if (!record || typeof record !== 'object') return record;
    if (typeof record.body === 'string') record.body = sanitizeText(record.body);
    if (record.attributes && typeof record.attributes === 'object') {
      record.attributes = sanitize(record.attributes);
    }
    return record;
  };

  window.__rcMaskNetworkRequest = (data) => {
    if (!data || typeof data !== 'object') return data;
    const output = { ...data };
    if (typeof output.name === 'string') output.name = stripUrlQuery(output.name);
    if (typeof output.url === 'string') output.url = stripUrlQuery(output.url);
    if (output.requestHeaders) output.requestHeaders = sanitize(output.requestHeaders);
    if (output.responseHeaders) output.responseHeaders = sanitize(output.responseHeaders);
    if (typeof output.requestBody === 'string') output.requestBody = '[REDACTED]';
    if (typeof output.responseBody === 'string') output.responseBody = '[REDACTED]';
    return output;
  };

  const LOG_LEVELS = ['trace', 'debug', 'info', 'warn', 'error', 'fatal'];
  const pending = [];
  let flushTimer = null;
  let flushStartedAt = 0;

  function loggerFor(level) {
    const logger = window.posthog && window.posthog.logger;
    return logger && typeof logger[level] === 'function' ? logger : null;
  }

  function fallback(level, message, attributes) {
    if (level !== 'error' && level !== 'warn') return;
    const method = level === 'error' ? console.error : console.warn;
    try {
      method(`[client-log] ${message}`, attributes);
    } catch (_) {}
  }

  function flushPending() {
    while (pending.length > 0) {
      const item = pending[0];
      const logger = loggerFor(item.level);
      if (!logger) return false;
      pending.shift();
      try {
        logger[item.level](item.message, item.attributes);
      } catch (_) {
        fallback(item.level, item.message, item.attributes);
      }
    }
    return true;
  }

  function scheduleFlush() {
    if (flushTimer !== null) return;
    flushStartedAt = Date.now();
    const tick = () => {
      if (flushPending()) {
        flushTimer = null;
        flushStartedAt = 0;
        return;
      }
      if (Date.now() - flushStartedAt >= LOGGER_WAIT_MS) {
        flushTimer = null;
        while (pending.length > 0) {
          const item = pending.shift();
          fallback(item.level, item.message, item.attributes);
        }
        return;
      }
      flushTimer = window.setTimeout(tick, 150);
    };
    flushTimer = window.setTimeout(tick, 150);
  }

  window.__rcLog = (level, message, attributes) => {
    const safeLevel = LOG_LEVELS.includes(level) ? level : 'info';
    const safeMessage = sanitizeText(String(message || ''));
    const safeAttributes = sanitize(attributes && typeof attributes === 'object' ? attributes : {});
    const logger = loggerFor(safeLevel);
    if (logger) {
      try {
        logger[safeLevel](safeMessage, safeAttributes);
        return;
      } catch (_) {}
    }
    pending.push({ level: safeLevel, message: safeMessage, attributes: safeAttributes });
    if (pending.length > PENDING_LIMIT) pending.splice(0, pending.length - PENDING_LIMIT);
    scheduleFlush();
  };

  for (const level of LOG_LEVELS) {
    window[`__rcLog${level[0].toUpperCase()}${level.slice(1)}`] = (message, attributes) =>
      window.__rcLog(level, message, attributes);
  }

  window.addEventListener('rc:log', (event) => {
    const detail = (event && event.detail) || {};
    const level = LOG_LEVELS.includes(detail.level) ? detail.level : 'info';
    const eventName = typeof detail.event === 'string' ? detail.event : 'capture_sdk';
    const fields = detail.fields && typeof detail.fields === 'object' ? detail.fields : {};
    window.__rcLog(level, eventName, fields);
  });
})();
