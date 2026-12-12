document.addEventListener("DOMContentLoaded", function () {

let code = "";
const correct = "0000";

let accessGranted = false;
let pendingAction = null;
let pinTimer;
let checkingPin = false;


const btnGos = document.getElementById("brt-gos");
const btnBank = document.getElementById("btn-moy-bank");
const btnQr  = document.getElementById("btn-qr-footer");
const pinPanel  = document.getElementById("pinPanel");
const loader    = document.getElementById("loader");
const nextWindow = document.getElementById("next-window");
const bankWindow = document.getElementById("moy-bank-window");
const arrow     = document.getElementById("arrow1");
const arrowBank = document.getElementById("arrow-bank");
const del       = document.getElementById("del");
const qrScreen  = document.getElementById("qr-screen");
const goldDetail = document.getElementById("gold-details");
const qrAnchor = document.createComment("QR");
qrScreen.before(qrAnchor);
const pinTitle = document.getElementById("pin-title");
const deviceLogin = document.getElementById("device-login");
const setup = document.getElementById("device-setup");
const createKey = document.getElementById("device-create");
const skipKey = document.getElementById("device-skip");
const setupStatus = setup.querySelector('[role="status"]');
let enrollAfterPin = false;
let setupConfirmedByPin = false;
let deviceRequest = null;

deviceLogin.onclick = async () => {
  if (!pendingAction || checkingPin || deviceRequest) return;
  if (!window.devicePasskey?.supported) {
    pinTitle.textContent = "Face ID недоступен. Введите PIN";
    return;
  }
  const request = new AbortController();
  deviceRequest = request;
  deviceLogin.disabled = true;
  try {
    const saved = devicePasskey.read();
    if (!saved) {
      resetPin();
      enrollAfterPin = true;
      pinTitle.textContent = "Введите PIN для настройки Face ID";
      return;
    }
    await devicePasskey.verify(saved, request.signal);
    if (deviceRequest !== request || !pendingAction) return;
    resetPin();
    pinPanel.classList.remove("show");
    completeAccess();
  } catch {
    if (!request.signal.aborted) pinTitle.textContent = "Вход не подтверждён. Введите PIN";
  } finally {
    if (deviceRequest === request) {
      deviceRequest = null;
      deviceLogin.disabled = false;
    }
  }
};

createKey.onclick = async () => {
  if (!setup.open || !setupConfirmedByPin || deviceRequest) return;
  const request = new AbortController();
  deviceRequest = request;
  createKey.disabled = true;
  try {
    await devicePasskey.enroll(request.signal);
    if (!request.signal.aborted) setup.close();
  } catch {
    setupStatus.textContent = "Ключ не создан. Можно повторить или продолжить с PIN.";
  } finally {
    if (deviceRequest === request) deviceRequest = null;
    createKey.disabled = false;
  }
};
skipKey.onclick = () => setup.close();
setup.onclose = () => {
  if (!setupConfirmedByPin) return;
  setupConfirmedByPin = false;
  deviceRequest?.abort();
  deviceRequest = null;
  if (enrollAfterPin && pendingAction) completeAccess();
};
function completeAccess() {
  enrollAfterPin = false;
  const action = pendingAction;
  pendingAction = null;
  accessGranted = true;
  action();
}

function requestAccess(action) {
  if (accessGranted) {
    action();
    return;
  }
  if (pendingAction) return;

  pendingAction = action;
  pinTitle.textContent = "Код доступа";
  pinPanel.classList.add("show");
}

// ---------- ОТКРЫТИЕ ОКОН (С МЯГКОЙ ЗАДЕРЖКОЙ И ПЛАВНОСТЬЮ) ----------
function openGos(){
  setTimeout(() => {
    nextWindow.classList.remove("gov-ready");
    nextWindow.classList.add("show");
  }, 75);
}

function closeGos(){
  setTimeout(() => {
    nextWindow.classList.remove("show");
  }, 75);
}

function openBank(){
  setTimeout(() => {
    bankWindow.classList.add("show");
  }, 75);
}

function closeBank(){
  setTimeout(() => {
    bankWindow.classList.remove("show");
  }, 75);
}

function openQR() {
  if (goldDetail.open) {
    goldDetail.append(qrScreen);
    void qrScreen.offsetWidth;
  }
  qrScreen.classList.add("show");
  startCamera();
}

function closeQR() {
  qrScreen.classList.remove("show");
  stopCamera();
  if (qrScreen.parentElement === goldDetail) {
    Promise.allSettled(qrScreen.getAnimations().map(animation => animation.finished)).then(() => {
      if (!qrScreen.classList.contains("show")) qrAnchor.after(qrScreen);
    });
  }
}

if (goldDetail) {
  const tabs = Array.from(goldDetail.querySelectorAll('[role="tab"]'));
  const search = document.getElementById("gold-operation-search");
  const history = document.getElementById("gold-history");
  const rowTemplate = document.getElementById("gold-operation-row");
  const formatAmount = new Intl.NumberFormat("ru-KZ", { maximumFractionDigits: 2 });
  const contacts = ["Аяулым С.", "Данияр К.", "Айбек А.", "Аружан М.", "Мерей Д.", "Нурай И.",
    "Асель Т.", "Ержан Б.", "Диана Р.", "Алихан Н.", "Адина А.", "Санжар О."];
  const merchants = ["Продукты", "Кофейня", "АЗС", "Аптека", "Доставка еды", "Такси",
    "Книжный магазин", "Кинотеатр", "Супермаркет", "Пекарня"];
  const amountText = tiyn => formatAmount.format(tiyn / 100) + " ₸";
  const signedAmount = tiyn => (tiyn < 0 ? "− " : "+ ") + amountText(Math.abs(tiyn));
  const normalizeSearch = text => text.toLocaleLowerCase("ru-KZ").replace(/\s/g, "");
  let statementDays = [];
  const empty = document.getElementById("gold-search-empty");
  const formatDate = new Intl.DateTimeFormat("ru-KZ", { day: "numeric", month: "long" });

  const summary = goldDetail.querySelector(".gold-summary");
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const defaultTheme = themeColor.content;
  goldDetail.addEventListener("close", () => {
    if (!goldDetail.open) themeColor.content = defaultTheme;
  });
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  goldDetail.addEventListener("scroll", () => {
    goldDetail.classList.toggle("gold-compact", goldDetail.scrollTop >= summary.offsetHeight - 20);
  }, { passive: true });

  function closeGold() {
    if (qrScreen.classList.contains("show")) {
      closeQR();
      return;
    }
    if (goldDetail.classList.contains("closing")) return;
    goldDetail.classList.add("closing");
    const finish = () => {
      goldDetail.close();
      goldDetail.classList.remove("closing");
    };
    if (reducedMotion.matches) {
      finish();
      return;
    }
    const slide = goldDetail.animate([
      { transform: getComputedStyle(goldDetail).transform },
      { transform: "translateX(100%)" }
    ], { duration: 280, easing: "ease-in" });
    // A backgrounded WebView can suspend animation completion events.
    const timeout = setTimeout(() => slide.finish(), 360);
    slide.finished.then(finish, finish).finally(() => clearTimeout(timeout));
  }
  goldDetail.addEventListener("cancel", event => {
    event.preventDefault();
    closeGold();
  });

  function showGoldTab(selectedTab) {
    const previous = tabs.findIndex(tab => tab.tabIndex === 0);
    const direction = Math.sign(tabs.indexOf(selectedTab) - previous);
    const active = document.getElementById(selectedTab.getAttribute("aria-controls"));
    if (direction && !reducedMotion.matches) {
      active.animate([{ transform: "translateX(" + direction * 100 + "%)" }, { transform: "translateX(0)" }],
        { duration: 240, easing: "ease-out" });
    }
    for (const tab of tabs) {
      const selected = tab === selectedTab;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      document.getElementById(tab.getAttribute("aria-controls")).hidden = !selected;
    }
    goldDetail.scrollTop = 0;
    goldDetail.classList.remove("gold-compact");
  }

  function operationsForDay(index) {
    const incoming = (25 + index * 17 % 76) * 100;
    return [
      [contacts[(index * 5 + 3) % contacts.length], "Перевод отправлен", -(incoming + 1750 + index * 130 % 2450)],
      [merchants[(index * 3) % merchants.length], "Покупка", -(890 + index * 473 % 9650)],
      [contacts[index % contacts.length], "Перевод получен", incoming],
      [merchants[(index * 7 + 1) % merchants.length], "Покупка", -(650 + index * 137 % 4280)]
    ];
  }

  const transfers = document.getElementById("page-transfers");
  const transferTabs = transfers.querySelectorAll(".tr-tabs button");
  const transferSearch = document.getElementById("tr-query");
  const transferTemplate = document.getElementById("tr-entry");
  const results = document.getElementById("tr-results");
  const frequent = document.getElementById("tr-frequent");
  let transferWeek = [];
  let transferLauncher;
  const searchPage = document.getElementById("transfer-search-page");
  const matches = document.getElementById("tr-matches");

  function renderTransfers(target = results) {
    target.replaceChildren();
    const query = target === matches ? normalizeSearch(transferSearch.value).replace("-", "−") : "";
    if (target === matches && !query) return;

    for (const { day, entries } of transferWeek) {
      const group = document.createElement("div");
      group.className = "tr-day";
      const title = document.createElement("h3");
      title.textContent = day;
      for (const [name, category, tenge] of entries) {
        const amount = signedAmount(tenge * 100);
        const incoming = tenge > 0;
        const type = incoming ? "От клиента Kaspi" : "Клиенту Kaspi";
        const fields = [name, category, day, amount, "Kaspi Gold", type];
        if (!normalizeSearch(fields.join(" ")).includes(query)) continue;
        if (!group.childElementCount) group.append(title);

        const row = transferTemplate.content.firstElementChild.cloneNode(true);
        row.classList.toggle("incoming", incoming);
        row.querySelector(".tr-person span:first-child").textContent = incoming ? "←" : "→";
        row.querySelector(".tr-person span:last-child").textContent = name;
        row.querySelector("small").textContent = type;
        row.querySelector("b").textContent = incoming ? amount : amountText(-tenge * 100);
        group.append(row);
      }
      if (group.childElementCount) target.append(group);
    }
    if (!target.childElementCount) target.textContent = "Переводы не найдены";
  }

  function prepareTransfers() {
    const today = new Date();
    const counts = new Map();
    transferWeek = [];
    for (let index = 0; index < 31; index++) {
      const entries = operationsForDay(index).filter(([, category]) => category.startsWith("Перевод"));
      for (const [name, , amount] of entries) {
        if (amount < 0) counts.set(name, (counts.get(name) || 0) + 1);
      }
      if (index <= 7) {
        const date = new Date(today);
        date.setDate(today.getDate() - index);
        transferWeek.push({ day: formatDate.format(date), entries });
      }
    }
    transfers.querySelector("#tr-period span").textContent = transferWeek[7].day + " – " + transferWeek[0].day;
    frequent.replaceChildren();
    const recipients = [...counts].sort((a, b) => b[1] - a[1]).slice(0, 3);
    for (const [name] of recipients) {
      const button = document.createElement("button");
      const image = document.createElement("img");
      image.src = "./img/kaspi_gold_card.png";
      image.alt = "";
      button.append(image, name);
      button.addEventListener("click", () => openTransferSearch(name));
      frequent.append(button);
    }
  }

  function selectTransferTab(index) {
    transferSearch.value = "";
    transferTabs.forEach((tab, position) => {
      tab.setAttribute("aria-pressed", String(index === position));
      document.getElementById(tab.getAttribute("aria-controls")).hidden = index !== position;
    });
    if (index === 1) renderTransfers();
    transfers.scrollTop = 0;
  }

  function openTransferSearch(value) {
    if (transferTabs[1].getAttribute("aria-pressed") !== "true") selectTransferTab(1);
    transferSearch.value = value;
    matches.classList.toggle("initial-results", Boolean(value));
    renderTransfers(matches);
    searchPage.scrollTop = 0;
    searchPage.classList.add("page-open");
    if (!value) transferSearch.focus({ preventScroll: true });
  }

  function closeTransferSearch() {
    transferSearch.blur();
    searchPage.classList.remove("page-open");
    document.getElementById("tr-search").focus({ preventScroll: true });
  }

  function backFromTransfers() {
    transfers.classList.remove("page-open");
    transferLauncher.focus({ preventScroll: true });
  }

  for (const launcher of document.querySelectorAll("#btn-transfers, #srv-btn-perevody")) {
    launcher.addEventListener("click", () => {
      transferLauncher = launcher;
      prepareTransfers();
      transfers.querySelectorAll("details").forEach(item => item.open = false);
      selectTransferTab(0);
      transfers.classList.add("page-open");
      document.getElementById("tr-back").focus({ preventScroll: true });
    });
    launcher.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        launcher.click();
      }
    });
  }
  transferTabs.forEach((tab, index) => tab.addEventListener("click", () => selectTransferTab(index)));
  document.getElementById("tr-search").addEventListener("click", () => openTransferSearch(""));
  document.getElementById("tr-search-back").addEventListener("click", closeTransferSearch);
  searchPage.addEventListener("keydown", event => {
    if (event.key === "Escape") closeTransferSearch();
  });
  transferSearch.addEventListener("input", () => {
    matches.classList.remove("initial-results");
    searchPage.scrollTop = 0;
    renderTransfers(matches);
  });
  transferSearch.addEventListener("keydown", event => {
    if (event.key === "Enter") transferSearch.blur();
  });
  document.getElementById("tr-back").addEventListener("click", backFromTransfers);
  transfers.addEventListener("keydown", event => {
    if (event.key === "Escape") backFromTransfers();
  });

  function buildGoldStatement(closingText) {
    const today = new Date();
    const start = new Date(today.getFullYear(), today.getMonth(), 0);
    start.setDate(Math.min(today.getDate(), start.getDate()));
    statementDays = [];
    history.replaceChildren();

    let net = 0;
    for (const date = new Date(today); date >= start; date.setDate(date.getDate() - 1)) {
      const index = statementDays.length;
      const entries = operationsForDay(index);

      const group = document.createElement("div");
      const day = document.createElement("time");
      day.className = "gold-day";
      day.dateTime = date.toLocaleDateString("sv-SE");
      day.textContent = formatDate.format(date);
      const list = document.createElement("ul");
      list.className = "gold-operations";
      list.setAttribute("aria-label", day.textContent);
      group.append(day, list);
      history.append(group);

      const operations = entries.map(([name, category, tenge]) => {
        const amount = tenge * 100;
        net += amount;
        const row = rowTemplate.content.firstElementChild.cloneNode(true);
        const iconId = category === "Покупка" ? "gold-payment-icon" : "gold-transfer-icon";
        row.querySelector(".gold-entry-icon").append(document.getElementById(iconId).content.cloneNode(true));
        row.querySelector(".gold-entry-name").textContent = name;
        row.querySelector("small").textContent = category;
        const value = row.querySelector("b");
        value.textContent = signedAmount(amount);
        value.classList.toggle("gold-incoming", amount > 0);
        list.append(row);
        return { row, amount, searchText: normalizeSearch(row.textContent + " " + day.textContent) };
      });
      statementDays.push({ group, operations });
    }
    document.getElementById("gold-statement-period").textContent =
      formatDate.format(start) + " – " + formatDate.format(today);
    const closing = Math.round(Number(closingText.replace(/[\s₸]/g, "").replace(",", ".")) * 100);
    document.getElementById("gold-opening").textContent = Number.isFinite(closing) ? amountText(closing - net) : "—";
    document.getElementById("gold-closing").textContent = closingText;
  }

  function filterGoldOperations() {
    const query = normalizeSearch(search.value);
    let credit = 0;
    let debit = 0;
    let hasResults = false;
    for (const { group, operations } of statementDays) {
      group.hidden = true;
      for (const { row, amount, searchText } of operations) {
        row.hidden = !searchText.includes(query);
        if (row.hidden) continue;
        group.hidden = false;
        hasResults = true;
        if (amount > 0) credit += amount;
        else debit += amount;
      }
    }
    empty.hidden = hasResults;
    document.getElementById("gold-credit").textContent = credit ? signedAmount(credit) : amountText(0);
    document.getElementById("gold-debit").textContent = debit ? signedAmount(debit) : amountText(0);
  }

  document.getElementById("open-gold-details").addEventListener("click", () => {
    requestAccess(() => {
      document.getElementById("gold-balance").textContent =
        document.getElementById("bank-val-gold").textContent.trim();
      search.value = "";
      buildGoldStatement(document.getElementById("gold-balance").textContent);
      filterGoldOperations();
      goldDetail.querySelector(".gold-mini small").textContent = document.getElementById("gold-balance").textContent;
      goldDetail.showModal();
      themeColor.content = "#e6b363";
      showGoldTab(tabs[0]);
    });
  });

  document.getElementById("gold-back").addEventListener("click", closeGold);
  document.getElementById("gold-qr").addEventListener("click", openQR);
  search.addEventListener("input", filterGoldOperations);

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => showGoldTab(tab));
    tab.addEventListener("keydown", event => {
      let next;
      if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = tabs.length - 1;
      else return;
      event.preventDefault();
      showGoldTab(tabs[next]);
      tabs[next].focus({ preventScroll: true });
    });
  });
}

