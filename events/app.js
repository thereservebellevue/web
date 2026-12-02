/* =====================================================================
   THE RESERVE: EVENT PAGES + RSVP FORM
   Lives at thereservebellevue.github.io/web/events/app.js (with app.css).
   - Each event's page (events/<name>/index.html, written by Publish) runs ReserveEvents.page().
   - The Tenant Portal uses ReserveEvents.mountRsvp() for the RSVP form inside its event popup.
   RSVPs go straight to the editor's backend (Google Sheet); nothing personal is stored on GitHub.
   ===================================================================== */
(function () {
  if (window.ReserveEvents) return;

  /* ===== SETTINGS ===== */
  var DEFAULT_API = "https://script.google.com/macros/s/AKfycbwnh5iOwiqSPOJurDvDSdHdhnYGu9wYrCC6tJkuQbdbjbjJoGe7oWKoR0w0E98ZxOWR2A/exec";
  var SITE_URL = "https://www.reservebellevue.com/";                  // logo link
  var PORTAL_URL = "https://www.reservebellevue.com/tenant-portal/";   // "All events" link
  var TIMEZONE = "America/Los_Angeles";
  var PRIVACY_URL = "https://www.cbre.com/about-us/global-privacy-and-cookie-notice";
  // under the RSVP button
  var RSVP_PRIVACY = "We use your details only to manage your RSVP for this event. This browser remembers them to fill in the form next time.";
  // bottom of each event page (these pages don't have the site's footer)
  var LEGAL_COPYRIGHT = "\u00a9{year} CBRE, Inc. All rights reserved.";
  var LEGAL_DISCLAIMER = "This information has been obtained from sources believed reliable, but has not been verified for accuracy or completeness. Any projections, opinions, or estimates are subject to uncertainty. The information may not represent the current or future performance of the property. You and your advisors should conduct a careful, independent investigation of the property and verify all information. Any reliance on this information is solely at your own risk. CBRE and the CBRE logo are service marks of CBRE, Inc. and/or its affiliated or related companies in the United States and other countries. All other marks displayed on this document are the property of their respective owners. Photos herein are the property of their respective owners and use of these images without the express written consent of the owner is prohibited.";
  var LEGAL_PRIVACY = "This site uses cookies and similar technologies, such as your browser's local storage, to make it work and to remember your preferences. If you RSVP to an event, we use the details you give only to manage that event. By using this site, you agree to this use.";
  var LOGO = ["M77.89,34.5l4.58,6.45,1.7-.22-4.76-6.67c1.58-.68,2.78-2,2.78-3.91,0-2.7-2.04-3.83-4.61-3.83h-3.31v14.45l1.5.19v-6.41l.91.02c.45,0,.78-.02,1.21-.08M75.77,33.66v-6.4h1.5c2,0,3.25,1.05,3.25,3.07,0,1.87-1.34,3.35-3.85,3.35l-.91-.02ZM3.62,34.5l4.58,6.45,1.7-.22-4.75-6.67c1.58-.68,2.78-2,2.78-3.91,0-2.7-2.04-3.83-4.61-3.83H0v14.45l1.5.19v-6.41l.9.02c.45,0,.78-.02,1.21-.08M1.5,33.66v-6.4h1.5c2,0,3.25,1.05,3.25,3.07,0,1.87-1.34,3.35-3.85,3.35l-.9-.02ZM109.78,26.33v14.41h7.57l.14-1.05h-6.21v-6.07h4.86v-.99h-4.86v-5.25h6.03l-.12-1.05h-7.41ZM56.38,26.33v14.41h7.57l.14-1.05h-6.21v-6.07h4.86v-.99h-4.86v-5.25h6.03l-.13-1.05h-7.41ZM19.82,26.33v14.41h7.57l.13-1.05h-6.21v-6.07h4.86v-.99h-4.86v-5.25h6.03l-.13-1.05h-7.41ZM41.5,26.06c-2.63,0-4.12,1.77-4.12,3.5,0,1.46.95,2.74,2.43,3.69l1.79,1.11c1.79,1.11,2.53,1.91,2.53,3.21,0,1.42-1.11,2.57-2.78,2.57-2.28,0-2.94-1.52-2.99-3.35l-1.71.21c-.06,2.26,1.54,3.99,4.38,3.99,2.47,0,4.65-1.58,4.65-3.81,0-1.85-1.28-2.84-2.99-3.91l-1.52-.95c-1.52-.93-2.31-1.85-2.31-3.09s.78-2.33,2.35-2.33c1.75,0,2.39,1.32,2.41,2.61l1.71-.21c0-1.75-1.48-3.25-3.85-3.25M90.09,26.33l6.22,14.82,6.36-14.82h-1.13l-4.98,11.59-4.84-11.59h-1.63Z", "M35.68,52.68h.99c.78,0,1.45-.38,1.45-1.1,0-.56-.39-.88-1.16-.89.55-.04.97-.38.97-.86,0-.54-.41-.82-1.24-.82h-1.01v3.67ZM36.34,49.34h.27c.36,0,.63.18.63.59,0,.37-.23.63-.65.63h-.25v-1.22ZM36.34,50.88h.33c.4,0,.76.22.76.72,0,.46-.29.74-.78.74h-.31v-1.46ZM42.22,49.01v3.67h2.11v-.36h-1.46v-1.39h1.15v-.34h-1.15v-1.22h1.41v-.36h-2.06ZM48.61,49.01v3.67h2.12v-.37h-1.46v-3.3h-.65ZM54.51,49.01v3.67h2.12v-.37h-1.46v-3.3h-.65ZM60.58,49.01v3.67h2.11v-.36h-1.46v-1.39h1.15v-.34h-1.15v-1.22h1.41v-.36h-2.07ZM66.3,49.01l1.62,3.77,1.67-3.77h-.41l-1.1,2.5-1.05-2.5h-.73ZM73.01,49.01v2.39c0,.9.52,1.35,1.43,1.35s1.4-.56,1.4-1.54v-2.2h-.38v2.25c0,.71-.33,1.06-.9,1.06-.63,0-.89-.42-.89-1.13v-2.19h-.65ZM79.69,49.01v3.67h2.11v-.36h-1.46v-1.39h1.15v-.34h-1.15v-1.22h1.41v-.36h-2.07Z", "M56.41,0L18.75,3.55c-.24.02-.42.22-.42.45v15.54h1.4V6.23c0-.09.07-.17.17-.18L56.41,1.29V0Z", "M98.74,3.55L60.15,0v1.29l37.44,4.76c.1.01.17.09.17.18v13.3h1.4V4c0-.23-.18-.42-.42-.45", "M50.84 13.64 L50.84 14.24 L49.1 14.24 L49.1 19.54 L48.05 19.54 L48.05 14.24 L46.31 14.24 L46.31 13.64 L50.84 13.64Z", "M57.67 16.8 L57.67 19.53 L56.62 19.53 L56.62 13.64 L57.67 13.64 L57.67 16.22 L60.5 16.22 L60.5 13.64 L61.55 13.64 L61.55 19.53 L60.5 19.53 L60.5 16.8 L57.67 16.8Z", "M71.11 13.64 L71.11 14.22 L68.84 14.22 L68.84 16.17 L70.68 16.17 L70.68 16.72 L68.84 16.72 L68.84 18.95 L71.18 18.95 L71.18 19.54 L67.78 19.54 L67.78 13.64 L71.11 13.64Z", "M30.65,63.33l-10.76-1.47c-.09,0-.17-.09-.17-.18v-2.02c-.32.06-.97.12-1.4.16v3.51c0,.22.18.4.4.4l11.93-.12v-.29Z", "M19.73,56.02h-1.4v2.95c.42.02,1.07.04,1.4.08v-3.03Z", "M19.73 51.73 L18.33 51.74 L18.33 53.8 L19.73 53.79 L19.73 51.73Z", "M19.73 48.5 L18.33 48.5 L18.33 50.8 L19.73 50.79 L19.73 48.5Z", "M47.08 67.05 L56.4 67.91 L56.4 66.81 L47.08 66.79 L47.08 67.05Z", "M50.5,65.87l-8.23-1.05c-1.59.15-3.56.26-5.62.29l-6.8.06v.28l8.41.78c.67-.05,1.47-.08,2.3-.08h9.94v-.28Z", "M97.76 48.38 L97.76 52.3 L99.16 52.28 L99.16 48.38 L97.76 48.38Z", "M97.76 57.82 L99.16 57.81 L99.16 53.23 L97.76 53.24 L97.76 57.82Z", "M82.46,64.65c-2.13.01-4.55,0-6.49-.04l-10.27,1.31v.21c1.42.02,2.74.09,2.78.22.05.17-1.92.38-4.14.41l-4.19.03v1.13l31.73-2.94s-.03-.41-.03-.41l-9.38.09Z", "M97.76,61.68c0,.09-.07.17-.17.18,0,0-10.98,1.39-11.3,1.44v.27c.38,0,11.56-.11,12.76-.12.06,0,.11-.05.11-.11v-2.88h-1.4v1.22Z", "M97.76 58.77 L97.76 59.51 L99.16 59.5 L99.16 58.75 L97.76 58.77Z"];   // The Reserve wordmark (vector)

  /* ===== helpers ===== */
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function parse(s) { var p = String(s).split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function ymd(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function t12(hm) { if (!hm) return ""; var p = hm.split(":"), h = +p[0]; return ((h % 12) || 12) + (p[1] === "00" ? "" : ":" + p[1]) + " " + (h < 12 ? "AM" : "PM"); }
  function fullDate(s) { var d = parse(s); return DAYS[d.getDay()] + ", " + MONTHS[d.getMonth()] + " " + d.getDate() + ", " + d.getFullYear(); }
  function shortDate(s) { var d = parse(s); return DAYS[d.getDay()].slice(0, 3) + ", " + MONTHS[d.getMonth()].slice(0, 3) + " " + d.getDate(); }
  function timeRange(e) { return e.start ? t12(e.start) + (e.end ? " \u2013 " + t12(e.end) : "") : "All day"; }
  function clean(u) { return String(u || "").split("#")[0]; }
  function store(k, v) { try { v ? localStorage.setItem(k, JSON.stringify(v)) : localStorage.removeItem(k); } catch (e) {} }
  function stored(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function bellevueToday() {
    try { var s = new Intl.DateTimeFormat("en-CA", { timeZone: TIMEZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()); if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s; } catch (e) {}
    return ymd(new Date());
  }
  function stamp(date, hm) { return date.replace(/-/g, "") + (hm ? "T" + hm.replace(":", "") + "00" : ""); }
  function nextDay(date) { var d = parse(date); d.setDate(d.getDate() + 1); return ymd(d); }
  function googleLink(e, page) {
    var dates = e.start ? stamp(e.date, e.start) + "/" + stamp(e.date, e.end || e.start) : stamp(e.date) + "/" + stamp(nextDay(e.date));
    return "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(e.title) + "&dates=" + dates +
      "&ctz=" + encodeURIComponent(TIMEZONE) + "&details=" + encodeURIComponent((e.text || "") + (page ? "\n" + page : "")) + "&location=" + encodeURIComponent(e.location || "");
  }
  function icsLink(e, page) {
    function esc(s) { return String(s || "").replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;"); }
    var L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//The Reserve//Events//EN", "BEGIN:VEVENT", "UID:" + e.id + "@thereserve",
      "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "")];
    if (e.start) L.push("DTSTART;TZID=" + TIMEZONE + ":" + stamp(e.date, e.start), "DTEND;TZID=" + TIMEZONE + ":" + stamp(e.date, e.end || e.start));
    else L.push("DTSTART;VALUE=DATE:" + stamp(e.date), "DTEND;VALUE=DATE:" + stamp(nextDay(e.date)));
    L.push("SUMMARY:" + esc(e.title), "DESCRIPTION:" + esc((e.text || "") + (page ? "\n" + page : "")), "LOCATION:" + esc(e.location), "END:VEVENT", "END:VCALENDAR");
    return "data:text/calendar;charset=utf-8," + encodeURIComponent(L.join("\r\n"));
  }
  function calButtons(e, page) {
    var w = el("div", "rsv-cal");
    var g = el("a", "rsv-btn", "+ Google Calendar"); g.href = googleLink(e, page); g.target = "_blank"; g.rel = "noopener";
    var i = el("a", "rsv-btn", "+ Outlook / Apple"); i.href = icsLink(e, page); i.setAttribute("download", (e.title || "event").replace(/[^a-z0-9]+/gi, "-") + ".ics");
    w.appendChild(g); w.appendChild(i); return w;
  }
  function call(api, action, data) {
    return fetch(api || DEFAULT_API, { method: "POST", body: JSON.stringify(Object.assign({ action: action }, data || {})) })   // plain text: no CORS preflight
      .then(function (r) { return r.json(); })
      .catch(function () { throw new Error("Couldn't reach the server. Check your connection and try again."); })
      .then(function (j) { if (!j.ok) { var er = new Error(j.error || "Something went wrong."); er.reason = j.reason; throw er; } return j; });
  }
  function field(label, input, hint) {
    var l = el("label", "rsv-f"); l.appendChild(el("span", null, label)); l.appendChild(input);
    if (hint) l.appendChild(el("small", null, hint));
    return l;
  }
  function input(type, name, max, ac) { var i = el("input"); i.type = type; i.name = name; if (max) i.maxLength = max; if (ac) i.autocomplete = ac; return i; }

  /* ===== the RSVP form =====
     mountRsvp(container, event, { api, page, compact, calendar })
       calendar: add-to-calendar buttons after RSVPing. Off by default in compact mode (the Tenant Portal popup);
       event pages turn it off too, since both already show the buttons above the form.  - event needs id, title, date, start, end, location, text, cap, rsvpUntil */
  function mountRsvp(box, ev, opts) {
    opts = opts || {};
    var showCal = opts.calendar != null ? !!opts.calendar : !opts.compact;
    var api = opts.api || DEFAULT_API, page = opts.page || ev.page || "", key = "reserve-rsvp-" + ev.id, status = null;
    box.classList.add("rsv"); if (opts.compact) box.classList.add("rsv-compact");
    function view(nodes) { box.innerHTML = ""; (Array.isArray(nodes) ? nodes : [nodes]).forEach(function (n) { if (n) box.appendChild(n); }); }
    function msg(text, cls) { return el("p", "rsv-msg" + (cls ? " " + cls : ""), text); }
    function head(title, sub) {
      var h = el("div", "rsv-head"); h.appendChild(el("h3", null, title));
      if (sub) h.appendChild(el("p", "rsv-sub", sub));
      return h;
    }
    function loading(t) { view([head("RSVP"), msg(t || "Loading\u2026", "rsv-wait")]); }

    // ---- the form ----
    function showForm(prefill, note) {
      prefill = prefill || stored("reserve-rsvp-me") || {};
      var s = status || {}, sub = [];
      if (s.waitOnly) sub.push("This event is full. Join the waitlist and we'll email you if a spot opens up.");
      else if (s.full) sub.push("This event is full. Join the waitlist and you'll move up automatically if a spot opens.");
      else if (s.spotsLeft != null) sub.push(s.spotsLeft + (s.spotsLeft === 1 ? " spot" : " spots") + " left.");
      if (ev.rsvpUntil) sub.push("RSVPs close " + shortDate(ev.rsvpUntil) + ".");
      var f = el("form", "rsv-form"); f.noValidate = true;
      var name = input("text", "name", 80, "name"), email = input("email", "email", 120, "email");
      name.required = email.required = true; name.value = prefill.name || ""; email.value = prefill.email || "";
      var party = el("select"); party.name = "party";
      for (var i = 1; i <= ((s.maxParty) || 10); i++) party.appendChild(new Option(i === 1 ? "Just me" : i + " people", i));
      if (prefill.party) party.value = prefill.party;
      var company = input("text", "company", 80, "organization"), suite = input("text", "suite", 20);
      company.value = prefill.company || ""; suite.value = prefill.suite || ""; company.required = suite.required = true;
      var note2 = el("textarea"); note2.name = "note"; note2.maxLength = 300; note2.rows = 2;
      var trap = input("text", "website", 80); trap.tabIndex = -1; trap.autocomplete = "off";    // left empty by people, filled by robots
      var trapW = el("div", "rsv-trap"); trapW.setAttribute("aria-hidden", "true"); trapW.appendChild(trap);
      f.appendChild(field("Name *", name)); f.appendChild(field("Email *", email));
      var partyF = field("Party size", party, "Including you."), partyHint = partyF.querySelector("small");
      f.appendChild(partyF);
      var two = el("div", "rsv-two"); two.appendChild(field("Company *", company, "Or the tenant you're visiting.")); two.appendChild(field("Suite *", suite)); f.appendChild(two);
      f.appendChild(field("Note (optional)", note2)); f.appendChild(trapW);
      var err = el("p", "rsv-err"); err.hidden = true; err.setAttribute("role", "alert");
      var go = el("button", "rsv-btn rsv-solid", s.full ? "Join the waitlist" : "RSVP"); go.type = "submit";
      function partyCheck() {                 // a party bigger than the spots left goes on the waitlist: say so before they send
        var over = !s.full && s.spotsLeft != null && +party.value > s.spotsLeft;
        partyHint.textContent = over ? "Only " + s.spotsLeft + (s.spotsLeft === 1 ? " spot is" : " spots are") + " left, so a party this size joins the waitlist." : "Including you.";
        partyHint.classList.toggle("rsv-warnline", over);
        go.textContent = s.full || over ? "Join the waitlist" : "RSVP";
      }
      party.addEventListener("change", partyCheck); partyCheck();
      f.appendChild(err); f.appendChild(go);
      var pl = el("div", "rsv-privacy", RSVP_PRIVACY + " ");   // a div, so the Tenant Portal's paragraph style doesn't enlarge it
      var pa = el("a", null, "Privacy notice"); pa.href = PRIVACY_URL; pa.target = "_blank"; pa.rel = "noopener"; pl.appendChild(pa);
      f.appendChild(pl);
      f.addEventListener("submit", function (e) {
        e.preventDefault(); err.hidden = true;
        if (!name.value.trim()) { err.textContent = "Please add your name."; err.hidden = false; name.focus(); return; }
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value.trim())) { err.textContent = "Please enter a valid email address."; err.hidden = false; email.focus(); return; }
        if (!company.value.trim()) { err.textContent = "Please add your company (or the tenant you're visiting)."; err.hidden = false; company.focus(); return; }
        if (!suite.value.trim()) { err.textContent = "Please add your suite number."; err.hidden = false; suite.focus(); return; }
        go.disabled = true; go.textContent = "Sending\u2026";
        var me = { name: name.value.trim(), email: email.value.trim(), party: +party.value, company: company.value.trim(), suite: suite.value.trim() };
        call(api, "rsvp", Object.assign({ eventId: ev.id, note: note2.value, website: trap.value }, me)).then(function (j) {
          store("reserve-rsvp-me", { name: me.name, email: me.email, company: me.company, suite: me.suite });
          store(key, { token: j.token, email: me.email });
          showDone({ status: j.status, party: j.party, position: j.position, name: j.name, token: j.token, email: me.email, already: j.already });
        }).catch(function (x) {
          err.textContent = x.message; err.hidden = false; go.disabled = false; partyCheck();
          if (x.reason) load();                                       // closed or gone since the page opened
        });
      });
      view([head(s.full ? "Join the waitlist" : "RSVP", sub.join(" ")), note ? msg(note, "rsv-note") : null, f]);
    }

    // ---- after RSVPing ----
    function showDone(r) {
      var nodes = [];
      if (r.status === "cancelled") {
        nodes.push(head("RSVP cancelled", "Your RSVP for " + ev.title + " is cancelled. Thanks for letting us know."));
        var again = el("button", "rsv-btn", "RSVP again"); again.type = "button";
        again.addEventListener("click", function () { store(key, null); load(); });
        if (status && status.open) nodes.push(again);
        return view(nodes);
      }
      var going = r.status === "going";
      nodes.push(head(going ? "You're going!" : "You're on the waitlist",
        going ? (r.party > 1 ? "Party of " + r.party + ". " : "") + (r.already ? "We updated your RSVP. " : "") + "See you there." + (showCal ? "" : " Use the buttons above to add it to your calendar.")
              : (r.position ? "You're number " + r.position + " in line. " : "") + (status && status.waitOnly ? "If a spot opens up, we'll email you." : "If a spot opens up, you'll move up automatically and we'll email you.")));
      if (going && showCal) { nodes.push(el("div", "rsv-lbl", "Add it to your calendar")); nodes.push(calButtons(ev, page)); }
      var acts = el("div", "rsv-acts");
      var mail = el("button", "rsv-link", "Email me a confirmation"); mail.type = "button";
      var sent = el("span", "rsv-sent");
      mail.addEventListener("click", function () {
        mail.disabled = true; sent.textContent = "Sending\u2026";
        call(api, "rsvpEmail", { token: r.token }).then(function () { sent.textContent = "Sent" + (r.email ? " to " + r.email : "") + ". It may take a minute; check spam if you don't see it."; })
          .catch(function (x) { sent.textContent = x.message; mail.disabled = false; });
      });
      var cx = el("button", "rsv-link", "Change of plans? Cancel my RSVP"); cx.type = "button";
      cx.addEventListener("click", function () {
        if (!confirm("Cancel your RSVP for " + ev.title + "?")) return;
        cx.disabled = true;
        call(api, "rsvpCancel", { token: r.token }).then(function () { showDone({ status: "cancelled" }); refreshStatus(); })
          .catch(function (x) { alert(x.message); cx.disabled = false; });
      });
      if (r.token) { acts.appendChild(mail); acts.appendChild(sent); acts.appendChild(cx); }
      nodes.push(acts);
      view(nodes);
    }

    function refreshStatus() { return call(api, "rsvpStatus", { ids: [ev.id] }).then(function (j) { status = j.events[ev.id] || {}; }).catch(function () {}); }
    function load(token) {
      loading();
      var mine = token ? { token: token } : stored(key);
      call(api, "rsvpStatus", { ids: [ev.id] }).then(function (j) {
        status = j.events[ev.id] || { open: false, msg: "RSVPs aren't available." };
        if (mine && mine.token) {
          return call(api, "rsvpLookup", { token: mine.token }).then(function (r) {
            if (r.eventId !== ev.id) throw new Error("other");
            if (r.status === "cancelled" && !token) { store(key, null); return closedOrForm(); }
            showDone({ status: r.status, party: r.party, position: r.position, name: r.name, token: mine.token, email: mine.email });
          }).catch(function () { store(key, null); closedOrForm(); });
        }
        closedOrForm();
      }).catch(function (x) { view([head("RSVP"), msg(x.message, "rsv-err")]); });
    }
    function closedOrForm() {
      if (!status.open) return view([head("RSVP"), msg(status.msg || "RSVPs are closed.")]);
      showForm();
    }
    load(opts.token);
    return { reload: load };
  }

  /* ===== a whole event page ===== */
  function page() {
    var data = window.RESERVE_EVENT_PAGE || {}, ev = data.event, root = document.getElementById("rsv-app");
    if (!ev || !root) return;
    var api = data.api || DEFAULT_API, url = ev.page || location.href.split(/[?#]/)[0];
    var token = (/[?&]rsvp=([a-f0-9]{32})/.exec(location.search) || [])[1];
    root.innerHTML = "";
    var top = el("header", "rsv-top"), tw = el("div", "rsv-wrap"), logo = el("a", "rsv-logo");
    logo.href = SITE_URL; logo.setAttribute("aria-label", "The Reserve");
    logo.innerHTML = '<svg viewBox="0 0 117.49 67.91" role="img" aria-hidden="true">' + LOGO.map(function (d) { return '<path d="' + d + '"/>'; }).join("") + "</svg>";
    var all = el("a", "rsv-toplink", "All events \u2192"); all.href = PORTAL_URL;
    tw.appendChild(logo); tw.appendChild(all); top.appendChild(tw); root.appendChild(top);
    root.appendChild(el("div", "rsv-goldbar"));

    var main = el("main", "rsv-wrap rsv-main"), info = el("div", "rsv-info"), side = el("aside", "rsv-side");
    var past = ev.date < bellevueToday();
    var gone = el("p", "rsv-banner"); gone.hidden = true; info.appendChild(gone);
    if (past) { gone.textContent = "This event has already happened."; gone.hidden = false; }
    var img = clean(ev.image);
    if (img) {
      var fig = el("figure", "rsv-hero"), im = el("img"); im.src = img; im.alt = ev.flyer ? "Event flyer" : ""; fig.appendChild(im);
      if (ev.flyer) { im.style.cursor = "zoom-in"; im.addEventListener("click", function () { window.open(clean(ev.flyer), "_blank", "noopener"); }); }
      info.appendChild(fig);
    }
    info.appendChild(el("div", "rsv-eyebrow", shortDate(ev.date) + " \u00b7 " + timeRange(ev)));
    info.appendChild(el("h1", null, ev.title));
    var meta = el("div", "rsv-meta");
    meta.appendChild(el("div", null, fullDate(ev.date))); meta.appendChild(el("div", null, timeRange(ev)));
    if (ev.location) meta.appendChild(el("div", null, ev.location));
    info.appendChild(meta);
    if (ev.rsvp && !past) {                      // phones: the form is further down the page
      var jump = el("button", "rsv-btn rsv-solid rsv-jump", "RSVP \u2193"); jump.type = "button";
      jump.addEventListener("click", function () { var c = root.querySelector(".rsv-card"); if (c) c.scrollIntoView({ behavior: "smooth", block: "start" }); });
      info.appendChild(jump);
    }
    if (ev.text) info.appendChild(el("p", "rsv-text", ev.text));
    var links = el("div", "rsv-cal");
    if (ev.flyer) { var fl = el("a", "rsv-btn rsv-solid", "View flyer (PDF)"); fl.href = clean(ev.flyer); fl.target = "_blank"; fl.rel = "noopener"; links.appendChild(fl); }
    if (ev.link) { var lk = el("a", "rsv-btn", ev.linkLabel || "More info"); lk.href = ev.link; lk.target = "_blank"; lk.rel = "noopener"; links.appendChild(lk); }
    if (links.children.length) info.appendChild(links);
    if (!past) { info.appendChild(el("div", "rsv-lbl", "Add to your calendar")); info.appendChild(calButtons(ev, url)); }
    var share = el("button", "rsv-link rsv-share", "Share this event"); share.type = "button";
    share.addEventListener("click", function () {
      if (navigator.share) { navigator.share({ title: ev.title, url: url }).catch(function () {}); return; }
      (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { share.textContent = "Link copied \u2713"; setTimeout(function () { share.textContent = "Share this event"; }, 2500); })
        .catch(function () { prompt("Copy this link:", url); });
    });
    info.appendChild(share);
    main.appendChild(info);
    if (ev.rsvp && !past) { var card = el("div", "rsv-card"); side.appendChild(card); main.appendChild(side); mountRsvp(card, ev, { api: api, page: url, token: token, calendar: false }); }
    else main.classList.add("rsv-solo");
    root.appendChild(main);

    var foot = el("footer", "rsv-foot"), fw = el("div", "rsv-wrap");
    var cs = (data.contacts || []).filter(function (c) { return c.email || c.phone; });
    if (cs.length) {
      fw.appendChild(el("div", "rsv-lbl", "Questions?"));
      var ul = el("ul");
      cs.forEach(function (c) {
        var li = el("li"); li.appendChild(el("b", null, c.name)); if (c.role) li.appendChild(el("span", null, " \u00b7 " + c.role));
        if (c.email) { li.appendChild(document.createTextNode(" \u00b7 ")); var a = el("a", null, c.email); a.href = "mailto:" + c.email; li.appendChild(a); }
        if (c.phone) { li.appendChild(document.createTextNode(" \u00b7 ")); var p = el("a", null, c.phone); p.href = "tel:" + c.phone.replace(/[^0-9+]/g, ""); li.appendChild(p); }
        ul.appendChild(li);
      });
      fw.appendChild(ul);
    }
    fw.appendChild(el("p", "rsv-fine", "The Reserve \u00b7 Bellevue, WA"));
    var lg = el("div", "rsv-legal");
    lg.appendChild(el("p", null, LEGAL_COPYRIGHT.replace("{year}", new Date().getFullYear()) + " " + LEGAL_DISCLAIMER));
    var lp = el("p", null, LEGAL_PRIVACY + " "), la = el("a", null, "CBRE Global Privacy and Cookie Notice");
    la.href = PRIVACY_URL; la.target = "_blank"; la.rel = "noopener"; lp.appendChild(la); lp.appendChild(document.createTextNode("."));
    lg.appendChild(lp); fw.appendChild(lg);
    foot.appendChild(fw); root.appendChild(foot);

    // still on the calendar? (pages stay online after an event is deleted)
    if (data.tenant) fetch(data.tenant + "?v=" + Math.floor(Date.now() / 60000), { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (t) {
      if (!(t.events || []).some(function (x) { return x.id === ev.id; })) {
        gone.textContent = "This event is no longer on the calendar."; gone.hidden = false;
        if (side.parentNode) side.remove(); main.classList.add("rsv-solo");
      }
    }).catch(function () {});
  }

  window.ReserveEvents = { mountRsvp: mountRsvp, page: page, googleLink: googleLink, icsLink: icsLink };
  if (window.RESERVE_EVENT_PAGE) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", page); else page(); }
})();
