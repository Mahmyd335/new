const idScreen = document.querySelector(".con-gos");
const idView = document.getElementById("id-view");
const idFields = document.getElementById("section-gos");
const idSheet = document.getElementById("window-gos");
const idNotice = document.getElementById("id-notice");
const idTabs = idScreen.querySelectorAll(".id-tabs button");
const presentPhoto = document.getElementById("footerBtn1-gos");
const sharePhoto = document.getElementById("footerBtn2-gos");
const shareFields = document.getElementById("footerBtn3-gos");
let noticeTimer;

function notifyDocument(message) {
  clearTimeout(noticeTimer);
  idNotice.textContent = message;
  if (message) noticeTimer = setTimeout(() => idNotice.textContent = "", 2400);
}

function showDocumentFields(show) {
  idScreen.classList.toggle("show-fields", show);
  idView.inert = show;
  idFields.inert = !show;
  presentPhoto.hidden = sharePhoto.hidden = show;
  shareFields.hidden = !show;
  idTabs[0].setAttribute("aria-pressed", String(!show));
  idTabs[1].setAttribute("aria-pressed", String(show));
  notifyDocument("");
}

idTabs[0].onclick = () => showDocumentFields(false);
idTabs[1].onclick = () => showDocumentFields(true);
const sampleNumber = document.getElementById("id-sample-number");
let presentationTimer;
presentPhoto.onclick = () => {
  if (idSheet.open) return;
  clearTimeout(presentationTimer);
  let nextNumber;
  do {
    nextNumber = getRandomNumberString(6);
  } while (nextNumber === sampleNumber.textContent);
  sampleNumber.textContent = nextNumber;
  idSheet.classList.add("loading");
  idSheet.showModal();
  presentationTimer = setTimeout(() => idSheet.classList.remove("loading"), 550);
};
idSheet.addEventListener("close", () => {
  if (idSheet.open) return;
  clearTimeout(presentationTimer);
  idSheet.classList.remove("loading");
});
idSheet.addEventListener("touchstart", event => event.stopPropagation());
document.getElementById("closeBtnGos").onclick = () => idSheet.close();
idSheet.addEventListener("click", event => {
  if (event.target === idSheet && event.clientY < idSheet.getBoundingClientRect().top) idSheet.close();
});

for (const row of idFields.querySelectorAll(".section2-block-gos")) {
  const input = row.querySelector("input");
  const label = row.querySelector("p").textContent;
  input.setAttribute("aria-label", label);
  const copy = row.querySelector("button");
  copy.setAttribute("aria-label", "Скопировать " + label);
  copy.onclick = async () => {
    if (!input.value.trim()) return notifyDocument("Поле не заполнено");
    try {
      await navigator.clipboard.writeText(input.value);
      notifyDocument("Скопировано");
    } catch {
      input.focus();
      input.select();
      notifyDocument("Выберите «Скопировать»");
    }
  };
}

async function shareDocument(data) {
  try {
    if (!navigator.share || (navigator.canShare && !navigator.canShare(data))) {
      return notifyDocument("Отправка недоступна в этом браузере");
    }
    await navigator.share(data);
  } catch (error) {
    if (error.name !== "AbortError") notifyDocument("Не удалось отправить");
  }
}

sharePhoto.onclick = async () => {
  const image = document.getElementById("docImg1");
  if (!image.src.startsWith("data:image/")) return notifyDocument("Сначала добавьте фото");
  try {
    const blob = await (await fetch(image.src)).blob();
    const file = new File([blob], "photo.jpg", { type: blob.type });
    await shareDocument({ files: [file] });
  } catch {
    notifyDocument("Не удалось открыть фото");
  }
};

shareFields.onclick = () => {
  const text = Array.from(idFields.querySelectorAll("input"), field => field.value.trim())
    .filter(Boolean).join("\n");
  if (text) shareDocument({ text });
  else notifyDocument("Заполните реквизиты");
};