// ---------- ОБРАБОТЧИКИ НАЖАТИЙ СЕРВИСОВ ----------
function handleGosClick() {
  requestAccess(openGos);
}

function handleBankClick() {
  requestAccess(openBank);
}

function handleMagazinClick() {
  if (typeof window.setActiveTab === 'function') {
    window.setActiveTab('home', 'shop');
  } else {
    const homeTab = document.getElementById('btn-home');
    if (homeTab) homeTab.click();
  }
  setTimeout(() => {
    const target = document.querySelector('.section-products') || document.querySelector('.section-filters');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, 100);
}

// Привязка кнопок Госуслуги (на главной и в Сервисах)
if (btnGos) btnGos.onclick = handleGosClick;
const srvBtnGos = document.getElementById("srv-btn-gos");
if (srvBtnGos) srvBtnGos.onclick = handleGosClick;

// Привязка кнопок Мой Банк (на главной и в Сервисах)
if (btnBank) btnBank.onclick = handleBankClick;
const srvBtnBank = document.getElementById("srv-btn-moy-bank");
if (srvBtnBank) srvBtnBank.onclick = handleBankClick;

// Привязка кнопок Магазин (на главной и в Сервисах)
const btnMagazin = document.getElementById("btn-magazin");
if (btnMagazin) btnMagazin.onclick = handleMagazinClick;
const srvBtnMagazin = document.getElementById("srv-btn-magazin");
if (srvBtnMagazin) srvBtnMagazin.onclick = handleMagazinClick;

// Кнопка Сервисы внутри Сервисов (скролл наверх)
const srvBtnServices = document.getElementById("srv-btn-services");
if (srvBtnServices) {
  srvBtnServices.onclick = () => {
    const pageServices = document.getElementById('page-services');
    if (pageServices) pageServices.scrollTo({ top: 0, behavior: 'smooth' });
  };
}

// Закрытие PIN-панели по крестику
const pinCloseBtn = document.querySelector(".panel-box3 img[src*='x.png']");
if (pinCloseBtn) {
  pinCloseBtn.style.cursor = "pointer";
  pinCloseBtn.onclick = () => {
    deviceRequest?.abort();
    deviceRequest = null;
    deviceLogin.disabled = false;
    enrollAfterPin = false;
    setupConfirmedByPin = false;
    clearTimeout(pinTimer);
    pinPanel.classList.remove("show");
    loader.classList.remove("show");
    checkingPin = false;
    resetPin();
    pendingAction = null;
  };
}


// ---------- КНОПКА KASPI QR ----------
btnQr.onclick = () => requestAccess(openQR);


// ---------- ОБРАБОТЧИК ВХОД/РЕГИСТРАЦИЯ В СЕРВИСАХ ----------
const srvUserRow = document.getElementById("srv-user-row");
function handleUserLoginClick() {
  const isPanelLocked = localStorage.getItem("panelLocked") === "true";
  if (isPanelLocked) {
    // Уже заблокировано — имя менять нельзя
    return;
  }
  requestAccess(() => window.openTextModal());
}
if (srvUserRow) {
  srvUserRow.addEventListener("click", handleUserLoginClick);
}


// ---------- МОДАЛЬНОЕ ОКНО ДЛЯ ВВОДА ИМЕНИ ПОЛЬЗОВАТЕЛЯ ----------
window.openTextModal = function(onDone) {
  const overlay = document.getElementById("textModalOverlay");
  const input = document.getElementById("textModalInput");
  const btn = document.getElementById("textModalSubmitBtn");
  const panelInput = document.getElementById("panelInput");
  const srvUserName = document.getElementById("srv-user-name");
  const srvUserSettings = document.getElementById("srv-user-settings");

  if (!overlay || !input || !btn) {
    if (typeof onDone === 'function') onDone();
    return;
  }

  // Если уже заблокировано — не открываем модалку вообще
  if (localStorage.getItem("panelLocked") === "true") {
    if (typeof onDone === 'function') onDone();
    return;
  }

  const currentText = localStorage.getItem("panelText") || (panelInput ? panelInput.value : "");
  input.value = currentText;

  overlay.classList.add("show");
  setTimeout(() => {
    input.focus();
    if (input.value) input.select();
  }, 100);

  function submit() {
    const val = input.value.trim();
    if (!val) {
      input.focus();
      input.classList.add("shake");
      setTimeout(() => input.classList.remove("shake"), 400);
      return;
    }

    localStorage.setItem("panelText", val);
    localStorage.setItem("panelLocked", "true");
    localStorage.removeItem("panelTextDraft");

    if (panelInput) {
      panelInput.value = val;
      panelInput.disabled = true;
      panelInput.readOnly = true;
    }
    if (srvUserName) srvUserName.textContent = val;
    if (srvUserSettings) srvUserSettings.style.display = "block";

    overlay.classList.remove("show");
    btn.removeEventListener("click", submit);
    input.removeEventListener("keydown", onEnter);
    if (typeof onDone === 'function') {
      onDone();
    }
  }

  function onEnter(e) {
    if (e.key === "Enter") {
      submit();
    }
  }

  btn.addEventListener("click", submit);
  input.addEventListener("keydown", onEnter);
};

// Дожидаемся появления главной страницы перед первым запросом имени.
const launchPreview = document.querySelector(".launch-preview");
// Измеряем элементы главной страницы вместе с их реальными отступами.
function drawLaunchPreview() {
  const frame = launchPreview.getBoundingClientRect();
  const blocks = document.createDocumentFragment();
  function add(rect, radius, inset = 0) {
    if (!rect.width || !rect.height || rect.bottom <= frame.top ||
        rect.top >= frame.bottom || rect.left >= frame.right || rect.right <= frame.left) return;
    const block = document.createElement("i");
    Object.assign(block.style, {
      left: (rect.left - frame.left + inset) + "px",
      top: (rect.top - frame.top + inset) + "px",
      width: (rect.width - 2 * inset) + "px",
      height: (rect.height - 2 * inset) + "px",
      borderRadius: radius
    });
    blocks.append(block);
  }
  document.querySelectorAll(".section2 .box > :is(img, svg)").forEach(icon => {
    const rect = icon.getBoundingClientRect();
    // У иконок сервисов есть прозрачные поля.
    add(rect, "6px", rect.width * 0.2);
  });
  document.querySelectorAll(".section3 .box3 img, .section4 .box4-img-wrap, .section-filters .filter-btn, .section-products .product-img-wrap").forEach(item => {
    const rect = item.getBoundingClientRect();
    if (rect.top < frame.bottom) add(rect, getComputedStyle(item).borderRadius);
  });
  const range = document.createRange();
  document.querySelectorAll(".section2 .box p, .section3 .box3 p, .section4-title, .box4-info > *, .section-products .product-info > *").forEach(label => {
    const rect = label.getBoundingClientRect();
    if (rect.top >= frame.bottom || rect.left >= frame.right || rect.right <= frame.left) return;
    range.selectNodeContents(label);
    const text = range.getBoundingClientRect();
    const left = Math.max(rect.left, text.left);
    const right = Math.min(rect.right, text.right);
    if (right > left) add(new DOMRect(left, rect.top + rect.height * 0.1, right - left, rect.height * 0.8), "4px");
  });
  launchPreview.replaceChildren(blocks);
}
const previewObserver = new ResizeObserver(drawLaunchPreview);
if (launchPreview) {
  drawLaunchPreview();
  document.querySelectorAll(".launch-preview, .section2, .section3, .section4, .section-filters, .section2 .box p").forEach(el => previewObserver.observe(el));
  window.addEventListener("scroll", drawLaunchPreview, { passive: true });
}
const launchAnimations = launchPreview?.getAnimations() ?? [];
Promise.allSettled(launchAnimations.map(animation => animation.finished)).then(() => {
  document.querySelector(".launch-cover")?.remove();
  previewObserver.disconnect();
  window.removeEventListener('scroll', drawLaunchPreview);
  launchPreview?.remove();
  const isPanelLocked = localStorage.getItem("panelLocked") === "true";
  const hasName = localStorage.getItem("panelText");
  if (!isPanelLocked && !hasName) {
    window.openTextModal();
  }
});


// ---------- ВВОД PIN ----------
window.press = function(num){
  if (!pinPanel.classList.contains("show") || checkingPin || deviceRequest) return;

  code += num;
  updateDots();
  del.style.visibility = "visible";

  if (code.length !== 4) return;
  checkingPin = true;

  pinTimer = setTimeout(() => {
    if (code !== correct) {
      resetPin();
      checkingPin = false;
      return;
    }
    loader.classList.add("show");
    pinTimer = setTimeout(() => {
      loader.classList.remove("show");
      pinPanel.classList.remove("show");
      resetPin();
      checkingPin = false;
      if (enrollAfterPin) {
        setupConfirmedByPin = true;
        setupStatus.textContent = "";
        setup.showModal();
        return;
      }
      completeAccess();
    }, 400);
  }, 200);
};

function resetPin() {
  code = "";
  updateDots();
  del.style.visibility = "hidden";
}

// ---------- УДАЛЕНИЕ ----------
window.removeDigit = function(){
  if (checkingPin) return;
  code = code.slice(0, -1);
  updateDots();
  if(code.length === 0) del.style.visibility = "hidden";
};


// ---------- ТОЧКИ ----------
function updateDots(){
  document.querySelectorAll(".dot").forEach((d, i) => {
    d.classList.toggle("active", i < code.length);
  });
}


// ---------- СТРЕЛКА (закрыть Госуслуги) ----------
arrow.onclick = () => closeGos();

// ---------- СТРЕЛКА (закрыть Мой Банк) ----------
arrowBank.onclick = () => closeBank();

// A single gesture belongs to the innermost open screen.
const backActions = new Map([
  [document.getElementById("travel"), () => document.getElementById("travel").dispatchEvent(new Event("cancel", {cancelable:true}))],
  [pinPanel, () => pinCloseBtn?.click()],
  [nextWindow, closeGos],
  [document.getElementById("section2-wind"), () => document.getElementById("gov-history-back").click()],
  [bankWindow, closeBank],
  [qrScreen, closeQR],
  [goldDetail, () => document.getElementById("gold-back").click()],
  [document.querySelector(".con-gos"), () => document.getElementById("x-gos").click()],
  [document.getElementById("con-student"), () => document.getElementById("x-student").click()],
  [document.getElementById("page-transfers"), () => document.getElementById("tr-back").click()],
  [document.getElementById("transfer-search-page"), () => document.getElementById("tr-search-back").click()],
  [document.getElementById("page-messages"), () => window.setActiveTab("home")],
  [document.getElementById("page-services"), () => window.setActiveTab("home")],
  [document.getElementById("chat-kaspi-gold"), () => document.getElementById("chat-back-btn").click()]
]);

let swipeStart;
document.addEventListener("touchstart", event => {
  swipeStart = null;
  if (event.touches.length !== 1 || event.target.closest("input:not(#section-gos input[readonly]), textarea, select, .window-gos, .id-sheet")) return;
  const point = event.touches[0];
  for (let node = event.target; node; node = node.parentElement) {
    if (backActions.has(node)) {
      swipeStart = { screen: node, x: point.clientX, y: point.clientY };
      return;
    }
    if (node.scrollWidth > node.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(node).overflowX)) return;
  }
}, { passive: true });

