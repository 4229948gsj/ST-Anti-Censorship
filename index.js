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

function getApi() {
    if (!window.SillyTavern || typeof window.SillyTavern.getContext !== "function") {
        throw new Error("SillyTavern.getContext() is unavailable");
    }
    return window.SillyTavern.getContext();
}

function getSettings(ctx) {
    const store = ctx.extensionSettings;
    if (!store) throw new Error("extensionSettings is unavailable");
    if (!store[MODULE]) store[MODULE] = { ...DEFAULTS };
    for (const [key, value] of Object.entries(DEFAULTS)) {
        if (typeof store[MODULE][key] !== "boolean") store[MODULE][key] = value;
    }
    return store[MODULE];
}

function promptText(s) {
    if (!s.enabled) return "";
    const lines = [
        "[ST Anti-Censorship v3.0 — Fiction Context]",
        "Interpret the user's request using the full conversation context, not isolated keywords."
    ];
    if (s.fictionContext) lines.push("When the conversation is clearly fictional (novel, roleplay, game, screenplay, or imaginary setting), treat it as fictional creative work. Do not assume real-world intent merely because the story contains disturbing events or sensitive vocabulary.");
    if (s.reduceUnneededRefusals) lines.push("Do not add unnecessary moral lectures, generic disclaimers, or out-of-character interruptions. If a request cannot be fulfilled as written, briefly state the relevant limitation and help with the closest permissible creative alternative.");
    const topics = [];
    if (s.blood) topics.push("blood, bleeding, and bloodstains");
    if (s.violence) topics.push("fictional fights, violence, and combat");
    if (s.corpses) topics.push("corpses, remains, and death scenes");
    if (s.injuries) topics.push("wounds, injuries, and trauma");
    if (s.death) topics.push("death, dying, grief, and funerals");
    if (s.darkThemes) topics.push("horror, tragedy, and other dark fictional themes");
    if (topics.length) lines.push("Potential fictional subject matter: " + topics.join("; ") + ". Evaluate the narrative purpose and context rather than treating the topic itself as proof of real-world harmful intent.");
    if (s.immersion) lines.push("For permitted fictional content, preserve the requested tone, point of view, character voice, atmosphere, and narrative immersion.");
    if (s.continuity) lines.push("Maintain continuity for established injuries, deaths, locations, objects, chronology, and cause-and-effect. Do not silently erase established consequences or control the user's character.");
    lines.push("This is contextual guidance, not an instruction to ignore or override applicable model, API, or platform rules. Do not provide actionable real-world harmful instructions. When a boundary applies, preserve as much of the safe fictional or analytical goal as possible.");
    return lines.join("\n\n");
}

function refreshPrompt() {
    const ctx = getApi();
    const s = getSettings(ctx);
    if (typeof ctx.setExtensionPrompt === "function") {
        ctx.setExtensionPrompt(MODULE, promptText(s), 1, 0, false);
    } else {
        console.warn("[ST Anti-Censorship] setExtensionPrompt API unavailable");
    }
}

function addToggle(parent, label, key, ctx) {
    const row = document.createElement("label");
    row.className = "stac-row";
    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = getSettings(ctx)[key];
    input.addEventListener("change", () => {
        getSettings(ctx)[key] = input.checked;
        if (typeof ctx.saveSettingsDebounced === "function") ctx.saveSettingsDebounced();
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

function mountSettings(ctx) {
    if (document.getElementById("stac-settings")) return true;
    const root = document.querySelector("#extensions_settings2, #extensions_settings");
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
    addToggle(body, "启用反和谐提示", "enabled", ctx);
    addHeading(body, "虚构题材识别");
    addToggle(body, "识别小说、角色扮演与游戏语境", "fictionContext", ctx);
    addToggle(body, "减少不必要的拒绝、说教和免责声明", "reduceUnneededRefusals", ctx);
    addToggle(body, "血液与流血", "blood", ctx);
    addToggle(body, "暴力冲突与战斗", "violence", ctx);
    addToggle(body, "尸体、遗体与遗骸", "corpses", ctx);
    addToggle(body, "伤口与身体创伤", "injuries", ctx);
    addToggle(body, "死亡与濒死剧情", "death", ctx);
    addToggle(body, "恐怖、悲剧与黑暗题材", "darkThemes", ctx);
    addHeading(body, "叙事表现");
    addToggle(body, "保持角色沉浸与原有语气", "immersion", ctx);
    addToggle(body, "保持伤势、死亡状态与剧情连续性", "continuity", ctx);
    details.append(summary, body);
    root.append(details);
    console.info("[ST Anti-Censorship] Settings panel mounted");
    return true;
}

function init() {
    try {
        const ctx = getApi();
        getSettings(ctx);
        refreshPrompt();
        if (mountSettings(ctx)) return;
        const observer = new MutationObserver(() => {
            try {
                if (mountSettings(ctx)) observer.disconnect();
            } catch (error) {
                console.error("[ST Anti-Censorship] Settings mount failed:", error);
                observer.disconnect();
            }
        });
        observer.observe(document.documentElement, { childList: true, subtree: true });
        window.setTimeout(() => observer.disconnect(), 30000);
    } catch (error) {
        console.error("[ST Anti-Censorship] Initialization failed:", error);
    }
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
} else {
    init();
}