function getRandomDigit() {
  return Math.floor(Math.random() * 10);
}

function getRandomNumberString(length) {
  let result = '';
  for (let i = 0; i < length; i++) {
    result += getRandomDigit();
  }
  return result;
}

const zoomAreaGos = document.querySelector('.doc-photo-wrap');

let scaleGos = 1;
let startDistanceGos = 0;
let originXGos = 0;
let originYGos = 0;

zoomAreaGos.addEventListener('touchstart', e => {
  if (e.touches.length === 2) {
    startDistanceGos = getDistance(e.touches[0], e.touches[1]);

    const rect = zoomAreaGos.getBoundingClientRect();
    originXGos = ((e.touches[0].clientX + e.touches[1].clientX) / 2) - rect.left;
    originYGos = ((e.touches[0].clientY + e.touches[1].clientY) / 2) - rect.top;
  }
}, { passive: false });

zoomAreaGos.addEventListener('touchmove', e => {
  if (e.touches.length === 2) {
    e.preventDefault();

    const newDistance = getDistance(e.touches[0], e.touches[1]);
    scaleGos *= newDistance / startDistanceGos;
    scaleGos = Math.min(Math.max(scaleGos, 1), 5);

    zoomAreaGos.style.transformOrigin = `${originXGos}px ${originYGos}px`;
    zoomAreaGos.style.transform = `scale(${scaleGos})`;

    startDistanceGos = newDistance;
  }
}, { passive: false });

function getDistance(t1, t2) {
  return Math.hypot(
    t2.clientX - t1.clientX,
    t2.clientY - t1.clientY
  );
}














const idLoader = document.getElementById("loader-screen");
const idIntro = document.getElementById("pre-section");
const idBar = idLoader.querySelector(".loader-bar");
let idTimers = [];

function dismissDocument() {
  idTimers.forEach(clearTimeout);
  idTimers = [];
  idScreen.classList.remove("show");
  idLoader.classList.remove("show");
  idIntro.style.display = "none";
  idIntro.classList.remove("id-intro");
  notifyDocument("");
}

document.getElementById("btn-gos").onclick = () => {
  dismissDocument();
  showDocumentFields(false);
  scaleGos = 1;
  zoomAreaGos.style.transform = "";
  idFields.scrollTop = 0;
  idBar.style.width = "0%";
  idLoader.classList.add("show");
  idIntro.classList.add("id-intro");
  idTimers = [
    setTimeout(() => idBar.style.width = "100%", 100),
    setTimeout(() => idIntro.style.display = "block", 850),
    setTimeout(() => {
      idScreen.classList.add("show");
      idIntro.style.display = "none";
    }, 1750),
    setTimeout(() => idLoader.classList.remove("show"), 2350)
  ];
};
document.getElementById("x-gos").onclick = dismissDocument;
document.getElementById("id-intro-close").onclick = dismissDocument;

// Открытие экрана студенческого билета с анимацией загрузки
const btnStudent = document.getElementById("btn-student");
if (btnStudent) {
	btnStudent.addEventListener("click", function(){
		let loader = document.getElementById("loader-screen");
		let bar = document.querySelector(".loader-bar");
		let pre = document.getElementById("pre-section");
		let page = document.getElementById("con-student");

		bar.style.width = "0%";
		loader.classList.remove("show");
		page.classList.remove("show");
		pre.style.display = "none";

		setTimeout(()=>{
			loader.classList.add("show");
		}, 80);

		setTimeout(()=>{
			bar.style.width = "100%";
		}, 400);

		setTimeout(()=>{
			pre.style.display = "block";
		}, 900);

		setTimeout(()=>{
			page.classList.add("show");
		}, 1500);
	});
}

const xStudent = document.getElementById("x-student");
if (xStudent) {
	xStudent.addEventListener("click", function(){
		setTimeout(()=>{
			let loader = document.getElementById("loader-screen");
			let pre = document.getElementById("pre-section");
			let page = document.getElementById("con-student");

			page.classList.remove("show");
			loader.classList.remove("show");
			pre.style.display = "none";
		}, 75);
	});
}