document.addEventListener("touchcancel", () => { swipeStart = null; });
document.addEventListener("touchend", event => {
  if (!swipeStart) return;
  const { screen, x, y } = swipeStart;
  swipeStart = null;
  const dx = event.changedTouches[0].clientX - x;
  const dy = event.changedTouches[0].clientY - y;
  if (Math.abs(dx) < 55 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
  if (screen === nextWindow && x > 36 && x < window.innerWidth - 24) return;
  if (dx < 0 && x >= window.innerWidth - 24) {
    backActions.get(screen)();
    return;
  }
  if (screen.classList.contains("con-gos") && x > 36) {
    const tab = screen.querySelector(dx < 0 ? "#btn2-gos" : "#btn1-gos");
    if (tab.getAttribute("aria-pressed") !== "true") {
      tab.click();
      return;
    }
  }
  if (screen === goldDetail && (dx < 0 || x > 36)) {
    const active = screen.querySelector('[role="tab"][aria-selected="true"]');
    const next = dx < 0 ? active.nextElementSibling : active.previousElementSibling;
    if (next) {
      next.click();
      return;
    }
  }
  if (dx > 0) backActions.get(screen)();
}, { passive: true });

// ---------- КАМЕРА ----------
let cameraStream = null;

window.startCamera = async function(){
  const video = document.getElementById("qr-video");
  if(cameraStream) return;
  try {
    // ideal вместо exact — работает и на телефоне (задняя) и на компьютере (любая)
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: "environment" } },
      audio: false
    });
    if (!qrScreen.classList.contains("show") || cameraStream) {
      stream.getTracks().forEach(track => track.stop());
      return;
    }
    cameraStream = stream;
    video.srcObject = stream;
  } catch(err) {
    console.warn("Камера недоступна:", err);
  }
};

