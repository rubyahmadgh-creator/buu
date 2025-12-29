// الأحرف المعروضة في الجولة
const BALLOON_ITEMS = [
  "بُ", "لَ", "بُ", "بً", "مِـ", "عْ", "بُ", "خـ", "بُ", "يـ", "بُ"
];
// الهدف: اختيار كل "بُ"
const TARGET = "بُ";
const COLORS = ["red", "blue", "green", "purple", "yellow"];

const app = document.getElementById("app");
const startScreen = document.getElementById("startScreen");
const startBtn = document.getElementById("startBtn");
const playfield = document.getElementById("playfield");

const fareedMini = document.getElementById("fareedMini");
const voiceBuu = document.getElementById("voiceBuu");

const reward = document.getElementById("reward");
const fareedBig = document.getElementById("fareedBig");
const clap = document.getElementById("clap");
const stars = document.getElementById("stars");

let correctRemaining = BALLOON_ITEMS.filter(v => v === TARGET).length;

// يبدأ كل شيء بعد الضغط على زر ابدأ
startBtn.addEventListener("click", async () => {
  // إخفاء شاشة البداية
  startScreen.style.display = "none";

  // إظهار فريد الصغير وبدء الفيديو مع الصوت
  fareedMini.style.display = "block";

  try {
    await voiceBuu.play();
    // نعرض فيديو فريد الصغير بشكل متزامن (صامت) ويُوقف عند انتهاء الصوت
    fareedMini.muted = true;
    await fareedMini.play();
  } catch (e) {
    // في حال منع التشغيل، يكون النقر هو التفاعل المطلوب عادةً لتمكينه
    console.warn("تعذر تشغيل الصوت/الفيديو تلقائيًا:", e);
  }

  // إيقاف فيديو فريد فور انتهاء صوت "بُ"
  voiceBuu.addEventListener("ended", () => {
    fareedMini.pause();
    fareedMini.currentTime = 0;
  }, { once: true });

  // توليد البالونات
  renderBalloons();
});

function renderBalloons() {
  playfield.innerHTML = "";
  const rect = playfield.getBoundingClientRect();

  const placed = [];
  const margin = 32; // هامش من حواف الساحة
  const diameter = Math.min(rect.width, rect.height) * 0.12; // تقدير الحجم
  const minDist = Math.max(diameter, Math.min(rect.width, rect.height) / 6); // مسافة تفصل البالونات

  for (let i = 0; i < BALLOON_ITEMS.length; i++) {
    const item = BALLOON_ITEMS[i];
    const balloon = document.createElement("div");
    balloon.className = "balloon";
    balloon.dataset.value = item;
    balloon.dataset.color = COLORS[i % COLORS.length];
    balloon.textContent = item;

    // وضع بلا تداخل
    let x, y, tries = 0;
    do {
      x = rand(margin, rect.width - margin);
      y = rand(margin, rect.height - margin);
      tries++;
    } while (!isFarEnough(placed, x, y, minDist) && tries < 300);

    placed.push({ x, y });
    balloon.style.left = `${x}px`;
    balloon.style.top = `${y}px`;

    // التفاعل
    balloon.addEventListener("click", () => onBalloonClick(balloon));

    playfield.appendChild(balloon);
  }
}

function onBalloonClick(balloon) {
  const val = balloon.dataset.value;
  const isCorrect = val === TARGET;

  if (isCorrect) {
    // انفجار البالون الصحيح
    balloon.classList.add("pop");
    balloon.style.pointerEvents = "none";
    balloon.addEventListener("animationend", () => balloon.remove(), { once: true });

    correctRemaining--;
    if (correctRemaining <= 0) {
      showReward();
    }
  } else {
    // خطأ: وميض أحمر واهتزاز الشاشة، بدون تنقل
    flashError();
    shake(app);
  }
}

function flashError() {
  const overlay = document.createElement("div");
  overlay.className = "flash";
  app.appendChild(overlay);
  setTimeout(() => overlay.remove(), 300);
}
function shake(el) {
  el.classList.add("shake");
  el.addEventListener("animationend", () => el.classList.remove("shake"), { once: true });
}

function showReward() {
  reward.classList.add("show");
  reward.style.pointerEvents = "auto";
  try {
    fareedBig.currentTime = 0;
    fareedBig.play();
    clap.currentTime = 0;
    clap.play();
  } catch (e) {
    console.warn("تعذر تشغيل مكافأة النهاية:", e);
  }
  burstStars(28);
}

function burstStars(n) {
  for (let i = 0; i < n; i++) {
    const s = document.createElement("div");
    s.className = "star";
    const angle = Math.random() * Math.PI * 2;
    const radius = rand(120, 420);
    s.style.left = "50%";
    s.style.top = "50%";
    s.style.setProperty("--dx", `${Math.cos(angle) * radius}px`);
    s.style.setProperty("--dy", `${Math.sin(angle) * radius}px`);
    s.style.transform = `translate(-50%, -50%)`;
    s.style.animationDelay = `${Math.random() * 250}ms`;
    stars.appendChild(s);
    setTimeout(() => s.remove(), 1600);
  }
}

// أدوات مساعدة
function rand(min, max) {
  return Math.random() * (max - min) + min;
}
function isFarEnough(list, x, y, minDist) {
  return list.every(p => Math.hypot(p.x - x, p.y - y) >= minDist);
}