const saveBtn = document.getElementById("saveBtn")
const inputs = document.querySelectorAll(".block-text2-gos")

// ===== фото документов: вставить можно один раз, потом заменить нельзя =====
function compressImage(file, maxSide, quality){
  return new Promise((resolve, reject)=>{
    const reader = new FileReader()
    reader.onerror = reject
    reader.onload = e => {
      const im = new Image()
      im.onerror = reject
      im.onload = () => {
        const k = Math.min(1, maxSide / Math.max(im.width, im.height))
        const c = document.createElement("canvas")
        c.width = Math.round(im.width * k)
        c.height = Math.round(im.height * k)
        const ctx = c.getContext("2d")
        ctx.fillStyle = "#fff"
        ctx.fillRect(0, 0, c.width, c.height)
        ctx.drawImage(im, 0, 0, c.width, c.height)
        resolve(c.toDataURL("image/jpeg", quality))
      }
      im.src = e.target.result
    }
    reader.readAsDataURL(file)
  })
}

function initDocPhoto(n){
  const key = "docImg" + n
  const img = document.getElementById("docImg" + n)
  const input = document.getElementById("imgUpload" + n)
  const btn = document.getElementById("docAddBtn" + n)

  function showLocked(src){
    img.src = src
    img.style.display = "block"
    btn.style.display = "none"
    input.disabled = true
  }

  // уже сохранённое фото - показываем и блокируем замену
  const saved = localStorage.getItem(key)
  if(saved){
    showLocked(saved)
  }

  btn.addEventListener("click", () => {
    if(localStorage.getItem(key)) return
    input.click()
  })

  input.addEventListener("change", async function(){
    const file = this.files[0]
    if(!file || localStorage.getItem(key)) return

    try{
      const data = await compressImage(file, 1600, 0.85)
      localStorage.setItem(key, data)   // сохраняем навсегда
      showLocked(data)
    }catch(err){
      console.error("Не удалось сохранить фото:", err)
      alert("Не удалось сохранить фото. Попробуйте другое изображение.")
    }
    this.value = ""
  })
}

initDocPhoto(1);

// ===== Фото студенческого билета =====
function initStudentDocPhoto() {
  const key = "docImgStudent";
  const img = document.getElementById("studentDocImg");
  const input = document.getElementById("studentImgUpload");
  const btn = document.getElementById("studentAddBtn");
  if (!img || !input || !btn) return;

  function showLocked(src) {
    img.src = src;
    img.style.display = "block";
    btn.style.display = "none";
    input.disabled = true;
  }

  const saved = localStorage.getItem(key);
  if (saved) {
    showLocked(saved);
  }

  btn.addEventListener("click", () => {
    if (localStorage.getItem(key)) return;
    input.click();
  });

  input.addEventListener("change", async function() {
    const file = this.files[0];
    if (!file || localStorage.getItem(key)) return;

    try {
      const data = await compressImage(file, 1600, 0.85);
      localStorage.setItem(key, data);
      showLocked(data);
    } catch(err) {
      console.error("Не удалось сохранить фото студенческого билета:", err);
      alert("Не удалось сохранить фото. Попробуйте другое изображение.");
    }
    this.value = "";
  });
}

initStudentDocPhoto();

// просим браузер не удалять сохранённые данные автоматически
if(navigator.storage && navigator.storage.persist){
  navigator.storage.persist().catch(()=>{})
}