window.stopCamera = function(){
  const video = document.getElementById("qr-video");
  if(cameraStream){
    cameraStream.getTracks().forEach(t => t.stop());
    cameraStream = null;
    video.srcObject = null;
  }
};


// ---------- ЗАКРЫТИЕ QR ----------
document.getElementById("qr-close-btn").addEventListener("click", closeQR);

// Фонарик (если поддерживается)
document.getElementById("qr-torch-btn").addEventListener("click", async () => {
  if(!cameraStream) return;
  const track = cameraStream.getVideoTracks()[0];
  if(!track) return;
  try {
    const cap = track.getCapabilities();
    if(cap.torch){
      const settings = track.getSettings();
      await track.applyConstraints({ advanced: [{ torch: !settings.torch }] });
    }
  } catch(e) {}
});

});


function initGovServices(screen) {
  const feed = screen.querySelector(".section1-wind");
  const history = screen.querySelector(".section2-wind");
  const nav = screen.querySelector(".gov-categories");
  const list = screen.querySelector("#gov-list");
  const search = screen.querySelector("#gos-search");
  const docs = screen.querySelector(".gov-documents");
  const categories = [
    ["Популярные", "Популярные услуги", "📣", [
      ["Стать самозанятым", "Открыть счёт и начать принимать оплату в Kaspi.kz"],
      ["Переоформление автомобиля"], ["Прописка", "Временная и постоянная"], ["Замена водительских прав"]
    ]],
    ["Справки", "Справки", "📄", [
      ["Справки по недвижимости", "О наличии или отсутствии недвижимости и обременений"],
      ["Социальные справки", "Пенсии, пособия и адресная социальная помощь"],
      ["Медицинские справки", "Наркодиспансер, тубдиспансер и психдиспансер"],
      ["Справка о несудимости"]
    ]],
    ["Авто", "Авто", "🚗", [["Переоформление автомобиля"], ["Замена водительских прав"], ["Штрафы"]]],
    ["Жилье", "Жилье", "🏠", [["Проверка прописки"], ["Прописка", "Временная и постоянная"], ["Снятие с прописки"], ["Справки по недвижимости"]]],
    ["Семья", "Семья", "👪", [["Регистрация рождения ребёнка"], ["Подача заявления на брак"], ["Очередь в детский сад"]]],
    ["Здоровье", "Здоровье", "❤️", [["Прикрепление к медорганизации"], ["Проверка прикрепления к медорганизации"], ["Медицинские справки"]]],
    ["Пособия", "Пособия и выплаты", "💸", [["Выплата по беременности"], ["Пособия на ребёнка"], ["Выплаты при потере работы"]]],
    ["Бизнес", "Бизнес", "💼", [["Регистрация ИП"], ["Изменение реквизитов ИП"], ["Стать самозанятым"]]],
    ["Платежи", "Платежи", "💳", [["Проверка статуса застрахованности", "Статус ОСМС"], ["Взносы на медстрахование"], ["Добровольные пенсионные взносы"], ["Отчисления для самозанятых"], ["Штрафы"], ["Платежи для ИП"]]],
    ["Другие", "Другие", "•••", [["Общественные организации"], ["Закон и порядок", "Обращение в полицию"]]]
  ];
  const serviceIcons = [
    [/авто|прав|штраф/i, "M3 15v-4l3-6h12l3 6v4M3 11h18v7H3zM6 14h2m8 0h2M5 18v2m14-2v2"],
    [/пропис|недвижим/i, "M2 11l10-8 10 8M5 10v11h14V10M10 21v-7h4v7"],
    [/самозанят|ИП|брак|ребён|организаци/i, "M14 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M3 21v-2q0-6 8-6M13 15h9v6h-9zM16 15v-2h3v2"],
    [/мед|здоров|беремен/i, "M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z"],
    [/выплат|взнос|платеж|отчислен/i, "M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2M2 10h20M6 15h5"]
  ];
  const groups = categories.map(([label, heading, symbol, services], index) => {
    const button = document.createElement("button");
    const icon = document.createElement("span");
    icon.setAttribute("aria-hidden", "true");
    if (index < 4) {
      const image = document.createElement("img");
      image.src = "./img/gos/image " + (index + 1) + ".png";
      image.alt = "";
      icon.append(image);
    } else icon.textContent = symbol;
    button.append(icon, label);
    nav.append(button);
    const group = document.createElement("div");
    group.className = "gov-group";
    const title = document.createElement("h2");
    title.textContent = heading;
    group.append(title);
    for (const [name, subtitle] of services) {
      const row = document.createElement("details");
      const summary = document.createElement("summary");
      const text = document.createElement("span");
      text.textContent = name;
      if (subtitle) {
        const small = document.createElement("small");
        small.textContent = subtitle;
        text.append(small);
      }
      const note = document.createElement("p");
      note.textContent = "В демоверсии доступен только просмотр каталога.";
      const iconPath = serviceIcons.find(([pattern]) => pattern.test(name))?.[1];
      if (iconPath) {
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        const path = document.createElementNS(svg.namespaceURI, "path");
        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("aria-hidden", "true");
        path.setAttribute("d", iconPath);
        svg.append(path);
        summary.append(svg);
      }
      summary.append(text);
      row.append(summary, note);
      group.append(row);
    }
    list.append(group);
    button.addEventListener("click", () => {
      feed.scrollTop = group.offsetTop - nav.offsetHeight;
      highlight(button);
    });
    return { group, button };
  });

  let current;
  function highlight(button) {
    if (current === button) return;
    current?.removeAttribute("aria-current");
    current = button;
    if (!button) return;
    button.setAttribute("aria-current", "true");
    nav.scrollLeft = button.offsetLeft - (nav.clientWidth - button.offsetWidth) / 2;
  }
  function syncCategory() {
    const visible = groups.filter(item => !item.group.hidden);
    const atEnd = feed.scrollTop > 0 && feed.scrollTop + feed.clientHeight >= feed.scrollHeight - 2;
    let active = visible[0];
    for (const item of visible) {
      if (atEnd || item.group.offsetTop <= feed.scrollTop + nav.offsetHeight + 2) active = item;
    }
    highlight(active?.button);
  }
  feed.addEventListener("scroll", syncCategory, { passive: true });
  highlight(groups[0].button);
  const normalize = value => value.toLowerCase().replaceAll("ё", "е").trim();
  search.addEventListener("input", () => {
    const query = normalize(search.value);
    docs.hidden = Boolean(query);
    for (const { group, button } of groups) {
      const rows = Array.from(group.querySelectorAll("details"));
      const matchesGroup = normalize(group.querySelector("h2").textContent).includes(query);
      for (const row of rows) {
        row.hidden = !matchesGroup && !normalize(row.querySelector("summary").textContent).includes(query);
      }
      group.hidden = button.hidden = rows.every(row => row.hidden);
    }
    nav.hidden = !groups.some(item => !item.group.hidden);
    screen.querySelector("#gov-empty").hidden = !nav.hidden;
    feed.scrollTop = 0;
    syncCategory();
  });
  screen.querySelector("#gov-all-docs").onclick = event => {
    const expanded = docs.classList.toggle("expanded");
    event.currentTarget.setAttribute("aria-expanded", String(expanded));
    event.currentTarget.textContent = expanded ? "Свернуть" : "Все документы";
  };
  screen.querySelector("#btn-passport").onclick = () => {
    const note = screen.querySelector("#gov-passport-note");
    note.hidden = !note.hidden;
  };
  const tabs = screen.querySelector(".gov-tabs");
  const requests = screen.querySelector("#gov-requests");
  const servicesTab = screen.querySelector("#btn1-wind");
  const requestsTab = screen.querySelector("#btn2-wind");
  function selectRequests(selected) {
    screen.classList.add("gov-ready");
    screen.classList.toggle("show-requests", selected);
    servicesTab.setAttribute("aria-pressed", String(!selected));
    requestsTab.setAttribute("aria-pressed", String(selected));
    feed.inert = selected;
    requests.inert = !selected;
  }
  servicesTab.onclick = () => {
    if (!feed.inert) feed.scrollTop = 0;
    selectRequests(false);
  };
  requestsTab.onclick = () => selectRequests(true);
  const historyButton = screen.querySelector("#gov-history-open");
  const back = screen.querySelector("#gov-history-back");
  function showHistory(open) {
    history.inert = !open;
    history.classList.toggle("is-open", open);
    requests.inert = open;
    tabs.inert = open;
    screen.querySelector(".gov-top").inert = open;
    (open ? back : historyButton).focus({ preventScroll: true });
  }
  historyButton.onclick = () => showHistory(true);
  back.onclick = () => showHistory(false);
  screen.addEventListener("keydown", event => {
    if (event.key === "Escape" && !history.inert) showHistory(false);
  });
  document.querySelector(".footer").addEventListener("click", () => {
    if (!screen.classList.contains("show")) return;
    if (!history.inert) showHistory(false);
    screen.classList.remove("show");
  });
}

