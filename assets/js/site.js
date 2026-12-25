(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeUrl(url) {
    return /^https?:\/\//i.test(url || "") ? url : null;
  }

  function pad(n) {
    return ("00" + n).slice(-3);
  }

  /* ---------- Phone menu ---------- */

  var menuBtn = document.querySelector(".menu-btn");
  var menu = document.getElementById("mobile-menu");
  if (menuBtn && menu) {
    var setMenu = function (open) {
      menu.hidden = !open;
      menuBtn.setAttribute("aria-expanded", String(open));
    };
    menuBtn.addEventListener("click", function () {
      setMenu(menu.hidden);
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !menu.hidden) {
        setMenu(false);
        menuBtn.focus();
      }
    });
  }

  /* ---------- Footer year ---------- */

  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---------- Events (data lives in assets/js/events.js) ---------- */

  var events = (Array.isArray(window.RTW_EVENTS) ? window.RTW_EVENTS : []).slice();

  // Oldest first, undated (not yet scheduled) last; build numbers follow that order.
  events.sort(function (a, b) {
    if (!a.date && !b.date) return 0;
    if (!a.date) return 1;
    if (!b.date) return -1;
    return a.date < b.date ? -1 : a.date > b.date ? 1 : 0;
  });
  events.forEach(function (e, i) {
    e.build = "build #" + pad(i + 1);
    e.slug = "build-" + pad(i + 1);
    e.tag = e.date ? "v" + e.date.slice(0, 7).replace("-", ".") : "unreleased";
  });

  function num(n) {
    return Number(n).toLocaleString("en-US");
  }

  function statsLine(e) {
    var parts = [];
    if (e.participants) parts.push(num(e.participants) + "\u00a0participants");
    if (e.projects) parts.push(num(e.projects) + "\u00a0projects");
    if (e.prizes) parts.push(num(e.prizes) + "\u00a0prizes");
    return parts.join(" · ");
  }

  var upcoming = events.filter(function (e) { return e.status === "upcoming"; });
  var past = events.filter(function (e) { return e.status === "past"; }).reverse();
  var next = upcoming[0];

  // Running totals across every past hackathon
  var totals = { hackathons: past.length, participants: 0, projects: 0, prizes: 0 };
  past.forEach(function (e) {
    totals.participants += Number(e.participants) || 0;
    totals.projects += Number(e.projects) || 0;
    totals.prizes += Number(e.prizes) || 0;
  });
  document.querySelectorAll("[data-total]").forEach(function (el) {
    var key = el.getAttribute("data-total");
    if (key in totals) el.textContent = num(totals[key]);
  });
  document.querySelectorAll("[data-shipped]").forEach(function (el) {
    el.textContent = past.length + (past.length === 1 ? " build shipped" : " builds shipped");
  });

  if (next) {
    document.querySelectorAll("[data-next-date]").forEach(function (el) {
      el.textContent = String(next.dateLabel || "").toLowerCase();
    });
  }

  // With nothing scheduled, the home page still counts up to the next build number
  document.querySelectorAll("[data-next-build]").forEach(function (el) {
    el.textContent = next ? next.build : "build #" + pad(events.length + 1);
  });

  // Hackathons page: the featured next event
  document.querySelectorAll("[data-next]").forEach(function (el) {
    if (!next) return;
    var url = safeUrl(next.url);
    var action = url
      ? '<a class="button" href="' + esc(url) + '" target="_blank" rel="noopener">Register on Devpost</a>'
      : '<p class="next__soon">Registration opens when the theme drops.</p>';
    el.innerHTML =
      '<p class="label"><span class="live"></span>' + esc(next.build) + " &middot; upcoming</p>" +
      '<h2 class="next__title">' + esc(next.name) + "</h2>" +
      (next.theme ? '<p class="next__theme">' + esc(next.theme) + "</p>" : "") +
      '<dl class="next__meta">' +
        "<div><dt>Date</dt><dd>" + esc(next.dateLabel) + "</dd></div>" +
        "<div><dt>Where</dt><dd>" + esc(next.format) + "</dd></div>" +
        "<div><dt>Entry</dt><dd>Free</dd></div>" +
      "</dl>" +
      '<p class="next__desc">' + esc(next.description) + "</p>" +
      action;
  });

  // Hackathons page: the next hackathon's rubric, if it has been published
  function validRubric(e) {
    return e && Array.isArray(e.judging)
      ? e.judging.filter(function (c) { return c && c.name && Number(c.weight) > 0; })
      : [];
  }

  document.querySelectorAll("[data-rubric]").forEach(function (el) {
    var rubric = validRubric(next);
    if (!rubric.length) return;
    var top = Math.max.apply(null, rubric.map(function (c) { return Number(c.weight); }));
    var cols = rubric.map(function (c) { return Number(c.weight) + "fr"; }).join(" ");
    var unit = next.rubricUnit === "points" ? " pts" : "%";
    var label = rubric.map(function (c) { return c.name + " " + Number(c.weight) + unit; }).join(", ");
    el.innerHTML =
      '<p class="body-copy">The rubric for ' + esc(next.name) + ', out of 100 points. Criteria change with each hackathon, so check it before you start building.</p>' +
      '<div class="weights" role="img" aria-label="' + esc(label) + '">' +
        '<div class="weights__bar" aria-hidden="true">' +
          rubric.map(function (c) {
            return '<span class="' + (Number(c.weight) === top ? "is-top" : "") + '" style="flex-basis:' + Number(c.weight) + '%"></span>';
          }).join("") +
        "</div>" +
        '<ol class="weights__list" style="grid-template-columns:' + cols + '">' +
          rubric.map(function (c) {
            return '<li class="' + (Number(c.weight) === top ? "is-top" : "") + '"><b>' + Number(c.weight) + unit + "</b><span>" + esc(c.name) + "</span>" +
              (c.description ? "<small>" + esc(c.description) + "</small>" : "") + "</li>";
          }).join("") +
        "</ol>" +
      "</div>" +
      (safeUrl(next.rubricUrl)
        ? '<p class="rubric-link"><a class="textlink" href="' + esc(next.rubricUrl) + '" target="_blank" rel="noopener">Read the full rubric</a></p>'
        : "");
  });

  // Hackathons page head: a directory listing of every build
  document.querySelectorAll("[data-ls]").forEach(function (el) {
    if (!events.length) return;
    var LIMIT = 4;
    var shown = upcoming.concat(past).slice(0, LIMIT);
    var rows = shown.map(function (e) {
      var url = safeUrl(e.url);
      var name = url
        ? '<a href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(e.slug) + "/</a>"
        : esc(e.slug) + "/";
      var state = e.status === "upcoming" ? '<span class="ls__up">upcoming</span>' : "shipped";
      return (
        '<div class="ls__row">' +
          '<span class="ls__perm">drwxr-xr-x</span>' +
          '<span class="ls__name">' + name + "</span>" +
          '<span class="ls__state">' + state + "</span>" +
          '<span class="ls__date">' + esc(String(e.dateLabel || "").toLowerCase()) + "</span>" +
          '<span class="ls__title">' + esc(e.name) + "</span>" +
        "</div>"
      );
    });
    var more = upcoming.length + past.length - shown.length;
    if (past.length) {
      rows.push(
        '<div class="ls__row ls__more"><span class="ls__perm">' + (more > 0 ? "+" + more + " more" : "") + "</span>" +
        '<a class="ls__name" href="archive.html">archive/</a></div>'
      );
    }
    el.innerHTML = '<div class="ls__cmd"><span class="sigil">$</span> ls -l hackathons/</div>' + rows.join("");
  });

  // Archive page: past hackathons grouped by year, newest first
  // Judges and sponsors listed on an event, ignoring entries without a name
  function people(e, key) {
    return e && Array.isArray(e[key]) ? e[key].filter(function (x) { return x && x.name; }) : [];
  }

  function nameList(list) {
    var names = list.map(function (x) { return esc(x.name); });
    if (names.length < 3) return names.join(" and ");
    return names.slice(0, -1).join(", ") + " and " + names[names.length - 1];
  }

  function creditLine(e) {
    var judges = people(e, "judges");
    var sponsors = people(e, "sponsors");
    if (!judges.length && !sponsors.length) return "";
    var parts = [];
    if (judges.length) parts.push("Judged by " + nameList(judges));
    if (sponsors.length) parts.push("Supported by " + nameList(sponsors));
    return '<p class="release__credits">' + parts.join(". ") + '. <a href="credits.html">Credits</a></p>';
  }

  function renderRelease(e) {
    var url = safeUrl(e.url);
    var winners = Array.isArray(e.winners) ? e.winners.filter(function (w) { return w && w.project; }) : [];
    var winnersHtml = winners.length
      ? '<ol class="winners">' + winners.map(function (w) {
          var wUrl = safeUrl(w.url);
          var proj = wUrl
            ? '<a href="' + esc(wUrl) + '" target="_blank" rel="noopener">' + esc(w.project) + "</a>"
            : esc(w.project);
          return "<li><span>" + esc(w.place || "") + "</span>" + proj + "</li>";
        }).join("") + "</ol>"
      : "";
    var link = url
      ? '<a class="textlink" href="' + esc(url) + '" target="_blank" rel="noopener">Projects on Devpost</a>'
      : "";
    return (
      '<li class="release">' +
        '<div class="release__tag"><span class="ref">' + esc(e.tag) + "</span>" + esc(e.build) +
          '<span class="release__date">' + esc(e.dateLabel) + "</span></div>" +
        '<div class="release__body">' +
          "<h3>" + esc(e.name) + "</h3>" +
          (e.theme ? '<p class="release__theme">' + esc(e.theme) + "</p>" : "") +
          "<p>" + esc(e.description) + "</p>" +
          (validRubric(e).length
            ? '<p class="release__rubric">Judged on ' + validRubric(e).map(function (c) {
                return esc(c.name) + " " + Number(c.weight) + (e.rubricUnit === "points" ? " pts" : "%");
              }).join(" · ") + "</p>"
            : "") +
          creditLine(e) +
          winnersHtml +
        "</div>" +
        '<div class="release__stats">' + esc(statsLine(e)) + link + "</div>" +
      "</li>"
    );
  }

  document.querySelectorAll("[data-archive]").forEach(function (el) {
    if (!past.length) return;
    var years = {};
    var order = [];
    past.forEach(function (e) {
      var y = e.date ? e.date.slice(0, 4) : "Undated";
      if (!years[y]) {
        years[y] = [];
        order.push(y);
      }
      years[y].push(e);
    });
    el.innerHTML = order.map(function (y) {
      var list = years[y];
      return (
        '<section class="year">' +
          '<h2 class="year__label">' + esc(y) + "</h2>" +
          '<p class="year__count">' + list.length + (list.length === 1 ? " hackathon" : " hackathons") + "</p>" +
          '<ol class="releases">' + list.map(renderRelease).join("") + "</ol>" +
        "</section>"
      );
    }).join("");
  });

  /* ---------- Credits: everyone who judged or sponsored ---------- */

  // One entry per person or organization across all hackathons, keeping the
  // details from the most recent hackathon they appear in.
  function collect(key) {
    var byName = {};
    var order = [];
    events.forEach(function (e) {
      people(e, key).forEach(function (x) {
        var id = String(x.name).trim().toLowerCase();
        if (!byName[id]) {
          byName[id] = { name: x.name, events: [] };
          order.push(id);
        }
        var entry = byName[id];
        ["role", "url", "logo", "contribution"].forEach(function (k) {
          if (x[k]) entry[k] = x[k];
        });
        entry.events.push(e);
      });
    });
    return order.map(function (id) { return byName[id]; }).sort(function (a, b) {
      return b.events.length - a.events.length || a.name.localeCompare(b.name);
    });
  }

  var allJudges = collect("judges");
  var allSponsors = collect("sponsors");

  function eventChips(list) {
    return list.slice().reverse().map(function (e) {
      var href = e.status === "upcoming" ? safeUrl(e.url) || "hackathons.html" : "archive.html";
      var ext = /^https?:/.test(href) ? ' target="_blank" rel="noopener"' : "";
      return '<a class="chip" href="' + esc(href) + '"' + ext + ">" + esc(e.name) + "</a>";
    }).join("");
  }

  function personName(x) {
    var url = safeUrl(x.url);
    return url
      ? '<a href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(x.name) + '<span aria-hidden="true"> \u2197</span></a>'
      : esc(x.name);
  }

  document.querySelectorAll("[data-total-judges]").forEach(function (el) {
    el.textContent = num(allJudges.length);
  });

  // Credits page head: judges as `git shortlog -sn` output
  document.querySelectorAll("[data-shortlog]").forEach(function (el) {
    if (!allJudges.length) return;
    var LIMIT = 8;
    var rows = allJudges.slice(0, LIMIT).map(function (j) {
      return '<div class="shortlog__row"><span class="shortlog__n">' + j.events.length + "</span>" +
        '<span class="shortlog__name">' + esc(j.name) + "</span></div>";
    });
    if (allJudges.length > LIMIT) {
      rows.push('<div class="shortlog__row shortlog__more"><span class="shortlog__n"></span><span>+' +
        (allJudges.length - LIMIT) + " more below</span></div>");
    }
    el.innerHTML = '<div class="ls__cmd"><span class="sigil">$</span> git shortlog -sn --judges</div>' + rows.join("");
  });

  document.querySelectorAll("[data-credits-judges]").forEach(function (el) {
    if (!allJudges.length) return;
    el.innerHTML = '<ul class="people">' + allJudges.map(function (j) {
      return (
        '<li class="person">' +
          '<h3 class="person__name">' + personName(j) + "</h3>" +
          '<p class="person__role">' + esc(j.role || "") + "</p>" +
          '<div class="person__events">' + eventChips(j.events) + "</div>" +
        "</li>"
      );
    }).join("") + "</ul>";
  });

  function logoTile(x, small) {
    var url = safeUrl(x.url);
    var img = x.logo
      ? '<img src="' + esc(x.logo) + '" alt="' + esc(x.name) + '" loading="lazy">'
      : '<span class="logo-tile__text">' + esc(x.name) + "</span>";
    var cls = "logo-tile" + (small ? " logo-tile--small" : "");
    return url
      ? '<a class="' + cls + '" href="' + esc(url) + '" target="_blank" rel="noopener">' + img + "</a>"
      : '<span class="' + cls + '">' + img + "</span>";
  }

  function sponsorName(x) {
    var url = safeUrl(x.url);
    return url
      ? '<a href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(x.name) + "</a>"
      : esc(x.name);
  }

  function sponsorCard(x, withEvents) {
    return (
      '<li class="sponsor-card">' +
        logoTile(x) +
        '<h3 class="sponsor-card__name">' + sponsorName(x) + "</h3>" +
        (x.contribution ? '<p class="sponsor-card__gift">' + esc(x.contribution) + "</p>" : "") +
        (withEvents ? '<div class="person__events">' + eventChips(x.events) + "</div>" : "") +
      "</li>"
    );
  }

  document.querySelectorAll("[data-credits-sponsors]").forEach(function (el) {
    if (!allSponsors.length) return;
    el.innerHTML = '<ul class="sponsor-grid">' + allSponsors.map(function (x) { return sponsorCard(x, true); }).join("") + "</ul>";
  });

  // Hackathons page: who is sponsoring the next hackathon and what participants get
  document.querySelectorAll("[data-next-sponsors]").forEach(function (el) {
    var sponsors = people(next, "sponsors");
    var section = el.closest("[data-reveal]");
    if (!sponsors.length) return;
    el.innerHTML = '<ul class="sponsor-grid">' + sponsors.map(function (x) { return sponsorCard(x, false); }).join("") + "</ul>";
    if (section) section.hidden = false;
  });

  // Hackathons page: the next hackathon's judges
  document.querySelectorAll("[data-next-judges]").forEach(function (el) {
    var judges = people(next, "judges");
    var section = el.closest("[data-reveal]");
    if (!judges.length) return;
    el.innerHTML = '<ul class="people people--compact">' + judges.map(function (j) {
      return (
        '<li class="person">' +
          '<h3 class="person__name">' + personName(j) + "</h3>" +
          '<p class="person__role">' + esc(j.role || "") + "</p>" +
        "</li>"
      );
    }).join("") + "</ul>";
    if (section) section.hidden = false;
  });

  // Sponsor page: past supporters, once there are any
  document.querySelectorAll("[data-supporters]").forEach(function (el) {
    var section = el.closest("[data-reveal]");
    if (!allSponsors.length) return;
    el.innerHTML = '<ul class="supporters">' + allSponsors.map(function (x) {
      return "<li>" + logoTile(x, true) + '<p class="supporters__name">' + sponsorName(x) + "</p></li>";
    }).join("") + "</ul>";
    if (section) section.hidden = false;
  });

  /* ---------- Headline: noise rewritten into text, left to right ---------- */

  var NOISE = "#%&@$?!*~^<>{}|;";
  document.querySelectorAll("[data-scramble]").forEach(function (el) {
    if (reduce) return;
    var target = el.textContent;
    var start = null;
    var duration = 1400;
    el.setAttribute("aria-label", target);

    function render(now) {
      if (start === null) start = now;
      var p = Math.min(1, (now - start) / duration);
      var settled = Math.floor(p * (target.length + 3)) - 3;
      var html = "";
      for (var i = 0; i < target.length; i++) {
        var ch = target.charAt(i);
        if (ch === " " || i < settled) {
          html += esc(ch);
        } else if (i < settled + 3) {
          html += '<span class="patched">' + esc(ch) + "</span>";
        } else {
          html += '<span class="noise">' + esc(NOISE.charAt((Math.random() * NOISE.length) | 0)) + "</span>";
        }
      }
      el.innerHTML = html;
      if (p < 1) requestAnimationFrame(render);
      else el.textContent = target;
    }
    setTimeout(function () { requestAnimationFrame(render); }, 300);
  });

  /* ---------- Tracks: light one up at a time ---------- */

  var tracks = document.querySelectorAll("[data-tracks] li");
  if (tracks.length && !reduce) {
    var current = -1;
    setInterval(function () {
      if (document.hidden) return;
      if (current >= 0) tracks[current].classList.remove("lit");
      var n;
      do { n = (Math.random() * tracks.length) | 0; } while (n === current && tracks.length > 1);
      current = n;
      tracks[current].classList.add("lit");
    }, 1600);
  }

  /* ---------- Git log: main rail fills in as you scroll past ---------- */

  document.querySelectorAll("[data-gitlog]").forEach(function (wrap) {
    var bar = wrap.querySelector(".gitlog__progress");
    var items = wrap.querySelectorAll("li");
    if (!bar) return;
    if (reduce) {
      bar.style.height = "100%";
      items.forEach(function (li) { li.classList.add("is-lit"); });
      return;
    }
    var ticking = false;
    function update() {
      ticking = false;
      var rect = wrap.getBoundingClientRect();
      var line = window.innerHeight * 0.6;
      var h = Math.max(0, Math.min(rect.height, line - rect.top));
      bar.style.height = h + "px";
      items.forEach(function (li) {
        li.classList.toggle("is-lit", li.offsetTop + 12 <= h);
      });
    }
    window.addEventListener("scroll", function () {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
    window.addEventListener("resize", update);
    update();
  });

  /* ---------- Copy buttons ---------- */

  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    var label = btn.textContent;
    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy");
      function done(msg) {
        btn.textContent = msg;
        setTimeout(function () { btn.textContent = label; }, 1800);
      }
      function fallback() {
        var target = document.getElementById(btn.getAttribute("aria-controls"));
        if (target) {
          var range = document.createRange();
          range.selectNodeContents(target);
          var sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
          done("Selected, press Ctrl+C");
        }
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done("Copied"); }, fallback);
      } else {
        fallback();
      }
    });
  });
})();