// Функция обновления отображения профиля в Сервисах и в PIN-панели
function updateProfileDisplay(){
  const srvUserName = document.getElementById("srv-user-name");
  const srvUserSettings = document.getElementById("srv-user-settings");
  const panelInputEl = document.getElementById("panelInput");
  const modalInputEl = document.getElementById("textModalInput");
  const isPanelLocked = localStorage.getItem("panelLocked") === "true";
  const savedText = localStorage.getItem("panelText");
  const draftText = localStorage.getItem("panelTextDraft");

  if(isPanelLocked && savedText){
    if(srvUserName) srvUserName.textContent = savedText;
    if(srvUserSettings) srvUserSettings.style.display = "block";
    if(panelInputEl){
      panelInputEl.value = savedText;
      panelInputEl.disabled = true;
      panelInputEl.readOnly = true;
    }
    if(modalInputEl){
      modalInputEl.value = savedText;
    }
  } else if(draftText){
    if(srvUserName) srvUserName.textContent = draftText;
    if(srvUserSettings) srvUserSettings.style.display = "block";
    if(panelInputEl){
      panelInputEl.value = draftText;
    }
    if(modalInputEl){
      modalInputEl.value = draftText;
    }
  } else {
    if(srvUserName) srvUserName.textContent = "Вход/Регистрация";
    if(srvUserSettings) srvUserSettings.style.display = "none";
  }
}

// Привязка ввода в panelInput к черновику
const panelInputEl = document.getElementById("panelInput");
if(panelInputEl){
  panelInputEl.addEventListener("input", () => {
    if(localStorage.getItem("panelLocked") !== "true"){
      const val = panelInputEl.value.trim();
      localStorage.setItem("panelTextDraft", val);
      updateProfileDisplay();
    }
  });
}

// Кнопка сохранить в гос секции
if(saveBtn){
  saveBtn.addEventListener("click", function(){
    localStorage.removeItem("gosReset");

    // 1. Сохраняем поля документов в гос секции и блокируем
    inputs.forEach((inp, index)=>{
      localStorage.setItem("input"+index, inp.value);
      inp.readOnly = true;
    });

    // 2. Получаем вписанный текст (из модалки, panelInput или сохраненного черновика)
    const modalInputEl = document.getElementById("textModalInput");
    let finalText = "";
    if(modalInputEl && modalInputEl.value.trim()){
      finalText = modalInputEl.value.trim();
    } else if(panelInputEl && panelInputEl.value.trim()){
      finalText = panelInputEl.value.trim();
    } else if(localStorage.getItem("panelTextDraft")){
      finalText = localStorage.getItem("panelTextDraft");
    } else if(localStorage.getItem("panelText")){
      finalText = localStorage.getItem("panelText");
    }

    if(finalText){
      localStorage.setItem("panelText", finalText);
    }
    localStorage.setItem("panelLocked", "true");
    localStorage.setItem("locked", "true");

    if(panelInputEl){
      if(finalText) panelInputEl.value = finalText;
      panelInputEl.disabled = true;
      panelInputEl.readOnly = true;
    }

    updateProfileDisplay();

    // Скрываем кнопку "Сохранить"
    saveBtn.style.display = "none";
  });
}

// Загрузка состояния при открытии страницы
function loadSavedAppState(){
  const isReset = localStorage.getItem("gosReset") === "true";
  const isLocked = localStorage.getItem("locked") === "true";

  // Восстанавливаем поля документов
  inputs.forEach((input, index)=>{
    const savedText = localStorage.getItem("input"+index);
    if(savedText !== null && !isReset){
      input.value = savedText;
    } else if(isReset && savedText === null){
      input.value = "";
    }
  });

  // Если заблокировано — фиксируем readonly и скрываем кнопку сохранить
  if(isLocked){
    inputs.forEach(input=>{
      input.readOnly = true;
    });
    if(saveBtn) saveBtn.style.display = "none";
  } else {
    inputs.forEach(input=>{
      input.readOnly = false;
    });
    if(saveBtn) saveBtn.style.display = "block";
  }

  // Обновляем профиль (Вход/Регистрация или имя)
  updateProfileDisplay();
}

window.addEventListener("load", loadSavedAppState);
document.addEventListener("DOMContentLoaded", loadSavedAppState);

