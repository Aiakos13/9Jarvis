"use strict";

const TOOL_NAMES = [
  "calculator",
  "time",
  "date",
  "random",
  "web_search",
  "geocode",
  "weather",
  "currency",
  "open_app",
  "open_url",
  "close_app",
  "press_key",
  "hotkey",
  "focus_app",
  "type_text",
  "open_default_browser",
  "mouse_click",
  "mouse_move",
  "mouse_double_click",
  "scroll",
  "screenshot",
];

const FINISH_TOOL = "finish";

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/\u0640/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function containsAny(text, keywords) {
  return keywords.some((keyword) => text.includes(keyword));
}

function hasUrl(text) {
  return /https?:\/\/|www\./i.test(text);
}

function hasArithmeticExpression(text) {
  return (
    /\d\s*[\+\-*/×÷]\s*\d/.test(text) ||
    /\d\s*(?:به توان|ضربدر|تقسیم بر)\s*\d/.test(text)
  );
}

function detectIntents(text) {
  const doubleClick = containsAny(text, [
    "double click",
    "double-click",
    "دابل کلیک",
    "دوبار کلیک",
  ]);

  const openUrl =
    hasUrl(text) ||
    containsAny(text, [
      "این لینک را باز کن",
      "این لینک رو باز کن",
      "لینک را باز کن",
      "لینک رو باز کن",
      "این آدرس را باز کن",
      "این آدرس رو باز کن",
      "سایت را باز کن",
      "سایت رو باز کن",
      "open this url",
      "open this link",
      "open this website",
    ]);

  return {
    calculator:
      hasArithmeticExpression(text) ||
      containsAny(text, [
        "محاسبه کن",
        "حساب کن",
        "حاصل عبارت",
        "ریشه دوم",
        "جذر",
        "calculate",
        "calculator",
        "solve this expression",
        "حسابش کن",
        "محاسبه اش کن",
      ]),

    time: containsAny(text, [
      "ساعت چنده",
      "ساعت الان",
      "زمان الان",
      "ساعت به وقت",
      "time now",
      "current time",
      "what time is it",
      "tell me the time",
    ]),

    date: containsAny(text, [
      "امروز چندمه",
      "تاریخ امروز",
      "تاریخ الان",
      "امروز چه روزیه",
      "تاریخ به وقت",
      "today's date",
      "current date",
      "what date is it",
    ]),

    random: containsAny(text, [
      "عدد تصادفی",
      "عدد رندوم",
      "انتخاب تصادفی",
      "random number",
      "randomly choose",
    ]),

    weather: containsAny(text, [
      "آب و هوا",
      "آب‌وهوا",
      "هواشناسی",
      "وضعیت هوا",
      "پیش بینی هوا",
      "پیش‌بینی هوا",
      "دمای هوا",
      "بارندگی",
      "بارون",
      "باران",
      "برف",
      "weather",
      "forecast",
    ]),

    geocode: containsAny(text, [
      "مختصات جغرافیایی",
      "مختصات مکانی",
      "طول و عرض جغرافیایی",
      "عرض جغرافیایی",
      "طول جغرافیایی",
      "مختصات شهر",
      "geographic coordinates",
      "latitude and longitude",
      "geocode",
    ]),

    currency: containsAny(text, [
      "نرخ ارز",
      "قیمت ارز",
      "تبدیل ارز",
      "تبدیل دلار",
      "تبدیل یورو",
      "قیمت دلار",
      "قیمت یورو",
      "exchange rate",
      "currency conversion",
      "convert currency",
      "convert usd",
      "convert eur",
    ]),

    webSearch: containsAny(text, [
      "جستجو کن",
      "جست‌وجو کن",
      "سرچ کن",
      "در اینترنت پیدا کن",
      "در وب پیدا کن",
      "بگرد و پیدا کن",
      "آخرین اخبار",
      "اخبار جدید",
      "اطلاعات به روز",
      "اطلاعات به‌روز",
      "بررسی کن در اینترنت",
      "search the web",
      "search online",
      "search the internet",
      "latest news",
      "look up online",
    ]),

    openApp:
      /\b(?:open|launch|start)\s+(?:the\s+)?(?:notepad|calculator|paint|wordpad|chrome|firefox|edge|opera|vscode|visual studio code|explorer|task manager|settings)\b/.test(
        text,
      ) ||
      containsAny(text, [
        "برنامه را باز کن",
        "برنامه رو باز کن",
        "اپلیکیشن را باز کن",
        "اپلیکیشن رو باز کن",
        "نرم افزار را باز کن",
        "نرم‌افزار را باز کن",
        "اجرا کن",
        "باز کن برنامه",
        "open the app",
        "open application",
        "launch the app",
      ]),

    closeApp: containsAny(text, [
      "برنامه را ببند",
      "برنامه رو ببند",
      "اپلیکیشن را ببند",
      "اپلیکیشن رو ببند",
      "نرم افزار را ببند",
      "نرم‌افزار را ببند",
      "close the app",
      "close application",
    ]),

    openBrowser: containsAny(text, [
      "مرورگر را باز کن",
      "مرورگر رو باز کن",
      "مرورگر باز کن",
      "مرورگرم را باز کن",
      "مرورگرم رو باز کن",
      "مرورگر پیش فرض",
      "مرورگر پیش‌فرض",
      "open browser",
      "open the browser",
      "launch browser",
    ]),

    openUrl,

    screenshot: containsAny(text, [
      "از صفحه عکس بگیر",
      "اسکرین شات بگیر",
      "اسکرین‌شات بگیر",
      "از صفحه نمایش عکس بگیر",
      "screenshot",
      "take a screenshot",
      "capture the screen",
    ]),

    click:
      !doubleClick &&
      containsAny(text, [
        "روی دکمه کلیک کن",
        "روی گزینه کلیک کن",
        "روی صفحه کلیک",
        "کلیک کن",
        "روی آن کلیک",
        "روش کلیک",
        "click on",
        "click the",
        "click it",
      ]),

    doubleClick,

    mouseMove: containsAny(text, [
      "ماوس را حرکت بده",
      "موس را حرکت بده",
      "حرکت بده ماوس",
      "move the mouse",
    ]),

    scroll: containsAny(text, [
      "اسکرول کن",
      "صفحه را اسکرول کن",
      "اسکرول به بالا",
      "اسکرول به پایین",
      "scroll the page",
      "scroll down",
      "scroll up",
    ]),

    pressKey: containsAny(text, [
      "کلید را فشار بده",
      "کلید را بزن",
      "press the key",
      "press key",
      "press enter",
      "press escape",
      "press tab",
      "press backspace",
      "press delete",
    ]),

    hotkey: containsAny(text, [
      "کلیدهای ترکیبی",
      "میانبر صفحه کلید",
      "میانبر صفحه‌کلید",
      "میانبر را بزن",
      "keyboard shortcut",
      "press shortcut",
      "hotkey",
    ]),

    typeText:
      /\btype\s+(?!of\b|in\b|as\b|is\b)[a-z0-9"']/.test(text) ||
      containsAny(text, [
        "تایپ کن",
        "بنویس داخل",
        "داخل برنامه بنویس",
        "متن را وارد کن",
        "متن رو وارد کن",
        "type into",
        "type this",
        "enter this text",
      ]),
  };
}

function selectTools({
  userInput = "",
  history = [],
  relevantSkills = [],
  explicitlyRequestedTools = [],
} = {}) {
  const input = normalizeText(userInput);
  const intents = detectIntents(input);
  const selected = new Set();

  if (intents.calculator) selected.add("calculator");
  if (intents.time) selected.add("time");
  if (intents.date) selected.add("date");
  if (intents.random) selected.add("random");

  if (intents.weather) selected.add("weather");
  if (intents.geocode) selected.add("geocode");
  if (intents.currency) selected.add("currency");
  if (intents.webSearch) selected.add("web_search");

  if (intents.openApp) selected.add("open_app");
  if (intents.closeApp) selected.add("close_app");

  // A URL already opens through the default browser.
  if (intents.openUrl) {
    selected.add("open_url");
  } else if (intents.openBrowser) {
    selected.add("open_default_browser");
  }

  if (intents.screenshot) selected.add("screenshot");
  if (intents.click) selected.add("mouse_click");
  if (intents.doubleClick) selected.add("mouse_double_click");
  if (intents.mouseMove) selected.add("mouse_move");
  if (intents.scroll) selected.add("scroll");
  if (intents.pressKey) selected.add("press_key");
  if (intents.hotkey) selected.add("hotkey");
  if (intents.typeText) selected.add("type_text");

  const hasMouseAction =
    intents.click || intents.doubleClick || intents.mouseMove;

  if (hasMouseAction || intents.scroll) {
    selected.add("screenshot");
  }

  // type_text handles its own Notepad window discovery.
  // Keyboard actions may need an explicit application focus.
  if (intents.pressKey || intents.hotkey) {
    selected.add("focus_app");
  }

  for (const tool of explicitlyRequestedTools) {
    if (TOOL_NAMES.includes(tool)) {
      selected.add(tool);
    }
  }

  const successfulHistory = Array.isArray(history)
    ? history.filter((item) => item && item.success === true)
    : [];

  const hasScreenshotWithVision = successfulHistory.some(
    (item) => item.tool === "screenshot" && Array.isArray(item.visionElements),
  );

  const hasSuccessfulAppOpen = successfulHistory.some(
    (item) => item.tool === "open_app",
  );

  const hasSuccessfulBrowserOpen = successfulHistory.some(
    (item) => item.tool === "open_default_browser" || item.tool === "open_url",
  );

  const hasSuccessfulWebSearch = successfulHistory.some(
    (item) => item.tool === "web_search",
  );

  const followUpWebIntent = containsAny(input, [
    "نتیجه اول را باز کن",
    "لینک اول را باز کن",
    "همان لینک را باز کن",
    "بازش کن",
    "باز کن",
    "open the first result",
    "open first result",
    "open that link",
    "open the link",
    "open it",
  ]);

  if (hasSuccessfulWebSearch && followUpWebIntent) {
    selected.add("open_url");
  }

  const followUpDoubleClick = containsAny(input, [
    "دابل کلیک",
    "دوبار کلیک",
    "double click",
    "double-click",
  ]);

  const followUpClick =
    !followUpDoubleClick &&
    containsAny(input, [
      "انتخابش کن",
      "انتخاب کن",
      "روی آن کلیک",
      "روش کلیک",
      "کلیک",
      "click",
      "select",
    ]);

  const followUpMove = containsAny(input, [
    "ماوس را حرکت بده",
    "موس را حرکت بده",
    "حرکت بده ماوس",
    "move the mouse",
  ]);

  const followUpScroll = containsAny(input, ["اسکرول", "scroll"]);

  if (hasScreenshotWithVision) {
    if (followUpClick) selected.add("mouse_click");
    if (followUpDoubleClick) selected.add("mouse_double_click");
    if (followUpMove) selected.add("mouse_move");
    if (followUpScroll) selected.add("scroll");

    if (
      followUpClick ||
      followUpDoubleClick ||
      followUpMove ||
      followUpScroll
    ) {
      selected.add("screenshot");
    }
  }

  if (hasSuccessfulAppOpen) {
    if (intents.pressKey || intents.hotkey) {
      selected.add("focus_app");
    }
  }

  if (hasSuccessfulBrowserOpen) {
    if (
      followUpClick ||
      followUpDoubleClick ||
      followUpMove ||
      followUpScroll
    ) {
      selected.add("screenshot");
    }

    if (followUpClick) selected.add("mouse_click");
    if (followUpDoubleClick) selected.add("mouse_double_click");
    if (followUpMove) selected.add("mouse_move");
    if (followUpScroll) selected.add("scroll");
  }

  // Unknown intent: retain all capabilities as a safe fallback.
  if (selected.size === 0) {
    for (const tool of TOOL_NAMES) {
      selected.add(tool);
    }
  }

  return [...TOOL_NAMES.filter((tool) => selected.has(tool)), FINISH_TOOL];
}

module.exports = {
  TOOL_NAMES,
  selectTools,
};
