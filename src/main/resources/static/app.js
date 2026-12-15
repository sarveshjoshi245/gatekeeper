(() => {
  'use strict';

  // ---------------------------------------------------------------- icons
  const ICONS = {
    overview: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    tenants: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01"/>',
    routes: '<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
    audit: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/>',
    events: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    add: '<path d="M12 5v14M5 12h14"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 15.5-6.3L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.3L3 16"/><path d="M3 21v-5h5"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    chevronRight: '<path d="m9 18 6-6-6-6"/>',
    more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    alert: '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12.4 2.4 2.4 4.6-5"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    errorCircle: '<circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16h.01"/>',
  };

  function icon(name, size = 16) {
    return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
  }

  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function titleCase(value) {
    return String(value || '').toLowerCase().split(/[_\s-]+/).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
  }

  function initial(value) {
    const m = String(value || '').trim().match(/[a-z0-9]/i);
    return m ? m[0].toUpperCase() : '?';
  }

  function methodClass(method) {
    const m = String(method || '').toUpperCase();
    return ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].includes(m) ? m : 'ANY';
  }

  // ---------------------------------------------------------------- time
  function toDate(ts) {
    if (!ts) return null;
    const d = new Date(ts);
    return Number.isNaN(d.getTime()) ? null : d;
  }

  function fullTime(ts) {
    const d = toDate(ts);
    return d ? d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '—';
  }

  function timeAgo(ts) {
    const d = toDate(ts);
    if (!d) return '—';
    const seconds = Math.max(0, Math.floor((Date.now() - d.getTime()) / 1000));
    if (seconds < 45) return 'just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 30) return `${days}d ago`;
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }

  // ---------------------------------------------------------------- store
  const TOKEN_KEY = 'gk_token';
  const USER_KEY = 'gk_user';

  function readStoredUser() {
    try {
      const raw = JSON.parse(localStorage.getItem(USER_KEY) || 'null');
      return raw && typeof raw === 'object' && raw.username ? raw : null;
    } catch (_) {
      return null;
    }
  }

  const store = {
    token: localStorage.getItem(TOKEN_KEY) || null,
    user: readStoredUser(),
  };

  const VIEWS = {
    overview: 'Overview',
    tenants: 'Tenants',
    routes: 'Routes',
    audit: 'Audit log',
    events: 'Event stream',
  };

  const state = {
    view: 'overview',
    stats: null,
    tenants: [],
    routes: [],
    audit: [],
    events: [],
    loaded: false,
    loading: false,
    refreshing: false,
    submitting: false,
    loadError: '',
    tenantSearch: '',
    routeSearch: '',
    auditSearch: '',
    routeTenant: 'all',
    selectedEventId: null,
    drawer: null,
    versions: null,
    versionsFor: null,
    versionsLoading: false,
    versionsError: '',
    palette: { open: false, items: [], index: 0 },
    modal: null,
    menu: null,
    sidebarOpen: false,
  };

  function resetState() {
    Object.assign(state, {
      stats: null, tenants: [], routes: [], audit: [], events: [],
      loaded: false, loading: false, refreshing: false, submitting: false, loadError: '',
      tenantSearch: '', routeSearch: '', auditSearch: '', routeTenant: 'all',
      selectedEventId: null, drawer: null, versions: null, versionsFor: null,
      versionsLoading: false, versionsError: '',
      palette: { open: false, items: [], index: 0 },
      modal: null, menu: null, sidebarOpen: false,
    });
    ['tenantSearch', 'routeSearch', 'auditSearch', 'paletteInput'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.value = '';
    });
  }

  // ---------------------------------------------------------------- roles
  function roleKeys() {
    return ((store.user && store.user.roles) || []).map((r) => String(r).replace(/^ROLE_/, '').toLowerCase());
  }
  function roleLabel() {
    const keys = roleKeys();
    if (keys.includes('admin')) return 'Admin';
    if (keys.includes('operator')) return 'Operator';
    if (keys.includes('viewer')) return 'Viewer';
    return keys.length ? titleCase(keys[0]) : 'Member';
  }
  const isAdmin = () => roleKeys().includes('admin');
  const canWrite = () => isAdmin() || roleKeys().includes('operator');
  const canDelete = () => isAdmin();

  // ---------------------------------------------------------------- api
  async function parseError(res, fallback) {
    let message = fallback || `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data && data.message) message = data.message;
    } catch (_) { /* body was not JSON */ }
    const err = new Error(message);
    err.status = res.status;
    return err;
  }

  async function api(path, options = {}, noLogoutOn401 = false) {
    const headers = Object.assign({}, options.headers || {});
    if (store.token) headers.Authorization = `Bearer ${store.token}`;
    const init = { method: options.method || 'GET', headers };
    if (options.body !== undefined) {
      headers['Content-Type'] = 'application/json';
      init.body = JSON.stringify(options.body);
    }
    let res;
    try {
      res = await fetch(path, init);
    } catch (_) {
      const err = new Error('Network error: could not reach the API.');
      err.network = true;
      throw err;
    }
    if (!res.ok) {
      const fallback = res.status === 401
        ? 'Your session has expired. Sign in again.'
        : res.status === 403
          ? 'Your role cannot perform this action.'
          : `Request failed (${res.status})`;
      const err = await parseError(res, fallback);
      if (res.status === 401 && !noLogoutOn401 && store.token) logout(true);
      throw err;
    }
    if (res.status === 204) return null;
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  }

  // ---------------------------------------------------------------- toast
  function toast(message, type = 'success') {
    const root = document.getElementById('toastRoot');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `${icon(type === 'error' ? 'errorCircle' : 'checkCircle', 15)}<span></span>`;
    el.querySelector('span').textContent = message;
    root.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => {
      el.classList.remove('show');
      setTimeout(() => el.remove(), 220);
    }, 2600);
  }

  async function copyText(text, label = 'Value') {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        ta.remove();
        if (!ok) throw new Error('copy failed');
      }
      toast(`${label} copied`);
    } catch (_) {
      toast('Could not copy to clipboard', 'error');
    }
  }

  // ---------------------------------------------------------------- shared markup
  function planTag(plan) {
    const key = String(plan || '').toUpperCase();
    const cls = key === 'ENTERPRISE' ? 'tag-green' : key === 'GROWTH' ? 'tag-accent' : 'tag-zinc';
    return `<span class="tag ${cls}">${esc(titleCase(plan || 'Free'))}</span>`;
  }

  function tenantStatus(status) {
    const active = String(status || '').toUpperCase() === 'ACTIVE';
    return `<span class="status-inline ${active ? 'ok' : 'off'}"><span class="dot"></span>${esc(titleCase(status || (active ? 'Active' : 'Suspended')))}</span>`;
  }

  function routeStatus(enabled) {
    return `<span class="status-inline ${enabled ? 'ok' : 'off'}"><span class="dot"></span>${enabled ? 'Enabled' : 'Disabled'}</span>`;
  }

  const ACTION_LABELS = {
    REGISTER: 'User registered',
    CREATE_ROUTE: 'Route created',
    UPDATE_ROUTE: 'Route updated',
    DELETE_ROUTE: 'Route deleted',
    CREATE_TENANT: 'Tenant created',
    UPDATE_TENANT: 'Tenant updated',
    DELETE_TENANT: 'Tenant deleted',
    ROUTE_CREATED: 'Route created',
    ROUTE_UPDATED: 'Route updated',
    ROUTE_DELETED: 'Route deleted',
    TENANT_CREATED: 'Tenant created',
    TENANT_UPDATED: 'Tenant updated',
    TENANT_DELETED: 'Tenant deleted',
  };

  function actionTone(action) {
    const a = String(action || '');
    if (a.includes('DELETE')) return 'delete';
    if (a.includes('CREATE') || a.includes('REGISTER')) return 'create';
    return 'update';
  }

  function actionLabel(action) {
    return ACTION_LABELS[action] || titleCase(String(action || '').replace(/_/g, ' '));
  }

  function actionTag(action) {
    const tone = actionTone(action);
    const cls = tone === 'delete' ? 'tag-red' : tone === 'create' ? 'tag-green' : 'tag-accent';
    return `<span class="tag ${cls} mono">${esc(action)}</span>`;
  }

  function loadingState(rows = 4) {
    let html = '<div class="card">';
    for (let i = 0; i < rows; i++) {
      html += '<div class="skeleton-row"><div class="skeleton" style="width:28px;height:28px;border-radius:6px"></div><div style="flex:1"><div class="skeleton" style="width:36%"></div><div class="skeleton" style="width:20%;margin-top:8px"></div></div><div class="skeleton" style="width:60px"></div></div>';
    }
    return html + '</div>';
  }

  function errorState(message) {
    return `<div class="card"><div class="state error"><span class="state-icon">${icon('alert', 18)}</span><div class="state-title">Couldn't load data</div><div class="state-text">${esc(message || 'Something went wrong while contacting the API.')}</div><button class="btn btn-secondary btn-sm" data-action="refresh" type="button">${icon('refresh', 14)} Try again</button></div></div>`;
  }

  function emptyState(iconName, title, text, actions = '') {
    return `<div class="card"><div class="state"><span class="state-icon">${icon(iconName, 18)}</span><div class="state-title">${esc(title)}</div><div class="state-text">${text}</div>${actions}</div></div>`;
  }

  // ---------------------------------------------------------------- chrome
  function renderChrome() {
    const user = store.user;
    if (user) {
      document.getElementById('userName').textContent = user.username || '—';
      document.getElementById('userRole').textContent = roleLabel();
      document.getElementById('userAvatar').textContent = initial(user.username);
    }
    const tenants = state.tenants || [];
    const routes = state.routes || [];
    document.getElementById('navTenantCount').textContent = state.loaded ? String(tenants.length) : '';
    document.getElementById('navRouteCount').textContent = state.loaded ? String(routes.length) : '';
    const kafka = state.stats ? !!state.stats.kafkaEnabled : null;
    const dot = document.getElementById('transportDot');
    dot.className = `dot ${kafka === null ? '' : kafka ? 'dot-ok' : 'dot-off'}`.trim();
    document.getElementById('transportText').textContent = kafka === null ? 'Events' : kafka ? 'Kafka events' : 'In-memory events';
    const writer = canWrite();
    ['overviewNewTenant', 'overviewNewRoute', 'newTenantBtn', 'newRouteBtn'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.toggle('hidden', !writer);
    });
  }

  // ---------------------------------------------------------------- routing
  function parseHash() {
    const raw = location.hash.replace(/^#\/?/, '');
    const [pathPart, queryPart] = raw.split('?');
    const view = VIEWS[pathPart] ? pathPart : 'overview';
    return { view, params: new URLSearchParams(queryPart || '') };
  }

  function applyRoute() {
    if (!store.token) return;
    const { view, params } = parseHash();
    state.view = view;
    if (view === 'routes') {
      const t = params.get('tenant');
      state.routeTenant = t ? String(t) : 'all';
    }
    document.querySelectorAll('.view').forEach((el) => el.classList.toggle('hidden', el.id !== `view-${view}`));
    document.querySelectorAll('.nav-item').forEach((el) => {
      const active = el.dataset.view === view;
      el.classList.toggle('active', active);
      if (active) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current');
    });
    document.getElementById('topbarTitle').textContent = VIEWS[view];
    document.title = `${VIEWS[view]} · Gatekeeper`;
    closeSidebar();
    renderView(view);
  }

  function go(hash) {
    if (location.hash === hash) applyRoute();
    else location.hash = hash;
  }

  function renderView(view) {
    if (view === 'overview') renderOverview();
    else if (view === 'tenants') renderTenants();
    else if (view === 'routes') { renderRouteTenantSelect(); renderRoutes(); }
    else if (view === 'audit') renderAudit();
    else if (view === 'events') renderEvents();
  }

  // ---------------------------------------------------------------- data
  async function loadAll({ silent = false } = {}) {
    if (!store.token || state.loading) return;
    state.loading = true;
    if (!silent && !state.loaded) renderView(state.view);
    try {
      const [stats, tenants, routes, audit, events] = await Promise.all([
        api('/api/dashboard'),
        api('/api/tenants'),
        api('/api/routes'),
        api('/api/audit'),
        api('/api/events'),
      ]);
      state.stats = stats;
      state.tenants = Array.isArray(tenants) ? tenants : [];
      state.routes = Array.isArray(routes) ? routes : [];
      state.audit = Array.isArray(audit) ? audit : [];
      state.events = Array.isArray(events) ? events : [];
      state.loaded = true;
      state.loadError = '';
      if (state.routeTenant !== 'all' && !state.tenants.some((t) => String(t.id) === String(state.routeTenant))) {
        state.routeTenant = 'all';
        if (state.view === 'routes') history.replaceState(null, '', '#/routes');
      }
    } catch (err) {
      if (!store.token) return;
      const msg = (err && err.message) || 'Could not load data.';
      state.loadError = msg;
      if (state.loaded) toast(msg, 'error');
    } finally {
      state.loading = false;
      if (store.token) {
        renderChrome();
        renderView(state.view);
        if (state.drawer) {
          const d = state.drawer;
          if (d.type === 'route' && d.tab === 'history') {
            state.versionsFor = null;
            state.versions = null;
            renderDrawer();
            loadVersions();
          } else if (d.type === 'route' && state.versionsFor === d.id) {
            state.versionsFor = null;
            state.versions = null;
            renderDrawer();
          } else {
            renderDrawer();
          }
        }
      }
    }
  }

  async function manualRefresh() {
    if (!store.token || state.refreshing) return;
    state.refreshing = true;
    const btn = document.getElementById('refreshBtn');
    btn.disabled = true;
    try {
      await loadAll({ silent: true });
      if (store.token && !state.loadError) toast('Data refreshed');
    } finally {
      state.refreshing = false;
      btn.disabled = false;
    }
  }

  // ---------------------------------------------------------------- overview
  function feedItem(a) {
    const tone = actionTone(a.action);
    const ic = tone === 'delete' ? 'trash' : tone === 'create' ? 'add' : 'edit';
    return `<div class="feed-item">
      <span class="feed-icon tone-${tone}">${icon(ic, 14)}</span>
      <div class="feed-main">
        <div class="feed-title">${esc(a.summary || actionLabel(a.action))}</div>
        <div class="feed-meta">${esc(a.actor || 'system')} · <span class="mono">${esc(a.entityType || 'ENTITY')}${a.entityId != null ? ` #${esc(a.entityId)}` : ''}</span></div>
      </div>
      <span class="feed-time" title="${esc(fullTime(a.timestamp))}">${esc(timeAgo(a.timestamp))}</span>
    </div>`;
  }

  function renderOverview() {
    const root = document.getElementById('overviewContent');
    if (!state.loaded) {
      root.innerHTML = state.loadError ? errorState(state.loadError) : loadingState(4);
      return;
    }
    const stats = state.stats || {};
    const tenants = state.tenants || [];
    const routes = state.routes || [];
    const audit = state.audit || [];
    const events = state.events || [];
    const kafka = !!stats.kafkaEnabled;

    const feed = audit.slice(0, 6);
    const bars = tenants.map((t) => ({
      id: t.id,
      name: t.name,
      count: Number(t.routeCount != null ? t.routeCount : routes.filter((r) => r.tenantId === t.id).length),
    })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
    const max = Math.max(1, ...bars.map((b) => b.count));
    const writer = canWrite();
    const deleter = canDelete();

    root.innerHTML = `
      <div class="env-note">${icon('info', 15)}<div><strong>Demo environment.</strong> Data is stored in memory and resets when the app restarts. You are signed in as <strong>${esc(roleLabel())}</strong>${writer ? ' — you can create and edit configuration.' : ' — configuration is read-only for your role.'}</div></div>

      <div class="kpi-strip">
        <div class="kpi"><div class="kpi-label">Tenants</div><div class="kpi-value">${esc(stats.tenantCount ?? tenants.length)}</div><div class="kpi-foot">${esc(stats.activeTenantCount ?? 0)} active</div></div>
        <div class="kpi"><div class="kpi-label">Routes</div><div class="kpi-value">${esc(stats.routeCount ?? routes.length)}</div><div class="kpi-foot">${esc(stats.enabledRouteCount ?? 0)} enabled</div></div>
        <div class="kpi"><div class="kpi-label">Audit entries</div><div class="kpi-value">${esc(stats.auditCount ?? audit.length)}</div><div class="kpi-foot">Every mutation is recorded</div></div>
        <div class="kpi"><div class="kpi-label">Config events</div><div class="kpi-value">${esc(stats.eventCount ?? events.length)}</div><div class="kpi-foot"><span class="status-inline ${kafka ? 'ok' : 'off'}"><span class="dot"></span>${kafka ? 'Published to Kafka' : 'In-memory buffer'}</span></div></div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-head"><span class="card-title">Recent activity</span><a class="card-link" href="#/audit">View audit log ${icon('arrowRight', 13)}</a></div>
          ${feed.length
            ? `<div class="feed">${feed.map(feedItem).join('')}</div>`
            : `<div class="state compact"><div class="state-title">No activity yet</div><div class="state-text">Mutations appear here as soon as they happen.</div></div>`}
        </div>
        <div class="stack">
          <div class="card">
            <div class="card-head"><span class="card-title">Routes by tenant</span><a class="card-link" href="#/routes">All routes ${icon('arrowRight', 13)}</a></div>
            <div class="card-body">
              ${bars.length
                ? `<div class="bar-list">${bars.map((b) => `<button class="bar-row" type="button" data-action="view-tenant-routes" data-id="${esc(b.id)}" title="Show routes for ${esc(b.name)}"><span class="bar-label">${esc(b.name)}</span><span class="bar-track"><span class="bar-fill" style="width:${b.count ? Math.max(4, Math.round((b.count / max) * 100)) : 0}%"></span></span><span class="bar-val tnum">${esc(b.count)}</span></button>`).join('')}</div>`
                : '<div class="state compact"><div class="state-text">No tenants yet.</div></div>'}
            </div>
          </div>
          <div class="card">
            <div class="card-head"><span class="card-title">Your access</span><span class="tag tag-zinc">${esc(roleLabel())}</span></div>
            <div class="card-body">
              <div class="access-list">
                <div class="access-row allow">${icon('checkCircle', 15)}<span>View tenants, routes, audit log, and events</span></div>
                <div class="access-row ${writer ? 'allow' : 'deny'}">${icon(writer ? 'checkCircle' : 'lock', 15)}<span>Create and edit tenants and routes</span></div>
                <div class="access-row ${deleter ? 'allow' : 'deny'}">${icon(deleter ? 'checkCircle' : 'lock', 15)}<span>Delete tenants and routes</span></div>
              </div>
              <div class="access-foot">Enforced by Spring Security on every API request.</div>
            </div>
          </div>
        </div>
      </div>`;
  }

  // ---------------------------------------------------------------- tenants
  function renderTenants() {
    const root = document.getElementById('tenantsContent');
    const sub = document.getElementById('tenantsSub');
    if (!state.loaded) {
      sub.textContent = state.loadError ? '' : 'Loading…';
      root.innerHTML = state.loadError ? errorState(state.loadError) : loadingState();
      return;
    }
    const all = state.tenants || [];
    const activeCount = all.filter((t) => String(t.status || '').toUpperCase() === 'ACTIVE').length;
    sub.textContent = `${all.length} tenant${all.length === 1 ? '' : 's'} · ${activeCount} active`;
    if (!all.length) {
      root.innerHTML = emptyState('tenants', 'No tenants yet', 'Create a tenant to start onboarding API consumers.', canWrite() ? `<button class="btn btn-primary btn-sm" data-action="new-tenant" type="button">${icon('add', 14)} New tenant</button>` : '');
      return;
    }
    const q = state.tenantSearch.trim().toLowerCase();
    const rows = all.filter((t) => !q || [t.name, t.slug, t.ownerEmail, t.plan, t.status, titleCase(t.plan), titleCase(t.status)].some((v) => String(v || '').toLowerCase().includes(q)));
    if (!rows.length) {
      root.innerHTML = emptyState('search', 'No matching tenants', `Nothing matches “${esc(state.tenantSearch.trim())}”.`, `<button class="btn btn-secondary btn-sm" data-action="clear-tenant-search" type="button">Clear search</button>`);
      return;
    }
    root.innerHTML = `<div class="table-wrap"><table class="table table-tenants">
      <thead><tr><th>Tenant</th><th>Plan</th><th>Status</th><th>Owner</th><th class="num">Routes</th><th class="actions-col"></th></tr></thead>
      <tbody>${rows.map((t) => `<tr class="row-click" data-action="open-tenant" data-id="${esc(t.id)}" tabindex="0">
        <td><button class="name-btn" type="button" data-action="open-tenant" data-id="${esc(t.id)}">${esc(t.name)}</button><div class="cell-sub mono">${esc(t.slug)}</div></td>
        <td>${planTag(t.plan)}</td>
        <td>${tenantStatus(t.status)}</td>
        <td><span class="truncate" style="display:block;max-width:220px" title="${esc(t.ownerEmail || '')}">${esc(t.ownerEmail || '—')}</span></td>
        <td class="num tnum">${esc(t.routeCount ?? 0)}</td>
        <td class="actions-col"><button class="icon-btn" type="button" data-action="row-menu" data-kind="tenant" data-id="${esc(t.id)}" aria-label="Actions for ${esc(t.name)}" aria-haspopup="menu">${icon('more', 16)}</button></td>
      </tr>`).join('')}</tbody>
    </table></div>`;
  }

  // ---------------------------------------------------------------- routes
  function renderRouteTenantSelect() {
    const sel = document.getElementById('routeTenantSelect');
    if (!sel) return;
    const tenants = state.tenants || [];
    if (!state.loaded) {
      sel.innerHTML = '<option value="all">All tenants</option>';
      sel.value = 'all';
      return;
    }
    if (state.routeTenant !== 'all' && !tenants.some((t) => String(t.id) === String(state.routeTenant))) {
      state.routeTenant = 'all';
    }
    sel.innerHTML = '<option value="all">All tenants</option>' + tenants.map((t) => `<option value="${esc(t.id)}">${esc(t.name)}</option>`).join('');
    sel.value = state.routeTenant;
    if (sel.value !== state.routeTenant) sel.value = 'all';
  }

  function onRouteTenantChange(e) {
    const value = e.target.value || 'all';
    state.routeTenant = value;
    const hash = value === 'all' ? '#/routes' : `#/routes?tenant=${encodeURIComponent(value)}`;
    history.replaceState(null, '', hash);
    renderRoutes();
  }

  function clearRouteFilters() {
    state.routeSearch = '';
    state.routeTenant = 'all';
    const input = document.getElementById('routeSearch');
    if (input) input.value = '';
    history.replaceState(null, '', '#/routes');
    renderRouteTenantSelect();
    renderRoutes();
  }

  function renderRoutes() {
    const root = document.getElementById('routesContent');
    const sub = document.getElementById('routesSub');
    if (!state.loaded) {
      sub.textContent = state.loadError ? '' : 'Loading…';
      root.innerHTML = state.loadError ? errorState(state.loadError) : loadingState();
      return;
    }
    const all = state.routes || [];
    const tenantFilter = state.routeTenant === 'all' ? null : (state.tenants || []).find((t) => String(t.id) === String(state.routeTenant));
    const scoped = tenantFilter ? all.filter((r) => String(r.tenantId) === String(tenantFilter.id)) : all;
    const enabledCount = scoped.filter((r) => r.enabled).length;
    sub.textContent = tenantFilter
      ? `${scoped.length} route${scoped.length === 1 ? '' : 's'} for ${tenantFilter.name} · ${enabledCount} enabled`
      : `${all.length} route${all.length === 1 ? '' : 's'} · ${all.filter((r) => r.enabled).length} enabled`;

    const writer = canWrite();
    const newRouteBtn = writer ? ` <button class="btn btn-primary btn-sm" data-action="new-route" type="button">${icon('add', 14)} New route</button>` : '';

    if (!all.length) {
      root.innerHTML = emptyState('routes', 'No routes yet', 'Add a route to expose a tenant upstream through the gatekeeper.', writer ? `<button class="btn btn-primary btn-sm" data-action="new-route" type="button">${icon('add', 14)} New route</button>` : '');
      return;
    }

    const q = state.routeSearch.trim().toLowerCase();
    const rows = scoped.filter((r) => !q || [r.name, r.path, r.method, r.upstreamUrl, r.tenantName, r.tenantSlug].some((v) => String(v || '').toLowerCase().includes(q)));
    if (!rows.length) {
      const text = q ? `Nothing matches “${esc(state.routeSearch.trim())}”.` : 'This tenant has no routes yet.';
      root.innerHTML = emptyState('routes', 'No matching routes', text, `<button class="btn btn-secondary btn-sm" data-action="clear-route-filters" type="button">Clear filters</button>${newRouteBtn}`);
      return;
    }

    root.innerHTML = `<div class="table-wrap"><table class="table table-routes">
      <thead><tr><th>Route</th><th>Tenant</th><th>Upstream</th><th class="num">Rate limit</th><th>Status</th><th>Version</th><th class="actions-col"></th></tr></thead>
      <tbody>${rows.map((r) => `<tr class="row-click" data-action="open-route" data-id="${esc(r.id)}" tabindex="0">
        <td><div class="route-cell"><span class="method m-${methodClass(r.method)}">${esc((r.method || 'ANY').toUpperCase())}</span><div class="route-cell-main"><div class="route-name">${esc(r.name)}</div><div class="route-path">${esc(r.path)}</div></div></div></td>
        <td><div class="tenant-cell"><span class="cell-avatar">${esc(initial(r.tenantName || r.tenantSlug))}</span><div class="route-cell-main"><div class="route-name">${esc(r.tenantName || '—')}</div><div class="cell-sub mono">${esc(r.tenantSlug || '')}</div></div></div></td>
        <td><span class="upstream" title="${esc(r.upstreamUrl)}">${esc(r.upstreamUrl)}</span></td>
        <td class="num tnum">${esc(r.rateLimitPerMinute)} / min</td>
        <td>${routeStatus(r.enabled)}</td>
        <td><button class="ver-btn" type="button" data-action="history-route" data-id="${esc(r.id)}" title="View version history">v${esc(r.version)}</button></td>
        <td class="actions-col"><button class="icon-btn" type="button" data-action="row-menu" data-kind="route" data-id="${esc(r.id)}" aria-label="Actions for ${esc(r.name)}" aria-haspopup="menu">${icon('more', 16)}</button></td>
      </tr>`).join('')}</tbody>
    </table></div>`;
  }

  // ---------------------------------------------------------------- audit
  function renderAudit() {
    const root = document.getElementById('auditContent');
    const sub = document.getElementById('auditSub');
    if (!state.loaded) {
      sub.textContent = state.loadError ? '' : 'Loading…';
      root.innerHTML = state.loadError ? errorState(state.loadError) : loadingState();
      return;
    }
    const all = state.audit || [];
    sub.textContent = `${all.length} recorded ${all.length === 1 ? 'entry' : 'entries'} · newest first`;
    if (!all.length) {
      root.innerHTML = emptyState('audit', 'No audit entries yet', 'Every create, update, delete, and registration is recorded here.');
      return;
    }
    const q = state.auditSearch.trim().toLowerCase();
    const rows = all.filter((a) => !q || [a.actor, a.action, actionLabel(a.action), a.entityType, `#${a.entityId}`, a.summary, titleCase(String(a.action || '').replace(/_/g, ' '))].some((v) => String(v || '').toLowerCase().includes(q)));
    if (!rows.length) {
      root.innerHTML = emptyState('search', 'No matching entries', `Nothing matches “${esc(state.auditSearch.trim())}”.`, `<button class="btn btn-secondary btn-sm" data-action="clear-audit-search" type="button">Clear search</button>`);
      return;
    }
    root.innerHTML = `<div class="table-wrap"><table class="table table-audit">
      <thead><tr><th>Time</th><th>Actor</th><th>Action</th><th>Entity</th><th>Summary</th></tr></thead>
      <tbody>${rows.map((a) => `<tr>
        <td><span class="tnum" style="white-space:nowrap" title="${esc(fullTime(a.timestamp))}">${esc(timeAgo(a.timestamp))}</span></td>
        <td><span class="actor-cell"><span class="avatar-sm">${esc(initial(a.actor))}</span>${esc(a.actor || 'system')}</span></td>
        <td>${actionTag(a.action)}</td>
        <td><span class="mono">${esc(a.entityType || 'ENTITY')}${a.entityId != null ? ` #${esc(a.entityId)}` : ''}</span></td>
        <td>${esc(a.summary || actionLabel(a.action))}</td>
      </tr>`).join('')}</tbody>
    </table></div>`;
  }

  // ---------------------------------------------------------------- events
  function jsonHighlight(obj) {
    const raw = JSON.stringify(obj, null, 2);
    return raw.replace(/("(?:\\u[a-fA-F0-9]{4}|\\[^u]|[^\\"])*"(?:\s*:)?|\b(?:true|false)\b|\bnull\b|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g, (match) => {
      let cls = 'j-num';
      if (match.startsWith('"')) cls = /:\s*$/.test(match) ? 'j-key' : 'j-str';
      else if (match === 'true' || match === 'false') cls = 'j-bool';
      else if (match === 'null') cls = 'j-null';
      return `<span class="${cls}">${esc(match)}</span>`;
    });
  }

  function eventRow(ev, selected) {
    const meta = [];
    if (ev.tenantSlug) meta.push(`<span class="mono">${esc(ev.tenantSlug)}</span>`);
    if (ev.routeName) meta.push(`<span class="mono">${esc(ev.routeName)}</span>`);
    if (ev.version) meta.push(`v${esc(ev.version)}`);
    if (ev.actor) meta.push(esc(ev.actor));
    return `<button class="event-row${selected ? ' selected' : ''}" type="button" data-action="select-event" data-event-id="${esc(ev.eventId)}" role="option" aria-selected="${selected}">
      <div class="event-top">${actionTag(ev.action)}<span class="event-time" title="${esc(fullTime(ev.timestamp))}">${esc(timeAgo(ev.timestamp))}</span></div>
      <div class="event-detail">${esc(ev.detail || actionLabel(ev.action))}</div>
      ${meta.length ? `<div class="event-meta">${meta.join('<span class="sep">·</span>')}</div>` : ''}
    </button>`;
  }

  function payloadHtml(ev) {
    if (!ev) {
      return `<div class="card"><div class="state compact"><span class="state-icon">${icon('events', 18)}</span><div class="state-title">Select an event</div><div class="state-text">Pick an event from the list to inspect its JSON payload.</div></div></div>`;
    }
    const meta = [
      ['Event ID', ev.eventId || '—', true],
      ['Type', ev.type || '—', true],
      ['Action', ev.action || '—', true],
      ['Tenant', ev.tenantSlug || (ev.tenantId != null ? `#${ev.tenantId}` : '—'), false],
      ['Route', ev.routeName || (ev.routeId != null ? `#${ev.routeId}` : '—'), false],
      ['Version', ev.version ? `v${ev.version}` : '—', false],
      ['Actor', ev.actor || '—', false],
      ['Timestamp', fullTime(ev.timestamp), false],
    ];
    return `<div class="card">
      <div class="card-head"><span class="card-title">Event payload</span><button class="btn btn-secondary btn-sm" type="button" data-action="copy-event-json">${icon('copy', 13)} Copy JSON</button></div>
      <div class="payload-meta">${meta.map(([k, v, mono]) => `<div><div class="payload-meta-label">${esc(k)}</div><div class="payload-meta-value ${mono ? 'mono' : ''}">${esc(v)}</div></div>`).join('')}</div>
      <pre class="json">${jsonHighlight(ev)}</pre>
    </div>`;
  }

  function renderEvents() {
    const root = document.getElementById('eventsContent');
    if (!state.loaded) {
      root.innerHTML = state.loadError ? errorState(state.loadError) : loadingState(4);
      return;
    }
    const kafka = !!(state.stats && state.stats.kafkaEnabled);
    const events = state.events || [];
    if (!events.some((e) => e.eventId === state.selectedEventId)) {
      state.selectedEventId = events.length ? events[0].eventId : null;
    }
    const selected = events.find((e) => e.eventId === state.selectedEventId) || null;
    root.innerHTML = `
      <div class="transport-panel">
        <div class="transport-left">
          <span class="dot ${kafka ? 'dot-ok' : 'dot-off'}"></span>
          <div>
            <div class="transport-title">${kafka ? 'Kafka publishing active' : 'In-memory fallback'}</div>
            <div class="transport-desc">${kafka
              ? 'Every configuration change is published to Kafka and also kept in the recent-events buffer shown here.'
              : 'Broker publishing is disabled, so events are only buffered in memory for this demo. Enable it with <code>KAFKA_ENABLED=true</code> and <code>KAFKA_BOOTSTRAP_SERVERS</code>.'}</div>
          </div>
        </div>
        <div class="transport-topic">Topic <span class="mono">gatekeeper.config-events</span>
          <button class="icon-btn" type="button" data-action="copy-topic" title="Copy topic name" aria-label="Copy topic name">${icon('copy', 14)}</button>
        </div>
      </div>
      <div class="event-layout">
        <div class="card">
          <div class="card-head"><span class="card-title">Recent events</span><span class="cell-sub tnum">${events.length} total</span></div>
          ${events.length
            ? `<div class="event-list" role="listbox" aria-label="Recent events">${events.map((ev) => eventRow(ev, ev.eventId === state.selectedEventId)).join('')}</div>`
            : `<div class="state"><span class="state-icon">${icon('events', 18)}</span><div class="state-title">No events yet</div><div class="state-text">Create or update a tenant or route to publish a configuration event.</div></div>`}
        </div>
        <div class="payload-panel" id="payloadWrap">${payloadHtml(selected)}</div>
      </div>`;
  }

  function selectEvent(id) {
    state.selectedEventId = id;
    document.querySelectorAll('.event-row').forEach((row) => {
      const on = row.dataset.eventId === id;
      row.classList.toggle('selected', on);
      row.setAttribute('aria-selected', String(on));
    });
    const ev = (state.events || []).find((e) => e.eventId === id) || null;
    const wrap = document.getElementById('payloadWrap');
    if (wrap) wrap.innerHTML = payloadHtml(ev);
  }

  // ---------------------------------------------------------------- overlays
  function anyOverlayOpen() {
    return !!(state.modal || state.drawer || state.palette.open || state.sidebarOpen);
  }

  function syncBodyLock() {
    document.body.style.overflow = anyOverlayOpen() ? 'hidden' : '';
  }

  // ---------------------------------------------------------------- drawer
  function openDrawer(type, id, tab = 'config') {
    if (!store.token) return;
    state.drawer = { type, id, tab };
    state.versions = null;
    state.versionsFor = null;
    state.versionsError = '';
    state.versionsLoading = type === 'route' && tab === 'history';
    closeMenu();
    closePalette();
    const root = document.getElementById('drawerRoot');
    root.classList.remove('hidden');
    root.setAttribute('aria-hidden', 'false');
    renderDrawer();
    syncBodyLock();
    const panel = document.getElementById('drawerPanel');
    panel.focus({ preventScroll: true });
    if (type === 'route' && tab === 'history') loadVersions();
  }

  function closeDrawer() {
    state.drawer = null;
    state.versions = null;
    state.versionsFor = null;
    state.versionsLoading = false;
    state.versionsError = '';
    const root = document.getElementById('drawerRoot');
    root.classList.add('hidden');
    root.setAttribute('aria-hidden', 'true');
    const panel = document.getElementById('drawerPanel');
    panel.innerHTML = '';
    panel.classList.remove('wide');
    syncBodyLock();
  }

  function renderDrawer() {
    const d = state.drawer;
    if (!d) return;
    const panel = document.getElementById('drawerPanel');

    if (d.type === 'tenant') {
      const t = (state.tenants || []).find((x) => x.id === d.id);
      if (!t) { closeDrawer(); return; }
      const routes = (state.routes || []).filter((r) => r.tenantId === t.id);
      panel.classList.remove('wide');
      panel.innerHTML = `
        <div class="drawer-head">
          <div class="drawer-head-main">
            <div class="drawer-eyebrow">${icon('tenants', 13)} Tenant <span class="mono">#${esc(t.id)}</span></div>
            <div class="drawer-title">${esc(t.name)}</div>
            <div class="drawer-sub mono">${esc(t.slug)}</div>
          </div>
          <button class="icon-btn" type="button" data-action="close-drawer" aria-label="Close details">${icon('x', 17)}</button>
        </div>
        <div class="drawer-body">
          <div>
            <div class="drawer-section-title">Details</div>
            <dl class="kv">
              <dt>Status</dt><dd>${tenantStatus(t.status)}</dd>
              <dt>Plan</dt><dd>${planTag(t.plan)}</dd>
              <dt>Owner</dt><dd>${esc(t.ownerEmail || '—')}</dd>
              <dt>Routes</dt><dd class="tnum">${routes.length}</dd>
              <dt>Created</dt><dd>${esc(fullTime(t.createdAt))} <span style="color:var(--muted)">· ${esc(timeAgo(t.createdAt))}</span></dd>
              <dt>Updated</dt><dd>${esc(fullTime(t.updatedAt))} <span style="color:var(--muted)">· ${esc(timeAgo(t.updatedAt))}</span></dd>
            </dl>
          </div>
          <div>
            <div class="drawer-section-title">Routes in this tenant</div>
            ${routes.length
              ? `<div class="mini-route-list">${routes.map((r) => `<button class="mini-route" type="button" data-action="open-route" data-id="${esc(r.id)}"><span class="method m-${methodClass(r.method)}">${esc((r.method || 'ANY').toUpperCase())}</span><span class="mini-route-main"><span class="mini-route-name" style="display:block">${esc(r.name)}</span><span class="mini-route-path" style="display:block">${esc(r.path)}</span></span><span class="chevron">${icon('chevronRight', 15)}</span></button>`).join('')}</div>`
              : `<div class="state compact" style="border:1px dashed var(--border);border-radius:8px"><div class="state-text">No routes in this tenant yet.</div>${canWrite() ? `<button class="btn btn-secondary btn-sm" type="button" data-action="new-route" data-tenant-id="${esc(t.id)}">${icon('add', 14)} New route</button>` : ''}</div>`}
          </div>
        </div>
        <div class="drawer-foot">
          ${canDelete() ? `<button class="btn btn-danger-ghost btn-sm" type="button" data-action="delete-tenant" data-id="${esc(t.id)}">${icon('trash', 14)} Delete</button>` : ''}
          <span class="spacer"></span>
          ${canWrite() ? `<button class="btn btn-primary btn-sm" type="button" data-action="edit-tenant" data-id="${esc(t.id)}">${icon('edit', 14)} Edit tenant</button>` : ''}
          <button class="btn ${canWrite() ? 'btn-secondary' : 'btn-primary'} btn-sm" type="button" data-action="view-tenant-routes" data-id="${esc(t.id)}">View routes</button>
        </div>`;
      return;
    }

    const r = (state.routes || []).find((x) => x.id === d.id);
    if (!r) { closeDrawer(); return; }
    const isHistory = d.tab === 'history';
    const verCount = state.versions ? state.versions.length : r.version;
    panel.classList.toggle('wide', isHistory);
    panel.innerHTML = `
      <div class="drawer-head">
        <div class="drawer-head-main">
          <div class="drawer-eyebrow"><span class="method m-${methodClass(r.method)}">${esc((r.method || 'ANY').toUpperCase())}</span> Route <span class="mono">#${esc(r.id)}</span></div>
          <div class="drawer-title">${esc(r.name)}</div>
          <div class="drawer-sub mono">${esc(r.path)}</div>
        </div>
        <button class="icon-btn" type="button" data-action="close-drawer" aria-label="Close details">${icon('x', 17)}</button>
      </div>
      <div class="tabs" role="tablist" aria-label="Route details">
        <button class="tab${isHistory ? '' : ' active'}" type="button" role="tab" aria-selected="${!isHistory}" data-action="drawer-tab" data-tab="config">Configuration</button>
        <button class="tab${isHistory ? ' active' : ''}" type="button" role="tab" aria-selected="${isHistory}" data-action="drawer-tab" data-tab="history">Version history <span class="tab-count">${esc(verCount)}</span></button>
      </div>
      <div class="drawer-body">
        ${isHistory ? historyHtml(r) : routeConfigHtml(r)}
      </div>
      <div class="drawer-foot">
        ${canDelete() ? `<button class="btn btn-danger-ghost btn-sm" type="button" data-action="delete-route" data-id="${esc(r.id)}">${icon('trash', 14)} Delete</button>` : ''}
        <span class="spacer"></span>
        ${canWrite()
          ? `<button class="btn btn-primary btn-sm" type="button" data-action="edit-route" data-id="${esc(r.id)}">${icon('edit', 14)} Edit route</button><button class="btn btn-secondary btn-sm" type="button" data-action="close-drawer">Close</button>`
          : '<button class="btn btn-primary btn-sm" type="button" data-action="close-drawer">Close</button>'}
      </div>`;
  }

  function routeConfigHtml(r) {
    return `
      <dl class="kv">
        <dt>Status</dt><dd>${routeStatus(r.enabled)}</dd>
        <dt>Tenant</dt><dd>${esc(r.tenantName || '—')} <span class="mono" style="color:var(--muted)">${esc(r.tenantSlug || '')}</span></dd>
        <dt>Path</dt><dd class="mono">${esc(r.path)}</dd>
        <dt>Upstream</dt><dd><button class="copy-inline" type="button" data-action="copy" data-copy="${esc(r.upstreamUrl)}" data-copy-label="Upstream URL" title="Copy upstream URL"><span class="mono">${esc(r.upstreamUrl)}</span>${icon('copy', 13)}</button></dd>
        <dt>Rate limit</dt><dd class="tnum">${esc(r.rateLimitPerMinute)} requests / min</dd>
        <dt>Version</dt><dd>v${esc(r.version)}</dd>
        <dt>Created</dt><dd>${esc(fullTime(r.createdAt))} <span style="color:var(--muted)">· ${esc(timeAgo(r.createdAt))}</span></dd>
        <dt>Updated</dt><dd>${esc(fullTime(r.updatedAt))} <span style="color:var(--muted)">· ${esc(timeAgo(r.updatedAt))}</span></dd>
      </dl>
      <div class="env-note">${icon('info', 15)}<div>Each edit creates a new version, writes an audit entry, and publishes a configuration event. Open <strong>Version history</strong> to compare changes.</div></div>`;
  }

  function historyHtml(r) {
    if (state.versionsLoading) {
      return '<div class="state compact"><span class="state-icon">' + icon('history', 18) + '</span><div class="state-text">Loading version history…</div></div>';
    }
    if (state.versionsError) {
      return `<div class="state error compact"><span class="state-icon">${icon('alert', 18)}</span><div class="state-title">Couldn't load versions</div><div class="state-text">${esc(state.versionsError)}</div><button class="btn btn-secondary btn-sm" type="button" data-action="reload-versions">Try again</button></div>`;
    }
    const versions = Array.isArray(state.versions) ? state.versions : [];
    if (!versions.length) {
      return '<div class="state compact"><div class="state-text">No versions recorded.</div></div>';
    }
    const sorted = [...versions].sort((a, b) => b.versionNumber - a.versionNumber);
    return `<div class="timeline">${sorted.map((v, i) => versionItem(r, v, sorted[i + 1] || null)).join('')}</div>`;
  }

  function versionItem(route, v, prev) {
    const current = v.versionNumber === route.version;
    const fields = [['Name', 'name'], ['Path', 'path'], ['Method', 'method'], ['Upstream', 'upstreamUrl'], ['Rate limit', 'rateLimitPerMinute'], ['Status', 'enabled']];
    const fmt = (key, val) => (key === 'enabled' ? (val ? 'Enabled' : 'Disabled') : String(val));
    const diffs = [];
    if (prev) {
      for (const [label, key] of fields) {
        if (v[key] !== prev[key]) {
          diffs.push(`<div class="diff-row"><span class="diff-field">${label}</span><span class="diff-vals"><span class="diff-old">${esc(fmt(key, prev[key]))}</span><span class="diff-arrow">→</span><span class="diff-new">${esc(fmt(key, v[key]))}</span></span></div>`);
        }
      }
    }
    const snapshot = JSON.stringify({
      name: v.name, path: v.path, method: v.method, upstreamUrl: v.upstreamUrl,
      rateLimitPerMinute: v.rateLimitPerMinute, enabled: v.enabled,
    }, null, 2);
    const body = prev
      ? (diffs.length ? `<div class="diff-list">${diffs.join('')}</div>` : '<div class="diff-list"><div class="diff-row"><span class="diff-field">Changes</span><span class="diff-vals"><span class="diff-new" style="font-weight:400">Saved without changing any fields</span></span></div></div>')
      : '<div class="diff-list"><div class="diff-row"><span class="diff-field">Origin</span><span class="diff-vals"><span class="diff-new" style="font-weight:400">Initial configuration snapshot</span></span></div></div>';
    return `<div class="tl-item${current ? ' current' : ''}">
      <div class="tl-rail"><span class="tl-dot"></span><span class="tl-line"></span></div>
      <div class="tl-card">
        <div class="tl-head"><span class="tl-ver">v${esc(v.versionNumber)}</span>${current ? '<span class="tag tag-accent">Current</span>' : ''}</div>
        <div class="tl-summary">${esc(v.changeSummary || (prev ? 'Updated configuration' : 'Initial configuration'))}</div>
        <div class="tl-meta"><span>${esc(v.changedBy || 'system')}</span><span>${esc(timeAgo(v.createdAt))}</span><span>${esc(fullTime(v.createdAt))}</span></div>
        ${body}
        <details class="tl-snapshot"><summary>View snapshot</summary><pre>${esc(snapshot)}</pre></details>
      </div>
    </div>`;
  }

  async function loadVersions() {
    const d = state.drawer;
    if (!d || d.type !== 'route') return;
    const id = d.id;
    state.versionsFor = id;
    state.versions = null;
    state.versionsLoading = true;
    state.versionsError = '';
    renderDrawer();
    try {
      const versions = await api(`/api/routes/${id}/versions`);
      if (!state.drawer || state.drawer.type !== 'route' || state.drawer.id !== id) return;
      state.versions = Array.isArray(versions) ? versions : [];
      state.versionsLoading = false;
    } catch (err) {
      if (!state.drawer || state.drawer.type !== 'route' || state.drawer.id !== id) return;
      state.versionsLoading = false;
      if (!store.token) return;
      state.versionsError = (err && err.message) || 'Could not load version history.';
    }
    if (state.drawer && state.drawer.type === 'route' && state.drawer.id === id && state.drawer.tab === 'history') renderDrawer();
  }

  // ---------------------------------------------------------------- modal
  function setModal(html) {
    closeMenu();
    const root = document.getElementById('modalRoot');
    document.getElementById('modalBox').innerHTML = html;
    root.classList.remove('hidden');
    root.setAttribute('aria-hidden', 'false');
    syncBodyLock();
  }

  function focusModal() {
    const box = document.getElementById('modalBox');
    const target = box.querySelector('[data-autofocus]') || box.querySelector('button, input, select');
    if (target) target.focus();
  }

  function closeModal() {
    state.modal = null;
    const root = document.getElementById('modalRoot');
    root.classList.add('hidden');
    root.setAttribute('aria-hidden', 'true');
    document.getElementById('modalBox').innerHTML = '';
    syncBodyLock();
  }

  function setSubmitting(btn, busy, label) {
    if (!btn) return;
    if (busy) {
      if (!btn.dataset.label) btn.dataset.label = btn.textContent;
      btn.disabled = true;
      btn.textContent = label || 'Working…';
    } else {
      btn.disabled = false;
      btn.textContent = btn.dataset.label || btn.textContent;
    }
  }

  const val = (id) => {
    const el = document.getElementById(id);
    return el ? el.value.trim() : '';
  };

  function openConfirm({ title, message, confirmLabel = 'Confirm', onConfirm }) {
    state.modal = { type: 'confirm', onConfirm };
    setModal(`
      <div class="modal-head">
        <div><div class="modal-title">${esc(title)}</div></div>
        <button class="icon-btn" type="button" data-action="close-modal" aria-label="Close dialog">${icon('x', 17)}</button>
      </div>
      <div class="modal-body">
        <p class="confirm-copy">${message}</p>
        <p id="modalError" class="form-error" role="alert"></p>
      </div>
      <div class="modal-foot">
        <button class="btn btn-secondary" type="button" data-action="close-modal">Cancel</button>
        <button class="btn btn-danger" type="button" id="confirmBtn" data-autofocus>${esc(confirmLabel)}</button>
      </div>`);
    document.getElementById('confirmBtn').addEventListener('click', confirmSubmit);
    focusModal();
  }

  async function confirmSubmit() {
    const modal = state.modal;
    if (!modal || modal.type !== 'confirm' || state.submitting) return;
    const btn = document.getElementById('confirmBtn');
    state.submitting = true;
    setSubmitting(btn, true, 'Working…');
    try {
      await modal.onConfirm();
      state.submitting = false;
      closeModal();
      await loadAll({ silent: true });
    } catch (err) {
      state.submitting = false;
      setSubmitting(btn, false);
      const errEl = document.getElementById('modalError');
      if (errEl && store.token) errEl.textContent = (err && err.message) || 'Something went wrong.';
    }
  }

  function askDeleteTenant(id) {
    const t = (state.tenants || []).find((x) => x.id === id);
    if (!t) return;
    const routeCount = (state.routes || []).filter((r) => r.tenantId === id).length;
    openConfirm({
      title: `Delete ${t.name}?`,
      message: `This permanently removes the tenant <strong>${esc(t.name)}</strong>${routeCount ? ` and its <strong>${routeCount} route${routeCount === 1 ? '' : 's'}</strong>` : ''}, including version history. This can’t be undone.`,
      confirmLabel: 'Delete tenant',
      onConfirm: async () => {
        await api(`/api/tenants/${id}`, { method: 'DELETE' });
        if (state.drawer && state.drawer.type === 'tenant' && state.drawer.id === id) closeDrawer();
        toast('Tenant deleted');
      },
    });
  }

  function askDeleteRoute(id) {
    const r = (state.routes || []).find((x) => x.id === id);
    if (!r) return;
    openConfirm({
      title: 'Delete route?',
      message: `This permanently removes <strong>${esc(r.method)} ${esc(r.path)}</strong> from <strong>${esc(r.tenantName || r.tenantSlug || 'tenant')}</strong>, including its version history. This can’t be undone.`,
      confirmLabel: 'Delete route',
      onConfirm: async () => {
        await api(`/api/routes/${id}`, { method: 'DELETE' });
        if (state.drawer && state.drawer.type === 'route' && state.drawer.id === id) closeDrawer();
        toast('Route deleted');
      },
    });
  }

  function openTenantModal(tenant = null) {
    if (!canWrite()) return;
    closeMenu();
    const editing = !!tenant;
    state.modal = { type: 'tenant', id: editing ? tenant.id : null };
    const plans = ['FREE', 'GROWTH', 'ENTERPRISE'];
    const statuses = ['ACTIVE', 'SUSPENDED'];
    const currentPlan = String((tenant && tenant.plan) || 'FREE').toUpperCase();
    const currentStatus = String((tenant && tenant.status) || 'ACTIVE').toUpperCase();
    setModal(`
      <div class="modal-head">
        <div>
          <div class="modal-title">${editing ? 'Edit tenant' : 'New tenant'}</div>
          <div class="modal-sub">${editing ? 'Update ownership, plan, or status. Clear the slug field to keep it unchanged.' : 'A tenant groups routes and rate limits for one API consumer.'}</div>
        </div>
        <button class="icon-btn" type="button" data-action="close-modal" aria-label="Close dialog">${icon('x', 17)}</button>
      </div>
      <form id="tenantForm" novalidate>
        <div class="modal-body">
          <div class="form-grid">
            <div class="field span-2"><label for="tName">Name <span class="req">*</span></label><input id="tName" class="input" type="text" value="${esc(tenant ? tenant.name : '')}" placeholder="Acme Payments" autocomplete="off" data-autofocus /></div>
            <div class="field"><label for="tSlug">Slug ${editing ? '' : '<span class="req">optional</span>'}</label><input id="tSlug" class="input mono" type="text" value="${esc(tenant ? tenant.slug : '')}" placeholder="auto from name" autocomplete="off" spellcheck="false" /><span class="hint">Used in events and routing keys.</span></div>
            <div class="field"><label for="tOwner">Owner email ${editing ? '' : '<span class="req">*</span>'}</label><input id="tOwner" class="input" type="email" value="${esc(tenant ? tenant.ownerEmail : '')}" placeholder="ops@acme.io" autocomplete="off" spellcheck="false" /></div>
            <div class="field"><label for="tPlan">Plan</label><select id="tPlan" class="select">${plans.map((p) => `<option value="${p}" ${currentPlan === p ? 'selected' : ''}>${titleCase(p)}</option>`).join('')}</select></div>
            <div class="field"><label for="tStatus">Status</label><select id="tStatus" class="select">${statuses.map((s) => `<option value="${s}" ${currentStatus === s ? 'selected' : ''}>${titleCase(s)}</option>`).join('')}</select></div>
          </div>
          <p id="modalError" class="form-error" role="alert"></p>
        </div>
        <div class="modal-foot">
          <button class="btn btn-secondary" type="button" data-action="close-modal">Cancel</button>
          <button class="btn btn-primary" type="submit" id="modalSubmit">${editing ? 'Save changes' : 'Create tenant'}</button>
        </div>
      </form>`);
    document.getElementById('tenantForm').addEventListener('submit', submitTenantForm);
    focusModal();
  }

  async function submitTenantForm(e) {
    e.preventDefault();
    if (state.submitting) return;
    const modal = state.modal;
    if (!modal || modal.type !== 'tenant') return;
    const editing = modal.id != null;
    const errEl = document.getElementById('modalError');
    const fail = (msg, focusId) => {
      if (errEl) errEl.textContent = msg;
      const f = focusId && document.getElementById(focusId);
      if (f) f.focus();
    };
    const name = val('tName');
    const slug = val('tSlug');
    const ownerEmail = val('tOwner');
    const plan = val('tPlan') || 'FREE';
    const status = val('tStatus') || 'ACTIVE';
    if (!name) return fail('Name is required.', 'tName');
    if (!editing && !ownerEmail) return fail('Owner email is required.', 'tOwner');
    if (ownerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ownerEmail)) return fail('Enter a valid owner email address.', 'tOwner');

    const payload = { name, ownerEmail: ownerEmail || null, plan, status };
    if (slug) payload.slug = slug;
    const btn = document.getElementById('modalSubmit');
    state.submitting = true;
    setSubmitting(btn, true, editing ? 'Saving…' : 'Creating…');
    try {
      if (editing) await api(`/api/tenants/${modal.id}`, { method: 'PUT', body: payload });
      else await api('/api/tenants', { method: 'POST', body: payload });
      state.submitting = false;
      closeModal();
      toast(editing ? 'Tenant updated' : 'Tenant created');
      await loadAll({ silent: true });
    } catch (err) {
      state.submitting = false;
      setSubmitting(btn, false);
      const el = document.getElementById('modalError');
      if (el && store.token) el.textContent = (err && err.message) || 'Something went wrong.';
    }
  }

  function startNewRoute(presetTenantId = null) {
    if (!canWrite()) return;
    if (!(state.tenants || []).length) {
      toast('Create a tenant before adding routes.', 'error');
      go('#/tenants');
      return;
    }
    openRouteModal(null, presetTenantId);
  }

  function openRouteModal(route = null, presetTenantId = null) {
    if (!canWrite()) return;
    closeMenu();
    const editing = !!route;
    const tenants = state.tenants || [];
    const methods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];
    let selectedTenantId = null;
    if (editing) selectedTenantId = route.tenantId;
    else if (presetTenantId != null) selectedTenantId = presetTenantId;
    else if (state.routeTenant !== 'all') selectedTenantId = Number(state.routeTenant);
    else if (tenants.length === 1) selectedTenantId = tenants[0].id;
    state.modal = { type: 'route', id: editing ? route.id : null };
    const currentMethod = String((route && route.method) || 'GET').toUpperCase();
    setModal(`
      <div class="modal-head">
        <div>
          <div class="modal-title">${editing ? 'Edit route' : 'New route'}</div>
          <div class="modal-sub">${editing ? `Saving creates version ${route.version + 1} and records the change in the audit log.` : 'Map a method and path to a tenant upstream with its own rate limit.'}</div>
        </div>
        <button class="icon-btn" type="button" data-action="close-modal" aria-label="Close dialog">${icon('x', 17)}</button>
      </div>
      <form id="routeForm" novalidate>
        <div class="modal-body">
          <div class="form-grid">
            <div class="field span-2">
              <label for="rTenant">Tenant <span class="req">*</span></label>
              <select id="rTenant" class="select" ${editing ? 'disabled' : ''} ${editing ? '' : 'data-autofocus'}>
                ${editing ? '' : '<option value="">Select a tenant</option>'}
                ${tenants.map((t) => `<option value="${esc(t.id)}" ${selectedTenantId != null && String(t.id) === String(selectedTenantId) ? 'selected' : ''}>${esc(t.name)} (${esc(t.slug)})</option>`).join('')}
              </select>
              ${editing ? '<span class="hint">A route stays in its tenant after creation.</span>' : ''}
            </div>
            <div class="field"><label for="rName">Name <span class="req">*</span></label><input id="rName" class="input" type="text" value="${esc(route ? route.name : '')}" placeholder="List payments" autocomplete="off" ${editing ? 'data-autofocus' : ''} /></div>
            <div class="field"><label for="rMethod">Method <span class="req">*</span></label><select id="rMethod" class="select">${methods.map((m) => `<option value="${m}" ${currentMethod === m ? 'selected' : ''}>${m}</option>`).join('')}</select></div>
            <div class="field span-2"><label for="rPath">Path <span class="req">*</span></label><input id="rPath" class="input mono" type="text" value="${esc(route ? route.path : '')}" placeholder="/v1/payments" autocomplete="off" spellcheck="false" /><span class="hint">Must start with / and be unique per tenant and method.</span></div>
            <div class="field span-2"><label for="rUpstream">Upstream URL <span class="req">*</span></label><input id="rUpstream" class="input mono" type="text" value="${esc(route ? route.upstreamUrl : '')}" placeholder="https://api.acme.io" autocomplete="off" spellcheck="false" inputmode="url" /><span class="hint">Must start with http:// or https://</span></div>
            <div class="field"><label for="rRate">Rate limit <span class="req">*</span></label><div class="input-suffix"><input id="rRate" class="input tnum" type="number" min="1" max="100000" step="1" value="${esc(route ? route.rateLimitPerMinute : 60)}" inputmode="numeric" /><span class="suffix">/ min</span></div></div>
            <div class="field"><label for="rEnabled">Status</label><div class="form-row" style="padding:0;height:34px"><span class="row-text"><span style="display:inline;font-size:13px;color:var(--ink)" id="rEnabledLabel">${!route || route.enabled ? 'Enabled' : 'Disabled'}</span></span><label class="switch"><input id="rEnabled" type="checkbox" ${!route || route.enabled ? 'checked' : ''} /><span class="switch-track"></span></label></div></div>
            ${editing ? '<div class="field span-2"><label for="rSummary">Change summary</label><input id="rSummary" class="input" type="text" placeholder="e.g. Raise rate limit for launch" autocomplete="off" maxlength="200" /><span class="hint">Recorded with the new version and written to the audit log.</span></div>' : ''}
          </div>
          <p id="modalError" class="form-error" role="alert"></p>
        </div>
        <div class="modal-foot">
          <button class="btn btn-secondary" type="button" data-action="close-modal">Cancel</button>
          <button class="btn btn-primary" type="submit" id="modalSubmit">${editing ? 'Save new version' : 'Create route'}</button>
        </div>
      </form>`);
    document.getElementById('routeForm').addEventListener('submit', submitRouteForm);
    const enabled = document.getElementById('rEnabled');
    enabled.addEventListener('change', () => {
      document.getElementById('rEnabledLabel').textContent = enabled.checked ? 'Enabled' : 'Disabled';
    });
    focusModal();
  }

  async function submitRouteForm(e) {
    e.preventDefault();
    if (state.submitting) return;
    const modal = state.modal;
    if (!modal || modal.type !== 'route') return;
    const editing = modal.id != null;
    const errEl = document.getElementById('modalError');
    const fail = (msg, focusId) => {
      if (errEl) errEl.textContent = msg;
      const f = focusId && document.getElementById(focusId);
      if (f) f.focus();
    };
    const tenantId = editing ? null : val('rTenant');
    const name = val('rName');
    const method = val('rMethod') || 'GET';
    const path = val('rPath');
    const upstreamUrl = val('rUpstream');
    const rateRaw = val('rRate');
    if (!editing && !tenantId) return fail('Select a tenant.', 'rTenant');
    if (!name) return fail('Name is required.', 'rName');
    if (!path) return fail('Path is required.', 'rPath');
    if (!path.startsWith('/')) return fail("Path must start with '/'.", 'rPath');
    if (/\s/.test(path)) return fail('Path must not contain spaces.', 'rPath');
    if (!upstreamUrl) return fail('Upstream URL is required.', 'rUpstream');
    if (!/^https?:\/\//i.test(upstreamUrl)) return fail('Upstream URL must start with http:// or https://', 'rUpstream');
    const rate = Number(rateRaw);
    if (!Number.isInteger(rate) || rate < 1 || rate > 100000) return fail('Rate limit must be a whole number between 1 and 100000.', 'rRate');
    const enabled = document.getElementById('rEnabled');
    const payload = {
      name,
      method,
      path,
      upstreamUrl,
      rateLimitPerMinute: rate,
      enabled: enabled ? enabled.checked : true,
      changeSummary: editing ? (val('rSummary') || null) : null,
    };
    const btn = document.getElementById('modalSubmit');
    state.submitting = true;
    setSubmitting(btn, true, editing ? 'Saving…' : 'Creating…');
    try {
      if (editing) await api(`/api/routes/${modal.id}`, { method: 'PUT', body: payload });
      else await api(`/api/tenants/${tenantId}/routes`, { method: 'POST', body: payload });
      state.submitting = false;
      closeModal();
      toast(editing ? 'Route updated · new version saved' : 'Route created');
      await loadAll({ silent: true });
    } catch (err) {
      state.submitting = false;
      setSubmitting(btn, false);
      const el = document.getElementById('modalError');
      if (el && store.token) el.textContent = (err && err.message) || 'Something went wrong.';
    }
  }

  // ---------------------------------------------------------------- row menu
  function menuItem(action, label, ic, id, danger = false) {
    return `<button class="menu-item${danger ? ' danger' : ''}" type="button" role="menuitem" data-action="${action}" data-id="${esc(id)}">${icon(ic, 14)} ${esc(label)}</button>`;
  }

  function openMenu(anchor, kind, id) {
    closeMenu();
    const menu = document.getElementById('menuRoot');
    let html = '';
    if (kind === 'tenant') {
      html += menuItem('open-tenant', 'View details', 'eye', id);
      html += menuItem('view-tenant-routes', 'View routes', 'routes', id);
      if (canWrite()) html += menuItem('edit-tenant', 'Edit tenant', 'edit', id);
      if (canDelete()) html += `<div class="menu-sep"></div>${menuItem('delete-tenant', 'Delete tenant', 'trash', id, true)}`;
    } else {
      html += menuItem('open-route', 'View details', 'eye', id);
      html += menuItem('history-route', 'Version history', 'history', id);
      if (canWrite()) html += menuItem('edit-route', 'Edit route', 'edit', id);
      if (canDelete()) html += `<div class="menu-sep"></div>${menuItem('delete-route', 'Delete route', 'trash', id, true)}`;
    }
    menu.innerHTML = html;
    menu.classList.remove('hidden');
    state.menu = { kind, id };
    const r = anchor.getBoundingClientRect();
    const mw = menu.offsetWidth;
    const mh = menu.offsetHeight;
    let left = Math.min(r.right - mw, window.innerWidth - mw - 8);
    left = Math.max(8, left);
    let top = r.bottom + 4;
    if (top + mh > window.innerHeight - 8) top = Math.max(8, r.top - mh - 4);
    menu.style.left = `${Math.round(left)}px`;
    menu.style.top = `${Math.round(top)}px`;
    const first = menu.querySelector('.menu-item');
    if (first) first.focus();
  }

  function closeMenu() {
    const menu = document.getElementById('menuRoot');
    if (!state.menu && menu.classList.contains('hidden')) return;
    state.menu = null;
    menu.classList.add('hidden');
    menu.innerHTML = '';
    menu.style.left = '';
    menu.style.top = '';
  }

  // ---------------------------------------------------------------- palette
  function paletteItems() {
    const items = [];
    const add = (group, title, ic, run, meta = '', hint = '') => {
      items.push({ group, title, icon: ic, run, meta, hay: `${group} ${title} ${meta} ${hint}`.toLowerCase() });
    };
    add('Navigation', 'Overview', 'overview', () => go('#/overview'));
    add('Navigation', 'Tenants', 'tenants', () => go('#/tenants'), String((state.tenants || []).length));
    add('Navigation', 'Routes', 'routes', () => go('#/routes'), String((state.routes || []).length));
    add('Navigation', 'Audit log', 'audit', () => go('#/audit'), String((state.audit || []).length));
    add('Navigation', 'Event stream', 'events', () => go('#/events'), String((state.events || []).length));
    if (canWrite()) {
      add('Actions', 'New tenant', 'add', () => openTenantModal(), '', 'create tenant');
      add('Actions', 'New route', 'add', () => startNewRoute(), '', 'create route');
    }
    add('Actions', 'Refresh data', 'refresh', manualRefresh, '', 'reload');
    add('Actions', 'Sign out', 'logout', () => logout(), '', 'log out');
    for (const t of (state.tenants || [])) {
      add('Tenants', t.name, 'tenants', () => { go('#/tenants'); openDrawer('tenant', t.id); }, t.slug, [t.slug, t.plan, t.status, t.ownerEmail].join(' '));
    }
    for (const r of (state.routes || [])) {
      add('Routes', `${r.method} ${r.name}`, 'routes', () => { go('#/routes'); openDrawer('route', r.id); }, r.tenantSlug || '', [r.name, r.path, r.method, r.tenantName, r.tenantSlug, r.upstreamUrl].join(' '));
    }
    return items;
  }

  function openPalette() {
    if (!store.token || state.palette.open || state.modal) return;
    closeMenu();
    state.palette.open = true;
    const root = document.getElementById('paletteRoot');
    root.classList.remove('hidden');
    root.setAttribute('aria-hidden', 'false');
    const input = document.getElementById('paletteInput');
    input.value = '';
    renderPalette(true);
    syncBodyLock();
    input.focus();
  }

  function closePalette() {
    if (!state.palette.open) return;
    state.palette.open = false;
    state.palette.items = [];
    state.palette.index = 0;
    const root = document.getElementById('paletteRoot');
    root.classList.add('hidden');
    root.setAttribute('aria-hidden', 'true');
    syncBodyLock();
  }

  function renderPalette(resetIndex = false) {
    const input = document.getElementById('paletteInput');
    const list = document.getElementById('paletteList');
    const tokens = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const all = paletteItems();
    const filtered = tokens.length ? all.filter((it) => tokens.every((tok) => it.hay.includes(tok))) : all;
    const items = filtered.slice(0, 40);
    state.palette.items = items;
    if (resetIndex) state.palette.index = 0;
    if (state.palette.index >= items.length) state.palette.index = Math.max(0, items.length - 1);
    if (!items.length) {
      list.innerHTML = `<div class="palette-empty">No results for “${esc(input.value.trim())}”.</div>`;
      return;
    }
    let html = '';
    let lastGroup = '';
    items.forEach((it, i) => {
      if (it.group !== lastGroup) {
        html += `<div class="palette-group-label">${esc(it.group)}</div>`;
        lastGroup = it.group;
      }
      const active = i === state.palette.index;
      html += `<button class="palette-item${active ? ' active' : ''}" type="button" role="option" aria-selected="${active}" data-action="palette-run" data-index="${i}">${icon(it.icon, 15)}<span class="palette-item-title">${esc(it.title)}</span>${it.meta ? `<span class="palette-item-meta">${esc(it.meta)}</span>` : ''}</button>`;
    });
    list.innerHTML = html;
    list.scrollTop = 0;
  }

  function updatePaletteActive(scroll = false) {
    const list = document.getElementById('paletteList');
    let activeEl = null;
    list.querySelectorAll('.palette-item').forEach((el) => {
      const active = Number(el.dataset.index) === state.palette.index;
      el.classList.toggle('active', active);
      el.setAttribute('aria-selected', String(active));
      if (active) activeEl = el;
    });
    if (scroll && activeEl) activeEl.scrollIntoView({ block: 'nearest' });
  }

  function movePalette(delta) {
    const count = state.palette.items.length;
    if (!count) return;
    state.palette.index = (state.palette.index + delta + count) % count;
    updatePaletteActive(true);
  }

  function runPaletteIndex(i) {
    const it = state.palette.items[i];
    if (!it) return;
    closePalette();
    it.run();
  }

  function onPaletteHover(e) {
    const btn = e.target.closest('.palette-item');
    if (!btn) return;
    const idx = Number(btn.dataset.index);
    if (Number.isNaN(idx) || idx === state.palette.index) return;
    state.palette.index = idx;
    updatePaletteActive(false);
  }

  // ---------------------------------------------------------------- sidebar
  function openSidebar() {
    if (state.sidebarOpen) return;
    state.sidebarOpen = true;
    document.getElementById('sidebar').classList.add('open');
    document.getElementById('sidebarBackdrop').classList.add('show');
    syncBodyLock();
  }

  function closeSidebar() {
    if (!state.sidebarOpen) return;
    state.sidebarOpen = false;
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebarBackdrop').classList.remove('show');
    syncBodyLock();
  }

  // ---------------------------------------------------------------- keyboard
  function trapFocus(e) {
    const root = state.palette.open
      ? document.querySelector('.palette-panel')
      : state.modal
        ? document.getElementById('modalBox')
        : document.getElementById('drawerPanel');
    if (!root) return;
    const nodes = Array.from(root.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'))
      .filter((el) => el.offsetParent !== null);
    if (!nodes.length) {
      e.preventDefault();
      root.focus();
      return;
    }
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    const active = document.activeElement;
    if (!root.contains(active)) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
      return;
    }
    if (e.shiftKey && active === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function onKeyDown(e) {
    const key = e.key;
    const target = e.target;
    const mod = e.metaKey || e.ctrlKey;
    const typing = !!(target && target.tagName && (
      target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable));

    if (mod && !e.altKey && key.toLowerCase() === 'k') {
      if (!store.token) return;
      e.preventDefault();
      if (state.palette.open) closePalette();
      else if (!state.modal) openPalette();
      return;
    }

    if (key === 'Escape') {
      if (state.palette.open) { e.preventDefault(); closePalette(); }
      else if (state.menu) { e.preventDefault(); closeMenu(); }
      else if (state.modal) { if (!state.submitting) { e.preventDefault(); closeModal(); } }
      else if (state.drawer) { e.preventDefault(); closeDrawer(); }
      else if (state.sidebarOpen) { e.preventDefault(); closeSidebar(); }
      return;
    }

    if (key === 'Tab' && (state.palette.open || state.modal || state.drawer)) {
      trapFocus(e);
      if (e.defaultPrevented) return;
    }

    if (state.palette.open) {
      if (key === 'ArrowDown') { e.preventDefault(); movePalette(1); return; }
      if (key === 'ArrowUp') { e.preventDefault(); movePalette(-1); return; }
      if (key === 'Enter' && target && target.id === 'paletteInput') {
        e.preventDefault();
        runPaletteIndex(state.palette.index);
      }
      return;
    }

    if (state.menu) {
      if (key === 'ArrowDown' || key === 'ArrowUp') {
        const items = Array.from(document.querySelectorAll('#menuRoot .menu-item:not(:disabled)'));
        if (items.length) {
          e.preventDefault();
          const idx = items.indexOf(document.activeElement);
          const next = key === 'ArrowDown' ? (idx + 1) % items.length : (idx - 1 + items.length) % items.length;
          items[next].focus();
        }
        return;
      }
    }

    if (!typing && (key === 'Enter' || key === ' ') && target && target.matches && target.matches('tr.row-click')) {
      e.preventDefault();
      target.click();
      return;
    }

    if (key === '/' && !typing && !state.modal && !state.drawer && !state.sidebarOpen) {
      const map = { tenants: 'tenantSearch', routes: 'routeSearch', audit: 'auditSearch' };
      const id = map[state.view];
      if (id) {
        const el = document.getElementById(id);
        if (el && el.offsetParent !== null) {
          e.preventDefault();
          el.focus();
          el.select();
          return;
        }
      }
      if (store.token) {
        e.preventDefault();
        openPalette();
      }
    }
  }

  // ---------------------------------------------------------------- actions
  function handleAction(action, el, id) {
    switch (action) {
      case 'refresh':
        manualRefresh();
        break;
      case 'new-tenant':
        openTenantModal();
        break;
      case 'new-route':
        startNewRoute(el.dataset.tenantId ? Number(el.dataset.tenantId) : null);
        break;
      case 'edit-tenant': {
        const t = (state.tenants || []).find((x) => x.id === id);
        if (t) openTenantModal(t);
        break;
      }
      case 'edit-route': {
        const r = (state.routes || []).find((x) => x.id === id);
        if (r) openRouteModal(r);
        break;
      }
      case 'delete-tenant':
        askDeleteTenant(id);
        break;
      case 'delete-route':
        askDeleteRoute(id);
        break;
      case 'open-tenant':
        openDrawer('tenant', id);
        break;
      case 'open-route':
        openDrawer('route', id);
        break;
      case 'history-route':
        openDrawer('route', id, 'history');
        break;
      case 'view-tenant-routes': {
        closeMenu();
        if (state.drawer) closeDrawer();
        state.routeSearch = '';
        const input = document.getElementById('routeSearch');
        if (input) input.value = '';
        go(`#/routes?tenant=${encodeURIComponent(id)}`);
        break;
      }
      case 'drawer-tab': {
        const d = state.drawer;
        if (!d || d.type !== 'route') break;
        const tab = el.dataset.tab === 'history' ? 'history' : 'config';
        d.tab = tab;
        renderDrawer();
        const tabBtn = document.querySelector(`#drawerPanel .tab[data-tab="${tab}"]`);
        if (tabBtn) tabBtn.focus();
        if (tab === 'history' && state.versionsFor !== d.id) loadVersions();
        break;
      }
      case 'reload-versions':
        state.versionsFor = null;
        loadVersions();
        break;
      case 'close-drawer':
        closeDrawer();
        break;
      case 'close-modal':
        if (!state.submitting) closeModal();
        break;
      case 'close-palette':
        closePalette();
        break;
      case 'copy':
        copyText(el.dataset.copy || '', el.dataset.copyLabel || 'Value');
        break;
      case 'copy-topic':
        copyText('gatekeeper.config-events', 'Topic');
        break;
      case 'copy-event-json': {
        const ev = (state.events || []).find((x) => x.eventId === state.selectedEventId);
        if (ev) copyText(JSON.stringify(ev, null, 2), 'Event JSON');
        break;
      }
      case 'select-event':
        selectEvent(el.dataset.eventId);
        break;
      case 'row-menu':
        openMenu(el, el.dataset.kind === 'tenant' ? 'tenant' : 'route', id);
        break;
      case 'palette-run':
        runPaletteIndex(Number(el.dataset.index));
        break;
      case 'clear-tenant-search': {
        state.tenantSearch = '';
        const input = document.getElementById('tenantSearch');
        if (input) { input.value = ''; input.focus(); }
        renderTenants();
        break;
      }
      case 'clear-audit-search': {
        state.auditSearch = '';
        const input = document.getElementById('auditSearch');
        if (input) { input.value = ''; input.focus(); }
        renderAudit();
        break;
      }
      case 'clear-route-filters':
        clearRouteFilters();
        break;
      default:
        break;
    }
  }

  function onDocumentClick(e) {
    const actionEl = e.target.closest('[data-action]');
    if (state.menu && !e.target.closest('#menuRoot')) {
      closeMenu();
      if (!actionEl || actionEl.dataset.action !== 'row-menu') {
        // fall through: the click may still target content behind the menu
      }
    }
    if (!actionEl) return;
    const action = actionEl.dataset.action;
    const id = actionEl.dataset.id != null && actionEl.dataset.id !== '' ? Number(actionEl.dataset.id) : null;
    handleAction(action, actionEl, id);
  }

  // ---------------------------------------------------------------- auth
  function clearSession() {
    store.token = null;
    store.user = null;
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    } catch (_) { /* ignore */ }
  }

  function showLogin() {
    document.getElementById('appView').classList.add('hidden');
    document.getElementById('loginView').classList.remove('hidden');
    document.getElementById('loginPass').value = '';
    document.getElementById('loginError').textContent = '';
    document.body.style.overflow = '';
    setTimeout(() => {
      const el = document.getElementById('loginUser');
      if (el && el.offsetParent !== null) el.focus();
    }, 30);
  }

  function logout(silent = false) {
    clearSession();
    closeModal();
    closeDrawer();
    closePalette();
    closeMenu();
    closeSidebar();
    resetState();
    if (location.hash) history.replaceState(null, '', location.pathname);
    document.title = 'Gatekeeper — API Management';
    showLogin();
    if (!silent) toast('Signed out');
  }

  function enterApp() {
    document.getElementById('loginView').classList.add('hidden');
    document.getElementById('appView').classList.remove('hidden');
    renderChrome();
    applyRoute();
    loadAll();
  }

  async function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('loginUser').value.trim();
    const password = document.getElementById('loginPass').value;
    const errEl = document.getElementById('loginError');
    const btn = document.getElementById('loginBtn');
    errEl.textContent = '';
    if (!username || !password) {
      errEl.textContent = 'Enter your username and password.';
      return;
    }
    btn.disabled = true;
    btn.textContent = 'Signing in…';
    try {
      const res = await api('/api/auth/login', { method: 'POST', body: { username, password } }, true);
      if (!res || !res.accessToken) throw new Error('Unexpected response from the server.');
      store.token = res.accessToken;
      store.user = { username: res.username || username, roles: res.roles || [] };
      localStorage.setItem(TOKEN_KEY, store.token);
      localStorage.setItem(USER_KEY, JSON.stringify(store.user));
      resetState();
      enterApp();
    } catch (err) {
      errEl.textContent = err && err.status === 401 ? 'Invalid username or password.' : ((err && err.message) || 'Could not sign in.');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Sign in';
    }
  }

  async function boot() {
    if (store.token) {
      try {
        const me = await api('/api/auth/me', {}, true);
        if (me && me.username) {
          store.user = { username: me.username, roles: me.roles || [] };
          localStorage.setItem(USER_KEY, JSON.stringify(store.user));
        }
        if (store.user) {
          enterApp();
          return;
        }
      } catch (err) {
        if (err && err.status === 401) {
          clearSession();
          showLogin();
          return;
        }
        if (store.user) {
          enterApp();
          return;
        }
      }
      clearSession();
    }
    showLogin();
  }

  // ---------------------------------------------------------------- init
  function init() {
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.querySelectorAll('[data-demo-user]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById('loginUser').value = btn.dataset.demoUser;
        document.getElementById('loginPass').value = btn.dataset.demoPass;
        document.getElementById('loginError').textContent = '';
        document.getElementById('loginBtn').focus();
      });
    });
    document.getElementById('logoutBtn').addEventListener('click', () => logout());
    document.getElementById('menuBtn').addEventListener('click', openSidebar);
    document.getElementById('sidebarBackdrop').addEventListener('click', closeSidebar);
    document.getElementById('refreshBtn').addEventListener('click', manualRefresh);
    document.getElementById('paletteBtn').addEventListener('click', openPalette);
    document.getElementById('transportBtn').addEventListener('click', () => go('#/events'));
    document.getElementById('tenantSearch').addEventListener('input', (e) => {
      state.tenantSearch = e.target.value;
      renderTenants();
    });
    document.getElementById('routeSearch').addEventListener('input', (e) => {
      state.routeSearch = e.target.value;
      renderRoutes();
    });
    document.getElementById('auditSearch').addEventListener('input', (e) => {
      state.auditSearch = e.target.value;
      renderAudit();
    });
    document.getElementById('routeTenantSelect').addEventListener('change', onRouteTenantChange);
    document.getElementById('paletteInput').addEventListener('input', () => renderPalette(true));
    document.getElementById('paletteList').addEventListener('mousemove', onPaletteHover);
    document.addEventListener('click', onDocumentClick);
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('hashchange', applyRoute);
    window.addEventListener('resize', () => {
      if (window.innerWidth > 900 && state.sidebarOpen) closeSidebar();
    });
    if (/Mac|iPhone|iPad|iPod/.test((navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || navigator.userAgent)) {
      document.getElementById('paletteKbd').textContent = '⌘ K';
    }
    document.getElementById('drawerPanel').tabIndex = -1;
    boot();
  }

  init();
})();