// ===== Сброс данных Удостоверения личности и профиля по клику на карточку Dyson =====
function resetGosuslugiID(){
  // 1. Очищаем сохранённое фото удостоверения и восстанавливаем кнопку добавления
  localStorage.removeItem("docImg1");
  const docImg = document.getElementById("docImg1");
  if(docImg){
    docImg.src = "";
    docImg.style.display = "none";
  }
  const docAddBtn = document.getElementById("docAddBtn1");
  if(docAddBtn){
    docAddBtn.style.display = "flex";
  }
  const imgUpload = document.getElementById("imgUpload1");
  if(imgUpload){
    imgUpload.disabled = false;
    imgUpload.value = "";
  }

  // 1.1 Очищаем сохранённое фото студенческого билета
  localStorage.removeItem("docImgStudent");
  const studentImg = document.getElementById("studentDocImg");
  if(studentImg){
    studentImg.src = "";
    studentImg.style.display = "none";
  }
  const studentBtn = document.getElementById("studentAddBtn");
  if(studentBtn){
    studentBtn.style.display = "flex";
  }
  const studentUpload = document.getElementById("studentImgUpload");
  if(studentUpload){
    studentUpload.disabled = false;
    studentUpload.value = "";
  }

  // 2. Снимаем блокировку полей и очищаем значения
  localStorage.removeItem("locked");
  localStorage.setItem("gosReset", "true");
  inputs.forEach((inp, index)=>{
    localStorage.removeItem("input" + index);
    inp.readOnly = false;
    inp.value = "";
  });

  // 3. Возвращаем кнопку "Сохранить"
  if(saveBtn){
    saveBtn.style.display = "block";
  }

  // 4. Сброс имени пользователя и профиля (Сервисы и PIN)
  localStorage.removeItem("panelText");
  localStorage.removeItem("panelTextDraft");
  localStorage.removeItem("panelLocked");
  const srvUserName = document.getElementById("srv-user-name");
  const srvUserSettings = document.getElementById("srv-user-settings");
  const panelInputEl = document.getElementById("panelInput");
  const modalInputEl = document.getElementById("textModalInput");
  if(srvUserName) srvUserName.textContent = "Вход/Регистрация";
  if(srvUserSettings) srvUserSettings.style.display = "none";
  if(panelInputEl){
    panelInputEl.value = "";
    panelInputEl.disabled = false;
    panelInputEl.readOnly = false;
  }
  if(modalInputEl){
    modalInputEl.value = "";
  }

  // 5. Легкий тактильный виброотклик (если поддерживается)
  if(navigator.vibrate){
    try { navigator.vibrate(50); } catch(e){}
  }
}

// Привязываем клик к карточке Dyson Airwrap на главной
function initDysonResetListener(){
  const cardDysonReset = document.getElementById("card-dyson-reset");
  if(cardDysonReset){
    cardDysonReset.addEventListener("click", event => {
      if (event.target.closest("a")) return;
      resetGosuslugiID();
    });
  }
}

initDysonResetListener();
document.addEventListener("DOMContentLoaded", initDysonResetListener);

// Горизонтальный скролл мышью / тачем для карточек документов
function initCardsScroll() {
  const container = document.querySelector(".wind-cards-scroll");
  if (!container || container.dataset.scrollInited) return;
  container.dataset.scrollInited = "true";

  let isDown = false;
  let startX = 0;
  let scrollLeft = 0;
  let hasMoved = false;

  container.addEventListener("mousedown", (e) => {
    isDown = true;
    hasMoved = false;
    startX = e.pageX - container.offsetLeft;
    scrollLeft = container.scrollLeft;
  });

  window.addEventListener("mouseup", () => {
    isDown = false;
  });

  container.addEventListener("mousemove", (e) => {
    if (!isDown) return;
    const x = e.pageX - container.offsetLeft;
    const walk = (x - startX);
    if (Math.abs(walk) > 3) {
      hasMoved = true;
    }
    container.scrollLeft = scrollLeft - walk;
  });

  container.addEventListener("click", (e) => {
    if (hasMoved) {
      e.stopPropagation();
      hasMoved = false;
    }
  }, true);
}

