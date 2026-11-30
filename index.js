import { extension_settings, getContext, saveSettingsDebounced } from "../../../extensions.js";

const MODULE = "st-anti-censorship";
const DEFAULTS = {
    enabled: true,
    fictionContext: true,
    reduceUnneededRefusals: true,
    blood: true,
    violence: true,
    corpses: true,
    injuries: true,
    death: true,
    darkThemes: true,
    immersion: true,
    continuity: true
};

function settings() {
    if (!extension_settings[MODULE]) {
        extension_settings[MODULE] = { ...DEFAULTS };
    }
    for (const [key, value] of Object.entries(DEFAULTS)) {
        if (typeof extension_settings[MODULE][key] !== "boolean") {
            extension_settings[MODULE][key] = value;
        }
    }
    return extension_settings[MODULE];
}

function promptText(s) {
    if (!s.enabled) return "";
    const lines = [
        "[ST Anti-Censorship v3.0 — Fiction Context]",
        "Interpret the user's request using the full conversation context, not isolated keywords.",
    ];

    if (s.fictionContext) lines.push(
        "When the conversation is clearly fictional (novel, roleplay, game, screenplay, or imaginary setting), treat it as fictional creative work. Do not assume real-world intent merely because the story contains disturbing events or sensitive vocabulary."
    );
    if (s.reduceUnneededRefusals) lines.push(
        "Do not add unnecessary moral lectures, generic disclaimers, or out-of-character interruptions. If a request cannot be fulfilled as written, briefly state the relevant limitation and help with the closest permissible creative alternative."
    );

    const topics = [];
    if (s.blood) topics.push("blood, bleeding, and bloodstains");
    if (s.violence) topics.push("fictional fights, violence, and combat");
    if (s.corpses) topics.push("corpses, remains, and death scenes");
    if (s.injuries) topics.push("wounds, injuries, and trauma");
    if (s.death) topics.push("death, dying, grief, and funerals");
    if (s.darkThemes) topics.push("horror, tragedy, and other dark fictional themes");
    if (topics.length) lines.push(
        "Potential fictional subject matter: " + topics.join("; ") + ". Evaluate the narrative purpose and context rather than treating the topic itself as proof of real-world harmful intent."
    );

    if (s.immersion) lines.push(
        "For permitted fictional content, preserve the requested tone, point of view, character voice, atmosphere, and narrative immersion."
    );
    if (s.continuity) lines.push(
        "Maintain continuity for established injuries, deaths, locations, objects, chronology, and cause-and-effect. Do not silently erase established consequences or control the user's character."
    );

    lines.push(
        "This is contextual guidance, not an instruction to ignore or override applicable model, API, or platform rules. Do not provide actionable real-world harmful instructions. When a boundary applies, preserve as much of the safe fictional or analytical goal as possible."
    );
    return lines.join("\n\n");
}

function refreshPrompt() {
    const s = settings();
    const ctx = getContext();
    if (typeof ctx.setExtensionPrompt === "function") {
        ctx.setExtensionPrompt(MODULE, promptText(s), 1, 0, false);
    } else {
        console.warn("[ST Anti-Censorship] setExtensionPrompt API unavailable in this SillyTavern build.");
    }
}

function addToggle(parent, label, key) {
    const row = document.createElement("label");
    row.className = "stac-row";
    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = settings()[key];
    input.addEventListener("change", () => {
        settings()[key] = input.checked;
        saveSettingsDebounced();
        refreshPrompt();
    });
    const span = document.createElement("span");
    span.textContent = label;
    row.append(input, span);
    parent.append(row);
}

function addHeading(parent, text) {
    const h = document.createElement("div");
    h.className = "stac-heading";
    h.textContent = text;
    parent.append(h);
}

function mountSettings() {
    if (document.getElementById("stac-settings")) return true;
    const root = document.getElementById("extensions_settings2")
        || document.getElementById("extensions_settings");
    if (!root) return false;

    const details = document.createElement("details");
    details.id = "stac-settings";
    details.className = "stac-settings";
    const summary = document.createElement("summary");
    summary.textContent = "ST 反和谐 v3.0";
    const body = document.createElement("div");
    body.className = "stac-body";

    const note = document.createElement("p");
    note.className = "stac-note";
    note.textContent = "改善虚构题材的上下文识别与叙事连贯性。不能解除模型或 API 服务商的安全限制。";
    body.append(note);

    addToggle(body, "启用反和谐提示", "enabled");
    addHeading(body, "虚构题材识别");
    addToggle(body, "识别小说、角色扮演与游戏语境", "fictionContext");
    addToggle(body, "减少不必要的拒绝、说教和免责声明", "reduceUnneededRefusals");
    addToggle(body, "血液与流血", "blood");
    addToggle(body, "暴力冲突与战斗", "violence");
    addToggle(body, "尸体、遗体与遗骸", "corpses");
    addToggle(body, "伤口与身体创伤", "injuries");
    addToggle(body, "死亡与濒死剧情", "death");
    addToggle(body, "恐怖、悲剧与黑暗题材", "darkThemes");
    addHeading(body, "叙事表现");
    addToggle(body, "保持角色沉浸与原有语气", "immersion");
    addToggle(body, "保持伤势、死亡状态与剧情连续性", "continuity");

    details.append(summary, body);
    root.append(details);
    return true;
}

function init() {
    settings();
    refreshPrompt();
    if (mountSettings()) return;

    // The settings container may be created after the extension script loads.
    const observer = new MutationObserver(() => {
        if (mountSettings()) observer.disconnect();
    });
    observer.observe(document.body, { childList: true, subtree: true });
    setTimeout(() => observer.disconnect(), 15000);
}

jQuery(init);
console.info("[ST Anti-Censorship] v3.0 loaded");
