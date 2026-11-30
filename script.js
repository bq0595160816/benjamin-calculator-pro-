
const display = document.getElementById("display");

let history = [];
let degrees = true;
let justCalculated = false;

// BUTTON INPUT

function appendValue(value) {
    if (display.value === "Error") {
        display.value = "0";
    }

    if (justCalculated && /[0-9.]/.test(value)) {
        display.value = "0";
    }

    justCalculated = false;

    if (display.value === "0" &&
        /[0-9.]/.test(value)) {
        display.value = value;
    } else {
        display.value += value;
    }
}

function clearDisplay() {
    display.value = "0";
    justCalculated = false;
    document.getElementById("historyDisplay").textContent = "";
}

function deleteLast() {
    display.value = display.value.slice(0, -1) || "0";
    justCalculated = false;
}

function toggleSign() {
    const value = Number(display.value);

    if (Number.isFinite(value)) {
        display.value = String(-value);
    }
}

// SAFE BASIC CALCULATION

function calculate() {
    try {
        let expression = display.value;

        if (!/^[0-9+\-*/%.() ]+$/.test(expression)) {
            throw new Error("Invalid input");
        }

        expression = expression.replace(
            /(\d+(\.\d+)?)%/g,
            "($1/100)"
        );

        const result = Function(
            '"use strict"; return (' + expression + ')'
        )();

        if (!Number.isFinite(result)) {
            throw new Error("Invalid calculation");
        }

        history.push(expression + " = " + result);

        display.value = formatNumber(result);
        justCalculated = true;

    } catch {
        display.value = "Error";
        justCalculated = false;
    }
}

function formatNumber(number) {
    return String(Number(number.toFixed(10)));
}

// SCIENTIFIC FUNCTIONS

function scientific(type) {
    const value = Number(display.value);

    if (!Number.isFinite(value)) {
        display.value = "Error";
        return;
    }

    const angle = degrees
        ? value * Math.PI / 180
        : value;

    let result;

    switch (type) {
        case "sin":
            result = Math.sin(angle);
            break;

        case "cos":
            result = Math.cos(angle);
            break;

        case "tan":
            result = Math.tan(angle);
            break;

        case "sqrt":
            result = Math.sqrt(value);
            break;

        case "square":
            result = value * value;
            break;

        case "pi":
            result = Math.PI;
            break;

        case "log":
            result = Math.log10(value);
            break;

        case "ln":
            result = Math.log(value);
            break;

        default:
            return;
    }

    if (!Number.isFinite(result)) {
        display.value = "Error";
        return;
    }

    history.push(
        type + "(" + value + ") = " + result
    );

    display.value = formatNumber(result);
    justCalculated = true;
}

// HISTORY

function showHistory() {
    const output = history.length
        ? history.slice(-10).join(" | ")
        : "No calculations yet";

    document.getElementById("historyDisplay").textContent =
        output;
}

function clearHistory() {
    history = [];

    document.getElementById("historyDisplay").textContent =
        "History cleared!";
}

// DEGREE AND RADIAN

function toggleAngle() {
    degrees = !degrees;

    document.getElementById("angleBtn").textContent =
        degrees ? "DEG" : "RAD";
}

// DARK AND LIGHT THEME

function toggleTheme() {
    document.body.classList.toggle("light-mode");
}

// SOUND EFFECTS

function playClickSound() {
    const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) return;

    const audio = new AudioContextClass();
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();

    oscillator.connect(gain);
    gain.connect(audio.destination);

    oscillator.frequency.value = 650;
    oscillator.type = "sine";

    gain.gain.setValueAtTime(0.08, audio.currentTime);

    gain.gain.exponentialRampToValueAtTime(
        0.001,
        audio.currentTime + 0.08
    );

    oscillator.start();
    oscillator.stop(audio.currentTime + 0.08);

    oscillator.onended = () => audio.close();
}

// CLICK SOUND FOR ALL BUTTONS

document.querySelector(".calculator").addEventListener(
    "click",
    function(event) {
        if (event.target.closest("button")) {
            playClickSound();
        }
    }
);