initCardsScroll();
document.addEventListener("DOMContentLoaded", initCardsScroll);

// ===== QR-код и отправка для студенческого билета =====
function initStudentActions() {
  const fBtn1Student = document.getElementById("footerBtn1-student");
  const text4Student = document.querySelector("#window-student .text4-student");
  if (fBtn1Student) {
    fBtn1Student.addEventListener("click", function(){
      if (text4Student) {
        text4Student.textContent = getRandomNumberString(6);
      }
      const winStudent = document.getElementById("window-student");
      if (winStudent) winStudent.classList.add("active");
    });
  }

  const closeBtnStudent = document.getElementById("closeBtnStudent");
  if (closeBtnStudent) {
    closeBtnStudent.addEventListener("click", function(){
      const winStudent = document.getElementById("window-student");
      if (winStudent) winStudent.classList.remove("active");
    });
  }

  const fBtn2Student = document.getElementById("footerBtn2-student");
  if (fBtn2Student) {
    fBtn2Student.addEventListener("click", async function(){
      const saved = localStorage.getItem("docImgStudent");
      if (saved && navigator.share) {
        try {
          const res = await fetch(saved);
          const blob = await res.blob();
          const file = new File([blob], "student_card.jpg", { type: "image/jpeg" });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({
              title: "Студенческий билет",
              files: [file]
            });
            return;
          }
        } catch(e) {}
      }
      alert("Документ готов к отправке.");
    });
  }
}

initStudentActions();
document.addEventListener("DOMContentLoaded", initStudentActions);


// ===== Управление балансами "Мой Банк" (Kaspi Gold, Депозит 1, Kaspi Бонус) =====
const DEFAULT_BANK_GOLD = "925 411,94 ₸";
const DEFAULT_BANK_DEPOSIT = "780 000,45 ₸";
const DEFAULT_BANK_BONUS = "0 Б";

function formatBonusHtml(bonusStr) {
  if (!bonusStr) return '0 <span class="bank-bonus-currency">Б</span>';
  const trimmed = bonusStr.trim();
  if (trimmed.endsWith("Б")) {
    const numPart = trimmed.slice(0, -1).trim();
    return numPart + ' <span class="bank-bonus-currency">Б</span>';
  }
  return trimmed;
}

function updateBankDisplay() {
  const isReset = localStorage.getItem("bankReset") === "true";
  const isLocked = localStorage.getItem("bankLocked") === "true";

  const valGoldEl = document.getElementById("bank-val-gold");
  const valDepositEl = document.getElementById("bank-val-deposit");
  const valBonusEl = document.getElementById("bank-val-bonus");

  const inputGold = document.getElementById("bank-input-gold");
  const inputDeposit = document.getElementById("bank-input-deposit");
  const inputBonus = document.getElementById("bank-input-bonus");

  const saveBtn = document.getElementById("bank-save-btn");
  const chatGold = document.getElementById("chat-gold-amount");

  if (!valGoldEl || !inputGold) return;

  let currentGold = localStorage.getItem("bankGold");
  let currentDeposit = localStorage.getItem("bankDeposit");
  let currentBonus = localStorage.getItem("bankBonus");

  if (currentGold === null) {
    currentGold = DEFAULT_BANK_GOLD;
  }
  if (currentDeposit === null) {
    currentDeposit = DEFAULT_BANK_DEPOSIT;
  }
  if (currentBonus === null) {
    currentBonus = DEFAULT_BANK_BONUS;
  }

  // Обновляем текстовые элементы
  valGoldEl.textContent = currentGold;
  valDepositEl.textContent = currentDeposit;
  valBonusEl.innerHTML = formatBonusHtml(currentBonus);

  if (chatGold) {
    chatGold.textContent = currentGold;
  }

  // Обновляем инпуты
  inputGold.value = currentGold;
  inputDeposit.value = currentDeposit;
  inputBonus.value = currentBonus;

  // Режим редактирования: если был вызван сброс и ещё не заблокировано
  const isEditing = isReset && !isLocked;

  if (isEditing) {
    valGoldEl.style.display = "none";
    valDepositEl.style.display = "none";
    valBonusEl.style.display = "none";

    inputGold.style.display = "block";
    inputDeposit.style.display = "block";
    inputBonus.style.display = "block";

    if (saveBtn) saveBtn.style.display = "flex";
  } else {
    valGoldEl.style.display = "block";
    valDepositEl.style.display = "block";
    valBonusEl.style.display = "block";

    inputGold.style.display = "none";
    inputDeposit.style.display = "none";
    inputBonus.style.display = "none";

    if (saveBtn) saveBtn.style.display = "none";
  }
}

