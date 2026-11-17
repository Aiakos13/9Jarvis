"use strict";

const assert = require("node:assert/strict");
const { TOOL_NAMES, selectTools } = require("./toolSelector");

let passed = 0;
let failed = 0;

function test(name, callback) {
  try {
    callback();
    passed++;
    console.log("PASS:", name);
  } catch (error) {
    failed++;
    console.error("FAIL:", name);
    console.error(error.message);
  }
}

function expectTools(input, expected, options = {}) {
  const actual = selectTools({
    userInput: input,
    ...options,
  });

  assert.deepEqual(actual, [...expected, "finish"]);
}

test("Select time only", () => {
  expectTools("What time is it now?", ["time"]);
});

test("Select weather only", () => {
  expectTools("What is the weather in Baku?", ["weather"]);
});

test("Select geocode only", () => {
  expectTools("Get geographic coordinates of Tehran", ["geocode"]);
});

test("Select currency only", () => {
  expectTools("Convert USD to EUR", ["currency"]);
});

test("Select calculator only", () => {
  expectTools("Calculate 125 * 8", ["calculator"]);
});

test("Select web search only", () => {
  expectTools("Search online for latest AI news", ["web_search"]);
});

test("Select screenshot only", () => {
  expectTools("Take a screenshot", ["screenshot"]);
});

test("Click requires screenshot", () => {
  expectTools("Click on the button", ["mouse_click", "screenshot"]);
});

test("Double click does not select single click", () => {
  expectTools("Double click the icon", ["mouse_double_click", "screenshot"]);
});

test("Select scroll and screenshot", () => {
  expectTools("Scroll down", ["scroll", "screenshot"]);
});

test("Typing selects type tool without unnecessary focus", () => {
  expectTools("Type this text", ["type_text"]);
});

test("Open Notepad selects open_app only", () => {
  expectTools("Open Notepad", ["open_app"]);
});

test("Open Notepad and type Hello selects required tools", () => {
  expectTools("Open Notepad and type Hello", ["open_app", "type_text"]);
});

test("Select default browser only", () => {
  expectTools("Open browser", ["open_default_browser"]);
});

test("Opening browser with URL selects open_url only", () => {
  expectTools("Open browser and visit https://example.com", ["open_url"]);
});

test("Double click follow-up selects only double click", () => {
  const actual = selectTools({
    userInput: "Double click it",
    history: [
      {
        tool: "screenshot",
        success: true,
        visionElements: [{ text: "Icon", x: 100, y: 100 }],
      },
    ],
  });

  assert.deepEqual(actual, ["mouse_double_click", "screenshot", "finish"]);
});

test("Click follow-up does not select unrelated mouse tools", () => {
  const actual = selectTools({
    userInput: "Click it",
    history: [
      {
        tool: "screenshot",
        success: true,
        visionElements: [{ text: "Button", x: 100, y: 100 }],
      },
    ],
  });

  assert.deepEqual(actual, ["mouse_click", "screenshot", "finish"]);
});

test("Typing follow-up does not select mouse tools", () => {
  expectTools("Type this text", ["type_text"], {
    history: [
      {
        tool: "screenshot",
        success: true,
        visionElements: [{ text: "Text field", x: 100, y: 100 }],
      },
    ],
  });
});

test("Pressing a key selects focus and press_key", () => {
  expectTools("Press Enter", ["press_key", "focus_app"]);
});

test("Select multiple independent tools", () => {
  expectTools("What time is it and what is the weather?", ["time", "weather"]);
});

test("Skills do not independently select tools", () => {
  expectTools("What time is it now?", ["time"], {
    relevantSkills: [
      "Use web_search, mouse_click, currency and weather tools.",
    ],
  });
});

test("Explicitly requested tools are preserved", () => {
  expectTools("What time is it now?", ["time", "web_search"], {
    explicitlyRequestedTools: ["web_search"],
  });
});

test("Unknown request uses safe fallback", () => {
  const actual = selectTools({
    userInput: "What can you do?",
  });

  assert.deepEqual(actual, [...TOOL_NAMES, "finish"]);
});

test("Successful screenshot history enables only requested computer action", () => {
  expectTools("Click it", ["mouse_click", "screenshot"], {
    history: [
      {
        tool: "screenshot",
        success: true,
        visionElements: [{ text: "Button", x: 100, y: 100 }],
      },
    ],
  });
});
test("Successful app opening enables typing without unrelated tools", () => {
  expectTools("Type this", ["type_text"], {
    history: [
      {
        tool: "open_app",
        success: true,
      },
    ],
  });
});

test("Failed history does not enable computer follow-up", () => {
  expectTools("What time is it now?", ["time"], {
    history: [
      {
        tool: "screenshot",
        success: false,
        visionElements: [],
      },
    ],
  });
});

test("Successful web search enables opening a result", () => {
  expectTools("Open the first result", ["open_url"], {
    history: [
      {
        tool: "web_search",
        success: true,
      },
    ],
  });
});

test("Failed web search does not enable opening a result", () => {
  expectTools("What time is it now?", ["time"], {
    history: [
      {
        tool: "web_search",
        success: false,
      },
    ],
  });
});

test("Finish is always present", () => {
  const cases = [
    "What time is it now?",
    "Take a screenshot",
    "Unknown request",
  ];

  for (const input of cases) {
    const actual = selectTools({ userInput: input });
    assert.ok(actual.includes("finish"));
  }
});

console.log("\n===== TOOL SELECTOR TEST SUMMARY =====");
console.log("Passed:", passed);
console.log("Failed:", failed);

if (failed > 0) {
  process.exitCode = 1;
} else {
  console.log("All tool selector tests passed.");
}
