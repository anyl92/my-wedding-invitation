(function () {
  "use strict";

  const C = window.WEDDING;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const nl2br = (s) => esc(s).replace(/\n/g, "<br>");
  const pad = (n) => String(n).padStart(2, "0");

  // ───────── 날짜 계산 (항상 한국 시간 기준) ─────────
  const D = C.date;
  const KST = 9 * 3600 * 1000;
  const DAY = 86400000;
  const weddingTime = Date.UTC(D.year, D.month - 1, D.day, D.hour, D.minute) - KST;
  const weekday = new Date(Date.UTC(D.year, D.month - 1, D.day)).getUTCDay();
  const KO_DAYS = ["일", "월", "화", "수", "목", "금", "토"];
  const KO_WEEKDAYS = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];
  const EN_DAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  const EN_MONTHS = [
    "JANUARY",
    "FEBRUARY",
    "MARCH",
    "APRIL",
    "MAY",
    "JUNE",
    "JULY",
    "AUGUST",
    "SEPTEMBER",
    "OCTOBER",
    "NOVEMBER",
    "DECEMBER",
  ];
  const EN_MON_SHORT = EN_MONTHS.map((m) => m.slice(0, 3));

  function koTime(h, m) {
    let label, hh;
    if (h < 12) [label, hh] = ["오전", h === 0 ? 12 : h];
    else if (h < 14) [label, hh] = ["낮", h === 12 ? 12 : h - 12];
    else if (h < 18) [label, hh] = ["오후", h - 12];
    else [label, hh] = ["저녁", h - 12];
    return `${label} ${hh}시${m ? ` ${m}분` : ""}`;
  }
  const enTime = (h, m) => `${h % 12 || 12}:${pad(m)}${h < 12 ? "AM" : "PM"}`;

  // ───────── 아이콘 ─────────
  const ICON = {
    heart:
      '<svg viewBox="0 0 15 13" width="15" height="13" fill="currentColor" aria-hidden="true"><path d="M7.11 2.32C8.06.25 10.57-.72 12.58.6c2.01 1.32 2.36 5.05 0 7.54C9.97 10.89 7.16 12.49 7.11 12.52c0 0-2.84-1.6-5.47-4.38C-.72 5.65-.37 1.93 1.64.6 3.66-.72 6.17.25 7.11 2.32Z"/></svg>',
    phone:
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M7.2 3.5c.8 0 1.5.4 2 1.1.9 1.3 2.3 3.3 1.6 4.8-.3.6-1 .9-1.2 1.4-.4 1 .5 2.5 1.9 3.9 1.4 1.4 2.9 2.3 3.9 1.9.5-.2.8-.9 1.4-1.2 1.5-.7 3.5.7 4.8 1.6.7.5 1.1 1.2 1.1 2 0 1.8-2.2 3.6-4 3.8-7.4.7-16.5-8.4-15.8-15.8.2-1.8 2-4 3.8-4Z"/></svg>',
    sms: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-4 3v-3H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z"/></svg>',
    copy: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="3" y="7.5" width="9.5" height="9.5" rx="2"/><path d="M8 5.5V5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-.5"/></svg>',
    chevron:
      '<svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M1.5 4 6 8.5 10.5 4"/></svg>',
    close:
      '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    left: '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    right:
      '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    kakao:
      '<svg viewBox="0 0 18 18" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M9 1.4C4.5 1.4.8 4.3.8 7.9c0 2.3 1.5 4.3 3.8 5.4l-.8 2.9c-.1.2.2.4.4.3l3.3-2.2c.5.1 1 .1 1.5.1 4.5 0 8.2-2.9 8.2-6.5S13.5 1.4 9 1.4Z"/></svg>',
    camera:
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 8h3l1.5-2.5h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="3.5"/></svg>',
    play: '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
    plus: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    calendar:
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
    music:
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>',
  };

  const sectionTitle = (en, ko) => `<div class="sec-title fade"><p class="sec-en">${esc(en)}</p><h2 class="sec-ko">${esc(ko)}</h2></div>`;

  // ───────── 표지 ─────────
  function renderCover() {
    $("#cover").innerHTML = `
      <img class="cover-bg" src="${esc(C.images.cover)}" alt="" aria-hidden="true">
      <img class="cover-photo" src="${esc(C.images.cover)}" alt="${esc(C.groom.name)}, ${esc(C.bride.name)} 웨딩 사진">
      <div class="cover-frame">
        <div class="cover-bar">
          <span class="cover-label">${esc(C.cover.topLabel)}</span>
          <div class="cover-names">
            <span>${esc(C.groom.name)}</span><span class="cover-heart">${ICON.heart}</span><span>${esc(C.bride.name)}</span>
          </div>
        </div>
        <div class="cover-spacer"></div>
        <div class="cover-bar">
          <span class="cover-date">${D.year} ${EN_MONTHS[D.month - 1]} ${D.day}, ${EN_DAYS[weekday]} ${enTime(D.hour, D.minute)}</span>
          <span class="cover-label">${esc(C.cover.bottomLabel)}</span>
        </div>
      </div>`;
  }

  // ───────── 인사말 + 혼주 ─────────
  function parentName(p) {
    if (!p || !p.name) return "";
    return `${p.deceased ? '<span class="deceased">故</span>' : ""}${esc(p.name)}`;
  }
  function familyRow(person) {
    const parents = [parentName(person.father), parentName(person.mother)].filter(Boolean).join('<span class="dot">·</span>');
    return `
      <div class="family-row">
        <span class="parents">${parents}</span>
        <span class="of">의 ${esc(person.order)}</span>
        <strong class="child">${esc(person.name)}</strong>
      </div>`;
  }
  function renderIntro() {
    $("#intro").innerHTML = `
      ${sectionTitle("INVITATION", C.greeting.title)}
      <p class="greeting fade">${nl2br(C.greeting.text)}</p>
      <div class="divider fade"></div>
      <div class="family fade">${familyRow(C.groom)}${familyRow(C.bride)}</div>
      <button type="button" class="btn-outline fade" data-action="contact">${ICON.phone}<span>연락하기</span></button>`;
  }

  function contactList(person, side) {
    const rows = [
      [side, person.name, person.phone],
      [`${side} 아버지`, person.father?.name, person.father?.phone],
      [`${side} 어머니`, person.mother?.name, person.mother?.phone],
    ].filter(([, name, phone]) => name && phone);
    return rows
      .map(
        ([role, name, phone]) => `
        <li class="contact-item">
          <span class="contact-role">${esc(role)}</span>
          <span class="contact-name">${esc(name)}</span>
          <a class="icon-btn" href="tel:${esc(phone)}" aria-label="${esc(name)}에게 전화">${ICON.phone}</a>
          <a class="icon-btn" href="sms:${esc(phone)}" aria-label="${esc(name)}에게 문자">${ICON.sms}</a>
        </li>`,
      )
      .join("");
  }
  function openContact() {
    openModal(`
      <h3 class="modal-title">연락하기</h3>
      <p class="modal-sub">신랑측</p>
      <ul class="contact-list">${contactList(C.groom, "신랑")}</ul>
      <p class="modal-sub">신부측</p>
      <ul class="contact-list">${contactList(C.bride, "신부")}</ul>`);
  }

  // ───────── 중간 사진 배너 ─────────
  function renderBanner(id, src) {
    const el = $(id);
    if (!src) return el.remove();
    el.innerHTML = `
      <div class="banner-inner fade">
        <div class="banner-frame"><img src="${esc(src)}" alt="" loading="lazy"></div>
        <p class="banner-script ${id === "#banner2" ? "right" : ""}">${nl2br(C.bannerPhrase)}</p>
      </div>`;
  }

  // ───────── 달력 + D-day ─────────
  function renderCalendar() {
    const firstDay = new Date(Date.UTC(D.year, D.month - 1, 1)).getUTCDay();
    const lastDate = new Date(Date.UTC(D.year, D.month, 0)).getUTCDate();
    const holidays = new Set(C.holidays || []);
    let cells = KO_DAYS.map((d, i) => `<div class="cal-head${i === 0 ? " sun" : ""}">${d}</div>`).join("");
    for (let i = 0; i < firstDay; i++) cells += "<div></div>";
    for (let d = 1; d <= lastDate; d++) {
      const dow = (firstDay + d - 1) % 7;
      const key = `${D.year}-${pad(D.month)}-${pad(d)}`;
      const cls = [dow === 0 || holidays.has(key) ? "sun" : "", d === D.day ? "dday" : ""].filter(Boolean).join(" ");
      cells += `<div class="cal-day ${cls}"><span>${d}</span></div>`;
    }
    $("#calendar").innerHTML = `
      <div class="cal-title fade">
        <p class="cal-date">${D.year}.${pad(D.month)}.${pad(D.day)}</p>
        <p class="cal-time">${KO_WEEKDAYS[weekday]} ${koTime(D.hour, D.minute)}</p>
      </div>
      <div class="cal-grid fade">${cells}</div>
      <div class="countdown fade">
        ${["DAYS", "HOUR", "MIN", "SEC"]
          .map(
            (l, i) =>
              `${i ? '<span class="cd-sep">:</span>' : ""}<div class="cd-item"><span class="cd-label">${l}</span><span class="cd-num" data-cd="${i}">00</span></div>`,
          )
          .join("")}
      </div>
      <p class="dday-text fade"></p>
      <div class="cal-save fade">
        <a href="${googleCalendarUrl()}" target="_blank" rel="noopener">${ICON.calendar}구글 캘린더 저장</a>
        <a href="wedding.ics" download="wedding.ics">${ICON.calendar}휴대폰 캘린더 저장</a>
      </div>`;
    tickCountdown();
    setInterval(tickCountdown, 1000);
  }
  // 구글 캘린더 '일정 추가' 화면 (예식 2시간). 휴대폰 캘린더는 wedding.ics 파일 (날짜가 바뀌면 그 파일도 같이 수정)
  function googleCalendarUrl() {
    const t = (h, m) => `${D.year}${pad(D.month)}${pad(D.day)}T${pad(h)}${pad(m)}00`;
    const v = C.venue;
    const q = new URLSearchParams({
      action: "TEMPLATE",
      text: `${C.groom.name} ♥ ${C.bride.name} 결혼식`,
      dates: `${t(D.hour, D.minute)}/${t(D.hour + 2, D.minute)}`,
      ctz: "Asia/Seoul",
      location: `${v.name} ${v.hall}, ${v.address}`,
      details: location.origin + location.pathname,
    });
    return `https://calendar.google.com/calendar/render?${q}`;
  }
  function tickCountdown() {
    const diff = Math.max(0, weddingTime - Date.now());
    const vals = [Math.floor(diff / DAY), Math.floor(diff / 3600000) % 24, Math.floor(diff / 60000) % 60, Math.floor(diff / 1000) % 60];
    $$("[data-cd]").forEach((el, i) => (el.textContent = pad(vals[i])));

    const todayKst = Math.floor((Date.now() + KST) / DAY);
    const weddingDay = Math.floor(Date.UTC(D.year, D.month - 1, D.day) / DAY);
    const n = weddingDay - todayKst;
    const names = `${esc(C.groom.firstName)}, ${esc(C.bride.firstName)}의 결혼식이`;
    $(".dday-text").innerHTML =
      n > 0 ? `${names} <em>${n}</em>일 남았습니다.` : n === 0 ? `${names} <em>오늘</em>입니다.` : `${names} <em>${-n}</em>일 지났습니다.`;
  }

  // ───────── 오시는 길 ─────────
  function renderLocation() {
    const v = C.venue;
    const q = encodeURIComponent(v.name);
    const lines = (arr) =>
      arr
        .map((l) =>
          !l
            ? '<p class="gap"></p>'
            : typeof l === "string"
              ? `<p>${esc(l)}</p>`
              : `<p><span class="line-dot" style="color:${esc(l.dot)}">●</span> ${esc(l.text)}</p>`,
        )
        .join("");
    $("#location").innerHTML = `
      ${sectionTitle("LOCATION", "오시는 길")}
      <div class="venue fade">
        <p class="venue-name">${esc(v.name)}${v.hall ? ` ${esc(v.hall)}` : ""}</p>
        <p class="venue-addr">${esc(v.address)}
          <button type="button" class="copy-inline" data-copy="${esc(v.address)}" aria-label="주소 복사">${ICON.copy}</button></p>
        ${v.tel ? `<a class="venue-tel" href="tel:${esc(v.tel)}">Tel. ${esc(v.tel)}</a>` : ""}
      </div>
      <div class="map fade">
        <iframe title="예식장 지도" loading="lazy" referrerpolicy="no-referrer-when-downgrade"
          src="https://maps.google.com/maps?q=${v.lat},${v.lng}&z=16&hl=ko&output=embed"></iframe>
      </div>
      ${v.mapImage ? `<button type="button" class="btn-outline fade" data-action="mapimage"><span>약도 이미지 보기</span></button>` : ""}
      <div class="navi fade">
        <p class="navi-title">내비게이션</p>
        <p class="navi-desc">원하시는 앱을 선택하시면 길안내가 시작됩니다.</p>
        <div class="navi-btns">
          <a href="https://map.naver.com/p/search/${q}" target="_blank" rel="noopener"><i class="navi-ico naver">N</i>네이버지도</a>
          <a href="tmap://route?goalname=${q}&goalx=${v.lng}&goaly=${v.lat}" data-action="tmap"><i class="navi-ico tmap">T</i>티맵</a>
          <a href="https://map.kakao.com/link/to/${q},${v.lat},${v.lng}" target="_blank" rel="noopener"><i class="navi-ico kakao">K</i>카카오맵</a>
        </div>
      </div>
      <ul class="transport fade">
        ${C.transport.map((t) => `<li><p class="tr-title">${esc(t.title)}</p><div class="tr-body">${lines(t.lines)}</div></li>`).join("")}
      </ul>`;
  }

  // 티맵은 웹 버전이 없어 앱이 설치된 휴대폰에서만 열린다. 앱이 없으면 스토어로 보낸다.
  function openTmap(appUrl) {
    const ua = navigator.userAgent;
    const isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const isAndroid = /Android/i.test(ua);
    if (!isIOS && !isAndroid) return toast("티맵은 모바일에서만 사용할 수 있어요.");

    const store = isIOS ? "https://apps.apple.com/kr/app/id431589174" : "https://play.google.com/store/apps/details?id=com.skt.tmap.ku";
    const timer = setTimeout(() => {
      if (!document.hidden) location.href = store;
    }, 1500);
    document.addEventListener("visibilitychange", () => document.hidden && clearTimeout(timer), { once: true });
    location.href = appUrl;
  }

  // ───────── 계좌 ─────────
  function renderAccount() {
    const group = (title, list) => `
      <div class="acc-group open">
        <button type="button" class="acc-head" data-action="toggle-acc" aria-expanded="false"><span>${esc(title)}</span>${ICON.chevron}</button>
        <ul class="acc-list">
          ${list
            .map(
              (a) => `
            <li class="acc-item">
              <div class="acc-info">
                <button type="button" class="acc-name" data-copy="${esc(`${a.bank} ${a.number}`)}">${ICON.copy}<span class="acc-rel">${esc(a.relation)}</span>${esc(a.name)}</button>
                <button type="button" class="acc-num" data-copy="${esc(`${a.bank} ${a.number}`)}">${esc(a.bank)} ${esc(a.number)}</button>
              </div>
              <div class="acc-btns">
                ${a.kakaopay ? `<a class="kakaopay" href="${esc(a.kakaopay)}" target="_blank" rel="noopener" aria-label="카카오페이로 송금">${ICON.kakao}</a>` : `<button type="button" class="chip" data-copy="${esc(`${a.bank} ${a.number}`)}">복사</button>`}
              </div>
            </li>`,
            )
            .join("")}
        </ul>
      </div>`;
    $("#account").innerHTML = `
      ${sectionTitle("ACCOUNT", "마음 전하실 곳")}
      <p class="acc-msg fade">${nl2br(C.accountMessage)}</p>
      <div class="fade">
        ${group("신랑측 계좌번호", C.accounts.groom)}
        ${group("신부측 계좌번호", C.accounts.bride)}
      </div>`;
  }

  // ───────── 갤러리 ─────────
  // 항목은 "images/a.jpg" 또는 { src, pos: "50% 30%", zoom: 1.2 } (썸네일 위치·확대)
  const gSrc = (g) => (typeof g === "string" ? g : g.src);
  const thumbStyle = (g) =>
    typeof g === "string"
      ? ""
      : `object-position:${g.pos || "50% 50%"};transform-origin:${g.pos || "50% 50%"};transform:scale(${g.zoom || 1})`;
  function renderGallery() {
    const imgs = C.images.gallery || [];
    if (!imgs.length) return $("#gallery").remove();
    const initial = C.galleryInitialCount || 9;
    $("#gallery").innerHTML = `
      ${sectionTitle("GALLERY", "웨딩 갤러리")}
      <div class="gallery-grid fade${imgs.length > initial ? " collapsed" : ""}">
        ${imgs
          .map(
            (src, i) =>
              `<button type="button" class="g-item${i >= initial ? " extra" : ""}" data-index="${i}" aria-label="사진 ${i + 1} 크게 보기"><img src="${esc(gSrc(src))}" style="${esc(thumbStyle(src))}" alt="" loading="lazy"></button>`,
          )
          .join("")}
      </div>
      ${imgs.length > initial ? `<button type="button" class="more-btn" data-action="more">더보기 ${ICON.chevron}</button>` : ""}`;
  }

  let lbIndex = 0;
  function openLightbox(i) {
    lbIndex = i;
    const lb = $("#lightbox");
    lb.innerHTML = `
      <button type="button" class="lb-close" data-action="lb-close" aria-label="닫기">${ICON.close}</button>
      <button type="button" class="lb-nav lb-prev" data-action="lb-prev" aria-label="이전 사진">${ICON.left}</button>
      <img class="lb-img" alt="">
      <button type="button" class="lb-nav lb-next" data-action="lb-next" aria-label="다음 사진">${ICON.right}</button>
      <p class="lb-count"></p>`;
    lb.hidden = false;
    document.body.classList.add("no-scroll");
    showLightbox();
    pushPopup(hideLightbox);
  }
  function showLightbox() {
    const imgs = C.images.gallery;
    lbIndex = (lbIndex + imgs.length) % imgs.length;
    $(".lb-img").src = gSrc(imgs[lbIndex]);
    $(".lb-count").textContent = `${lbIndex + 1} / ${imgs.length}`;
  }
  function hideLightbox() {
    $("#lightbox").hidden = true;
    document.body.classList.remove("no-scroll");
  }
  const closeLightbox = () => closePopup(hideLightbox);

  // ───────── 뒤로가기로 팝업 닫기 ─────────
  // 팝업(사진 크게 보기, 연락하기 등)을 열 때 히스토리를 한 칸 쌓아 두면
  // 휴대폰 뒤로가기가 페이지를 벗어나는 대신 팝업만 닫는다.
  let popupHide = null;
  function pushPopup(hide) {
    if (popupHide) return (popupHide = hide); // 이미 한 칸 쌓여 있으면 재사용
    popupHide = hide;
    history.pushState({ popup: true }, "");
  }
  function closePopup(hide) {
    if (popupHide)
      history.back(); // popstate 에서 닫힘
    else hide();
  }
  window.addEventListener("popstate", () => {
    if (!popupHide) return;
    const hide = popupHide;
    popupHide = null;
    hide();
  });

  // ───────── 방명록 ─────────
  // 글은 구글 시트에 쌓인다 (docs/guestbook.gs). 삭제해도 시트에는 '삭제됨' 표시만 남는다.
  const GB = C.guestbook || {};
  // 로컬에서는 주소가 없어도 사진 받기 화면을 미리 볼 수 있게 한다 (전송은 주소를 넣어야 동작)
  const IS_LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  let gbItems = [];
  let gbShown = 0;

  function renderGuestbook() {
    if (!GB.url) return $("#guestbook").remove();
    $("#guestbook").innerHTML = `
      ${sectionTitle("GUESTBOOK", "방명록")}
      <ul class="gb-list fade"><li class="gb-empty">불러오는 중...</li></ul>
      <button type="button" class="more-btn" data-action="gb-more" hidden>더보기 ${ICON.chevron}</button>
      <button type="button" class="btn-outline fade" data-action="gb-write"><span>방명록 작성하기</span></button>`;
    loadGuestbook();
  }
  async function gbRequest(body) {
    if (!GB.url) throw new Error("guestbook.url 이 비어 있습니다.");
    const res = body
      ? await fetch(GB.url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) })
      : await fetch(GB.url);
    return res.json();
  }
  async function loadGuestbook() {
    const list = $(".gb-list");
    try {
      const data = await gbRequest();
      if (data.private) {
        gbItems = [];
        list.innerHTML = '<li class="gb-empty">남겨주신 글은 신랑 · 신부에게 전달됩니다.</li>';
        return ($('[data-action="gb-more"]').hidden = true);
      }
      gbItems = data.items || [];
      gbShown = Math.max(gbShown, GB.initialCount || 5);
      paintGuestbook();
    } catch (e) {
      list.innerHTML = '<li class="gb-empty">방명록을 불러오지 못했습니다.</li>';
    }
  }
  function paintGuestbook() {
    const fmt = (t) => {
      const d = new Date(t + KST);
      return `${d.getUTCFullYear()}.${pad(d.getUTCMonth() + 1)}.${pad(d.getUTCDate())}`;
    };
    $(".gb-list").innerHTML = gbItems.length
      ? gbItems
          .slice(0, gbShown)
          .map(
            (g) => `
          <li class="gb-item">
            <div class="gb-head">
              <strong class="gb-name">${esc(g.name)}</strong>
              <span class="gb-date">${fmt(g.time)}</span>
              <button type="button" class="gb-del" data-action="gb-delete" data-id="${esc(g.id)}" aria-label="삭제">${ICON.close}</button>
            </div>
            <p class="gb-msg">${nl2br(g.message)}</p>
          </li>`,
          )
          .join("")
      : '<li class="gb-empty">첫 번째 축하 메시지를 남겨주세요.</li>';
    $('[data-action="gb-more"]').hidden = gbItems.length <= gbShown;
  }
  function openGuestbookWrite() {
    openModal(`
      <h3 class="modal-title">방명록 작성</h3>
      <form class="gb-form" data-form="gb-write">
        <input name="name" maxlength="20" placeholder="이름" required autocomplete="name">
        <input name="password" type="password" minlength="4" maxlength="20" placeholder="비밀번호 (삭제할 때 필요해요)" required autocomplete="new-password">
        <textarea name="message" maxlength="500" rows="5" placeholder="축하 메시지를 남겨주세요" required></textarea>
        <button type="submit" class="btn-outline">등록하기</button>
      </form>`);
  }
  function openGuestbookDelete(id) {
    openModal(`
      <h3 class="modal-title">방명록 삭제</h3>
      <form class="gb-form" data-form="gb-delete" data-id="${esc(id)}">
        <input name="password" type="password" placeholder="작성할 때 입력한 비밀번호" required autocomplete="current-password">
        <button type="submit" class="btn-outline">삭제하기</button>
      </form>`);
  }
  async function submitGuestbook(form) {
    const btn = $("button[type=submit]", form);
    const f = new FormData(form);
    const isWrite = form.dataset.form === "gb-write";
    const body = isWrite
      ? { action: "write", name: f.get("name"), password: f.get("password"), message: f.get("message") }
      : { action: "delete", id: form.dataset.id, password: f.get("password") };
    btn.disabled = true;
    try {
      const data = await gbRequest(body);
      if (!data.ok) return toast(data.error || "잠시 후 다시 시도해 주세요.");
      closeModal();
      toast(isWrite ? "방명록이 등록되었습니다." : "삭제되었습니다.");
      loadGuestbook();
    } catch (e) {
      toast("잠시 후 다시 시도해 주세요.");
    } finally {
      btn.disabled = false;
    }
  }

  // ───────── 사진·동영상 받기 ─────────
  // 하객이 고른 파일을 미리보기로 모았다가 한 번에 올린다. 파일은 8MB 조각으로 나눠 Apps Script 를 거쳐
  // 구글 드라이브에 이어 붙인다 (docs/photo-upload.gs). 큰 동영상도 올릴 수 있다.
  const PE = C.photoEvent || {};
  const PE_MAX_MB = PE.maxMB || 1024;
  const PE_CHUNK = 8 * 1024 * 1024; // 드라이브 이어올리기 조각은 256KB 의 배수여야 한다
  let peFiles = []; // { file, url }
  let peName = "";
  let peBusy = false;

  function renderPhotoEvent() {
    if ((!PE.url && !IS_LOCAL) || !PE.enabled) return $("#photo-event").remove();
    $("#photo-event").innerHTML = `
      ${sectionTitle("PHOTO EVENT", PE.title || "사진 이벤트")}
      <p class="pe-msg fade">${nl2br(PE.message)}</p>
      <button type="button" class="btn-outline fade" data-action="pe-open">${ICON.camera}<span>사진 · 동영상 올리기</span></button>`;
  }
  function openPhotoEvent() {
    openModal(`
      <h3 class="modal-title">사진 · 동영상 올리기</h3>
      <form class="gb-form" data-form="pe-upload">
        <input name="name" maxlength="20" placeholder="이름" required autocomplete="name" value="${esc(peName)}">
        <div class="pe-grid"></div>
        <label class="pe-add">${ICON.plus}<span>사진 · 동영상 추가</span><input type="file" accept="image/*,video/*" multiple hidden></label>
        <p class="pe-status"></p>
        <button type="submit" class="btn-outline"></button>
      </form>`);
    paintPhotoEvent();
  }
  function paintPhotoEvent(status) {
    const grid = $(".pe-grid");
    if (!grid) return; // 업로드 중에 팝업을 닫은 경우
    grid.innerHTML = peFiles
      .map(
        (p, i) => `
        <div class="pe-thumb">
          ${
            p.file.type.startsWith("video/")
              ? `<video src="${p.url}#t=0.1" muted playsinline preload="metadata"></video><span class="pe-badge">${ICON.play}</span>`
              : `<img src="${p.url}" alt="">`
          }
          <button type="button" class="pe-del" data-action="pe-remove" data-i="${i}" aria-label="빼기"${peBusy ? " hidden" : ""}>${ICON.close}</button>
        </div>`,
      )
      .join("");
    $(".pe-add").hidden = peBusy;
    $(".pe-status").textContent = status ?? (peFiles.length ? `${peFiles.length}개 선택됨` : "");
    const btn = $('[data-form="pe-upload"] button[type=submit]');
    btn.textContent = peBusy ? "업로드 중..." : peFiles.length ? `${peFiles.length}개 업로드` : "업로드";
    btn.disabled = peBusy || !peFiles.length;
  }
  function addPhotos(files) {
    let tooBig = 0;
    for (const file of files) {
      if (!/^(image|video)\//.test(file.type) || !file.size) continue;
      if (file.size > PE_MAX_MB * 1024 * 1024) {
        tooBig++;
        continue;
      }
      peFiles.push({ file, url: URL.createObjectURL(file) });
    }
    if (tooBig) toast(`${PE_MAX_MB}MB가 넘는 파일 ${tooBig}개는 제외했어요.`);
    paintPhotoEvent();
  }
  function removePhoto(i) {
    const [p] = peFiles.splice(i, 1);
    if (p) URL.revokeObjectURL(p.url);
    paintPhotoEvent();
  }
  const toBase64 = (blob) =>
    new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result).split(",")[1]);
      r.onerror = reject;
      r.readAsDataURL(blob);
    });
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  async function peRequest(body) {
    if (!PE.url) throw new Error("photoEvent.url 이 비어 있습니다.");
    const res = await fetch(PE.url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || "업로드 실패");
    return data;
  }
  // 파일 하나를 조각내어 올린다. 조각이 실패하면 드라이브가 받은 위치를 다시 물어 이어서 보낸다.
  async function uploadOne(file, onProgress) {
    const { session } = await peRequest({ action: "start", name: peName, filename: file.name, mimeType: file.type, size: file.size });
    let offset = 0;
    let done = false;
    let fails = 0;
    while (!done) {
      try {
        const data = await toBase64(file.slice(offset, offset + PE_CHUNK));
        const r = await peRequest({ action: "chunk", session, start: offset, total: file.size, data });
        done = r.done;
        offset = r.next ?? offset;
        fails = 0;
      } catch (e) {
        if (++fails > 3) throw e;
        await sleep(1500 * fails);
        try {
          const r = await peRequest({ action: "status", session, total: file.size });
          done = r.done;
          offset = r.next ?? offset;
        } catch (_) {}
      }
      onProgress(done ? file.size : offset);
    }
  }
  async function uploadPhotos(form) {
    if (peBusy || !peFiles.length) return;
    peName = new FormData(form).get("name").trim();
    if (!peName) return toast("이름을 입력해 주세요.");
    peBusy = true;
    const total = peFiles.length;
    const totalBytes = peFiles.reduce((n, p) => n + p.file.size, 0);
    let sentBytes = 0;
    const failed = [];
    let lastError = "";
    for (const [i, p] of peFiles.entries()) {
      const show = (bytes) =>
        paintPhotoEvent(`업로드 중... ${i + 1} / ${total} (${Math.floor(((sentBytes + bytes) / totalBytes) * 100)}%)`);
      show(0);
      try {
        await uploadOne(p.file, show);
        URL.revokeObjectURL(p.url);
      } catch (e) {
        failed.push(p);
        lastError = e.message;
      }
      sentBytes += p.file.size;
    }
    peFiles = failed;
    peBusy = false;
    if (!failed.length) {
      if (!$("#modal").hidden) closeModal();
      return toast(`${total}개가 전달되었습니다. 감사합니다!`);
    }
    paintPhotoEvent(`${failed.length}개를 올리지 못했어요. 업로드를 다시 눌러주세요.\n(${lastError})`);
    toast(`${total - failed.length}개 전달, ${failed.length}개 실패`);
  }
  // 올리는 도중 페이지를 벗어나려 하면 한 번 묻는다
  window.addEventListener("beforeunload", (e) => {
    if (!peBusy) return;
    e.preventDefault();
    e.returnValue = ""; // 크롬·사파리 등은 이 값이 있어야 묻는 창을 띄운다
  });

  // ───────── 엔딩 ─────────
  function renderEnding() {
    $("#stamp").innerHTML = `
      <div class="stamp-badge fade">
        <span class="stamp-top">WEDDING DAY</span>
        <span class="stamp-date">${pad(D.day)}-${EN_MON_SHORT[D.month - 1]}-${D.year}</span>
        <span class="stamp-bottom">${esc(C.groom.firstName)} &amp; ${esc(C.bride.firstName)}</span>
      </div>`;
    $("#ending").innerHTML = `
      <img class="ending-photo" src="${esc(C.images.ending)}" alt="" loading="lazy">
      <div class="ending-card fade">
        <p>${nl2br(C.ending.text)}</p>
        ${C.ending.source ? `<p class="ending-src">${esc(C.ending.source)}</p>` : ""}
      </div>`;
    $("#share").innerHTML = `
      <button type="button" class="share-link" data-action="kakao"><span class="kakao-ico">${ICON.kakao}</span>카카오톡으로 초대장 보내기</button>
      <button type="button" class="share-link" data-action="copy-link">${ICON.copy}링크 복사하기</button>`;
    $("#footer").textContent = `© ${D.year - 1} ${C.groom.firstName} & ${C.bride.firstName}`;
  }

  // ───────── 공유 ─────────
  function initKakao() {
    const key = C.share.kakaoAppKey;
    if (!key) return;
    const s = document.createElement("script");
    s.src = "https://t1.kakaocdn.net/kakao_js_sdk/2.7.4/kakao.min.js";
    s.crossOrigin = "anonymous";
    s.onload = () => window.Kakao && !window.Kakao.isInitialized() && window.Kakao.init(key);
    document.head.appendChild(s);
  }
  function shareKakao() {
    const url = location.href.split("#")[0];
    if (window.Kakao && window.Kakao.isInitialized()) {
      const link = { mobileWebUrl: url, webUrl: url };
      window.Kakao.Share.sendDefault({
        objectType: "feed",
        content: { title: C.share.title, description: C.share.description, imageUrl: C.share.imageUrl, link },
        buttons: [{ title: "청첩장 보기", link }],
      });
    } else if (navigator.share) {
      navigator.share({ title: C.share.title, text: C.share.description, url }).catch(() => {});
    } else {
      copyText(url, "링크가 복사되었습니다. 카카오톡에 붙여넣어 보내주세요.");
    }
  }

  // ───────── 공통: 복사 / 토스트 / 모달 ─────────
  function copyText(text, msg = "복사되었습니다.") {
    const done = () => toast(msg);
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done));
    } else fallbackCopy(text, done);
  }
  function fallbackCopy(text, done) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;opacity:0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      done();
    } catch (e) {
      toast("복사에 실패했습니다.");
    }
    ta.remove();
  }
  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.hidden = false;
    requestAnimationFrame(() => t.classList.add("show"));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      t.classList.remove("show");
      setTimeout(() => (t.hidden = true), 300);
    }, 2000);
  }
  function openModal(html) {
    const m = $("#modal");
    m.innerHTML = `<div class="modal-dim" data-action="modal-close"></div>
      <div class="modal-panel" role="dialog" aria-modal="true">
        <button type="button" class="modal-x" data-action="modal-close" aria-label="닫기">${ICON.close}</button>${html}
      </div>`;
    m.hidden = false;
    document.body.classList.add("no-scroll");
    pushPopup(hideModal);
  }
  function hideModal() {
    $("#modal").hidden = true;
    document.body.classList.remove("no-scroll");
  }
  const closeModal = () => closePopup(hideModal);

  // ───────── 배경음악 ─────────
  function initBgm() {
    if (!C.bgm) return;
    const audio = new Audio(C.bgm);
    audio.loop = true;
    const btn = $("#bgm-btn");
    btn.innerHTML = ICON.music;
    btn.hidden = false;
    btn.addEventListener("click", () => {
      if (audio.paused) audio.play().catch(() => {});
      else audio.pause();
    });
    audio.addEventListener("play", () => btn.classList.add("playing"));
    audio.addEventListener("pause", () => btn.classList.remove("playing"));
  }

  // ───────── 이벤트 ─────────
  document.addEventListener("click", (e) => {
    const copyEl = e.target.closest("[data-copy]");
    if (copyEl) return copyText(copyEl.dataset.copy);
    const gItem = e.target.closest(".g-item");
    if (gItem) return openLightbox(Number(gItem.dataset.index));
    const actEl = e.target.closest("[data-action]");
    if (!actEl) return;
    switch (actEl.dataset.action) {
      case "contact":
        return openContact();
      case "modal-close":
        return closeModal();
      case "mapimage":
        return openModal(`<h3 class="modal-title">약도</h3><img class="map-image" src="${esc(C.venue.mapImage)}" alt="약도">`);
      case "more":
        $(".gallery-grid").classList.remove("collapsed");
        return actEl.remove();
      case "lb-close":
        return closeLightbox();
      case "lb-prev":
        lbIndex--;
        return showLightbox();
      case "lb-next":
        lbIndex++;
        return showLightbox();
      case "toggle-acc": {
        const open = actEl.parentElement.classList.toggle("open");
        return actEl.setAttribute("aria-expanded", String(open));
      }
      case "tmap":
        e.preventDefault();
        return openTmap(actEl.getAttribute("href"));
      case "kakao":
        return shareKakao();
      case "copy-link":
        return copyText(location.href.split("#")[0], "청첩장 링크가 복사되었습니다.");
      case "gb-write":
        return openGuestbookWrite();
      case "gb-delete":
        return openGuestbookDelete(actEl.dataset.id);
      case "pe-open":
        return openPhotoEvent();
      case "pe-remove":
        return removePhoto(Number(actEl.dataset.i));
      case "gb-more":
        gbShown += GB.initialCount || 5;
        return paintGuestbook();
    }
  });
  document.addEventListener("submit", (e) => {
    const form = e.target.closest("[data-form]");
    if (!form) return;
    e.preventDefault();
    if (form.dataset.form === "pe-upload") uploadPhotos(form);
    else submitGuestbook(form);
  });
  document.addEventListener("change", (e) => {
    if (!e.target.matches(".pe-add input")) return;
    addPhotos(e.target.files);
    e.target.value = ""; // 같은 사진을 다시 골라도 change 가 일어나게
  });
  $("#lightbox").addEventListener("click", (e) => {
    if (e.target.id === "lightbox") closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (!$("#lightbox").hidden) {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") {
        lbIndex--;
        showLightbox();
      }
      if (e.key === "ArrowRight") {
        lbIndex++;
        showLightbox();
      }
    } else if (!$("#modal").hidden && e.key === "Escape") closeModal();
  });
  let touchX = null;
  $("#lightbox").addEventListener("touchstart", (e) => (touchX = e.touches[0].clientX), { passive: true });
  $("#lightbox").addEventListener("touchend", (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 40) {
      lbIndex += dx < 0 ? 1 : -1;
      showLightbox();
    }
    touchX = null;
  });

  // ───────── 확대 · 사진 저장 메뉴 막기 ─────────
  // iOS 사파리는 viewport 의 user-scalable=no 를 무시하므로 핀치 제스처를 직접 막는다.
  document.addEventListener("gesturestart", (e) => e.preventDefault());
  document.addEventListener(
    "touchmove",
    (e) => {
      if (e.touches.length > 1) e.preventDefault();
    },
    { passive: false },
  );
  // 사진 꾹 누르기(저장/공유 메뉴)와 끌어서 저장 막기
  document.addEventListener("contextmenu", (e) => {
    if (e.target.closest("img, .g-item")) e.preventDefault();
  });
  document.addEventListener("dragstart", (e) => {
    if (e.target.tagName === "IMG") e.preventDefault();
  });

  // ───────── 스크롤 애니메이션 ─────────
  function initFade() {
    const els = $$(".fade");
    if (!("IntersectionObserver" in window)) return els.forEach((el) => el.classList.add("show"));
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("show");
            io.unobserve(en.target);
          }
        }),
      { threshold: 0.15 },
    );
    els.forEach((el) => io.observe(el));
  }

  // ───────── 실행 ─────────
  document.title = C.share.title || document.title;
  renderCover();
  renderIntro();
  renderBanner("#banner1", C.images.middle1);
  renderCalendar();
  renderBanner("#banner2", C.images.middle2);
  renderLocation();
  renderGallery();
  renderAccount();
  renderGuestbook();
  renderPhotoEvent();
  renderEnding();
  initKakao();
  initBgm();
  initFade();

  // 로컬에서 띄웠을 때만 갤러리 썸네일 편집기를 불러온다 (배포 사이트에서는 안 보임)
  if (IS_LOCAL) {
    window.WEDDING_GALLERY = { gSrc, thumbStyle };
    const s = document.createElement("script");
    s.src = "js/gallery-editor.js";
    document.body.appendChild(s);
  }
})();