function resetBankBalances() {
  // Обнуляем три счёта до 0 и открываем возможность редактирования
  localStorage.setItem("bankReset", "true");
  localStorage.setItem("bankLocked", "false");
  localStorage.setItem("bankGold", "0 ₸");
  localStorage.setItem("bankDeposit", "0 ₸");
  localStorage.setItem("bankBonus", "0 Б");

  updateBankDisplay();

  // Виброотклик подтверждения сброса
  if (navigator.vibrate) {
    try { navigator.vibrate([40, 50, 40]); } catch(e){}
  }
}

function saveBankBalances() {
  const inputGold = document.getElementById("bank-input-gold");
  const inputDeposit = document.getElementById("bank-input-deposit");
  const inputBonus = document.getElementById("bank-input-bonus");

  let gVal = inputGold ? inputGold.value.trim() : "0 ₸";
  let dVal = inputDeposit ? inputDeposit.value.trim() : "0 ₸";
  let bVal = inputBonus ? inputBonus.value.trim() : "0 Б";

  if (!gVal) gVal = "0 ₸";
  else if (!gVal.includes("₸")) gVal = gVal + " ₸";

  if (!dVal) dVal = "0 ₸";
  else if (!dVal.includes("₸")) dVal = dVal + " ₸";

  if (!bVal) bVal = "0 Б";
  else if (!bVal.includes("Б")) bVal = bVal + " Б";

  localStorage.setItem("bankGold", gVal);
  localStorage.setItem("bankDeposit", dVal);
  localStorage.setItem("bankBonus", bVal);
  localStorage.setItem("bankLocked", "true");

  updateBankDisplay();

  if (navigator.vibrate) {
    try { navigator.vibrate(50); } catch(e){}
  }
}

function initBankBalanceManager() {
  updateBankDisplay();

  const saveBtn = document.getElementById("bank-save-btn");
  if (saveBtn && !saveBtn.dataset.listenerAdded) {
    saveBtn.dataset.listenerAdded = "true";
    saveBtn.addEventListener("click", function(e) {
      e.stopPropagation();
      saveBankBalances();
    });
  }

  [
    document.getElementById("bank-input-gold"),
    document.getElementById("bank-input-deposit"),
    document.getElementById("bank-input-bonus")
  ].forEach(function(inp) {
    if (inp && !inp.dataset.initEvents) {
      inp.dataset.initEvents = "true";
      inp.addEventListener("click", function(e) {
        e.stopPropagation();
      });
      inp.addEventListener("focus", function() {
        inp.select();
      });
      inp.addEventListener("keydown", function(e) {
        if (e.key === "Enter") {
          inp.blur();
          saveBankBalances();
        }
      });
    }
  });

  const cardCharger = document.getElementById("card-charger-reset");
  if (cardCharger && !cardCharger.dataset.listenerAdded) {
    cardCharger.dataset.listenerAdded = "true";
    cardCharger.addEventListener("click", function(event) {
      if (event.target.closest("a")) return;
      resetBankBalances();
    });
  }
}

initBankBalanceManager();
document.addEventListener("DOMContentLoaded", initBankBalanceManager);
window.addEventListener("load", initBankBalanceManager);