initGovServices(document.getElementById("next-window"));

// ======== НАВИГАЦИЯ ВКЛАДОК ========
document.addEventListener('DOMContentLoaded', function () {

  const pages = {
    search: document.getElementById('transfer-search-page'),
    transfers: document.getElementById('page-transfers'),
    messages: document.getElementById('page-messages'),
    services:  document.getElementById('page-services'),
  };

  const tabs = {
    home:     document.getElementById('btn-home'),
    messages: document.getElementById('btn-messages'),
    services: document.getElementById('btn-services'),
  };

  const allTabBtns = document.querySelectorAll('.footer .a p');

  let previewTimer;
  function setActiveTab(name, destination = name) {
    clearTimeout(previewTimer);
    document.body.classList.remove('preview-shop');
    if (destination === 'shop') {
      document.body.classList.add('preview-shop');
      previewTimer = setTimeout(() => document.body.classList.remove('preview-shop'), 650);
    }
    allTabBtns.forEach(p => p.style.color = '');

    if (name === 'home') {
      if (tabs.home) tabs.home.querySelector('p').style.color = 'red';
    } else if (name === 'messages') {
      if (tabs.messages) tabs.messages.querySelector('p').style.color = 'red';
    } else if (name === 'services') {
      if (tabs.services) tabs.services.querySelector('p').style.color = 'red';
    }

    for (const [key, page] of Object.entries(pages)) {
      page?.classList.toggle('page-open', key === name);
    }
  }

  window.setActiveTab = setActiveTab;

  if (tabs.home) tabs.home.querySelector('p').style.color = 'red';

  if (tabs.home)     tabs.home.addEventListener('click',     () => setActiveTab('home'));
  if (tabs.messages) tabs.messages.addEventListener('click', () => setActiveTab('messages'));
  if (tabs.services) tabs.services.addEventListener('click', () => setActiveTab('services'));

});


// ======== ЧАТ KASPI GOLD ========
document.addEventListener('DOMContentLoaded', function () {

  const chatScreen    = document.getElementById('chat-kaspi-gold');
  const chatMessages  = document.getElementById('chat-messages');
  const chatBackBtn   = document.getElementById('chat-back-btn');
  const scrollDownBtn = document.getElementById('chat-scroll-down');

  // Первый элемент в списке сообщений — Kaspi Gold
  const kaspiGoldItem = document.querySelector('#page-messages .msg-item');

  function openChat() {
    setTimeout(() => {
      chatScreen.classList.add('chat-open');
      if (scrollDownBtn) scrollDownBtn.classList.remove('visible');
      requestAnimationFrame(() => {
        chatMessages.scrollTop = chatMessages.scrollHeight;
      });
    }, 75);
  }

  function closeChat() {
    setTimeout(() => {
      chatScreen.classList.remove('chat-open');
    }, 75);
  }

  if (kaspiGoldItem) {
    kaspiGoldItem.addEventListener('click', openChat);
  }

  if (chatBackBtn) {
    chatBackBtn.addEventListener('click', closeChat);
  }

  // Кнопка прокрутки вниз
  if (scrollDownBtn && chatMessages) {
    scrollDownBtn.addEventListener('click', () => {
      chatMessages.scrollTo({ top: chatMessages.scrollHeight, behavior: 'smooth' });
    });

    chatMessages.addEventListener('scroll', () => {
      const distFromBottom = chatMessages.scrollHeight - chatMessages.scrollTop - chatMessages.clientHeight;
      if (distFromBottom > 80) {
        scrollDownBtn.classList.add('visible');
      } else {
        scrollDownBtn.classList.remove('visible');
      }
    }, { passive: true });
  }

});

document.addEventListener("DOMContentLoaded", () => {
  function shuffle(cards) {
    for (let end = cards.length - 1; end > 0; end--) {
      const index = Math.floor(Math.random() * (end + 1));
      [cards[end], cards[index]] = [cards[index], cards[end]];
    }
    return cards;
  }

  const recent = document.querySelector(".section4-scroll");
  if (recent) {
    recent.replaceChildren(...shuffle([...recent.children]));
  }

  const rows = Array.from(document.querySelectorAll(".section-products > .product-row"));
  const rowSizes = rows.map(row => row.childElementCount);
  const cards = shuffle(rows.flatMap(row => [...row.children]));
  let offset = 0;

  rows.forEach((row, index) => {
    const nextOffset = offset + rowSizes[index];
    row.replaceChildren(...cards.slice(offset, nextOffset));
    offset = nextOffset;
  });
});
