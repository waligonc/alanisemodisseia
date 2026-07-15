const scenes = {
  intro: document.querySelector("#intro"),
  countdown: document.querySelector("#countdown"),
  invite: document.querySelector("#invite"),
  credits: document.querySelector("#credits"),
};

const startButton = document.querySelector("#start-button");
const countdownNumber = document.querySelector("#countdown-number");
const ticket = document.querySelector("#ticket");
const yesButton = document.querySelector("#yes-button");
const noButton = document.querySelector("#no-button");
const reaction = document.querySelector("#reaction");
const creditsAnswer = document.querySelector("#credits-answer");
const postCredit = document.querySelector("#post-credit");
const theEnd = document.querySelector("#the-end");
const replayButton = document.querySelector("#replay-button");
const petalRain = document.querySelector("#petal-rain");

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const funnyLines = [
  "O botão invocou Hermes e ganhou velocidade.",
  "Calma… Penélope esperou vinte anos. Você pode pensar mais três segundos.",
  "Esse ‘não’ entrou num barco e sumiu no Mediterrâneo.",
  "Plot twist: o botão cansou. Agora ele promete se comportar.",
];

let evasions = 0;
let noAttempts = 0;
let noIsTired = reducedMotion;
let petalTimer;

function showScene(name) {
  Object.entries(scenes).forEach(([sceneName, element]) => {
    element.classList.toggle("is-active", sceneName === name);
    element.setAttribute("aria-hidden", String(sceneName !== name));
  });

  if (name === "invite") {
    scenes.invite.scrollTop = 0;
  }

  if (name === "credits") {
    scenes.credits.scrollTop = 0;
  }
}

function runCountdown() {
  showScene("countdown");
  const sequence = reducedMotion ? [1] : [3, 2, 1];
  let index = 0;
  countdownNumber.textContent = sequence[index];

  const timer = window.setInterval(() => {
    index += 1;
    if (index >= sequence.length) {
      window.clearInterval(timer);
      showScene("invite");
      return;
    }
    countdownNumber.textContent = sequence[index];
  }, reducedMotion ? 100 : 720);
}

function tiltTicket(event) {
  if (reducedMotion || window.innerWidth < 740) return;

  const rect = ticket.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width - 0.5;
  const y = (event.clientY - rect.top) / rect.height - 0.5;
  ticket.style.transform = `rotateY(${x * 7}deg) rotateX(${y * -6}deg)`;
}

function resetTicketTilt() {
  ticket.style.transform = "rotateY(0) rotateX(0)";
}

function setReaction(message) {
  reaction.textContent = message;
  reaction.classList.remove("is-funny");
  void reaction.offsetWidth;
  reaction.classList.add("is-funny");
}

function randomButtonPosition() {
  const padding = 18;
  const buttonWidth = noButton.offsetWidth || 110;
  const buttonHeight = noButton.offsetHeight || 46;
  const maxX = Math.max(padding, window.innerWidth - buttonWidth - padding);
  const maxY = Math.max(padding, window.innerHeight - buttonHeight - padding);
  const safeTop = Math.min(150, maxY);

  const x = padding + Math.random() * Math.max(1, maxX - padding);
  const y = safeTop + Math.random() * Math.max(1, maxY - safeTop);

  noButton.classList.add("is-running");
  noButton.style.left = `${Math.round(x)}px`;
  noButton.style.top = `${Math.round(y)}px`;
}

function tireOutNoButton() {
  noIsTired = true;
  noButton.classList.remove("is-running");
  noButton.classList.add("is-tired");
  noButton.removeAttribute("style");
  noButton.textContent = "Não, falando sério";
  setReaction("Tá bom, tá bom. Agora o botão fica parado e aceita o destino.");
}

function evadeNoButton(event) {
  if (noIsTired || reducedMotion) return;

  if (event.type === "pointerdown") {
    event.preventDefault();
    noAttempts += 1;
    setReaction(funnyLines[Math.min(noAttempts - 1, funnyLines.length - 1)]);
  }

  evasions += 1;
  if (evasions >= 5 || noAttempts >= 3) {
    tireOutNoButton();
    return;
  }

  randomButtonPosition();
}

function createPetals() {
  window.clearInterval(petalTimer);
  petalRain.replaceChildren();

  let count = 0;
  petalTimer = window.setInterval(() => {
    if (count >= 35 || !scenes.credits.classList.contains("is-active")) {
      window.clearInterval(petalTimer);
      return;
    }

    const petal = document.createElement("span");
    petal.className = "falling-petal";
    petal.style.left = `${Math.random() * 100}%`;
    petal.style.setProperty("--drift", `${Math.round(Math.random() * 180 - 90)}px`);
    petal.style.animationDuration = `${4 + Math.random() * 4}s`;
    petal.style.animationDelay = `${Math.random() * 0.8}s`;
    petalRain.appendChild(petal);
    count += 1;
  }, 130);
}

function finish(answer) {
  const accepted = answer === "yes";

  creditsAnswer.textContent = accepted
    ? "Missão aceita. A tripulação deve se apresentar no cinema — a pipoca será negociada no local."
    : "Missão recusada. Sem climão e sem tragédia grega: a amizade continua aprovada pela crítica.";
  postCredit.textContent = accepted
    ? "Cena pós-créditos: combinar quem guarda os ingressos."
    : "Cena pós-créditos: o botão ‘não’ pede desculpas pelo comportamento.";
  theEnd.textContent = accepted ? "CONTINUA…" : "FIM (SEM DRAMA)";
  showScene("credits");

  if (accepted && !reducedMotion) {
    createPetals();
  }
}

function decline() {
  setReaction("O oráculo registrou: ‘hoje não, Odisseu’. Tudo certo por aqui.");
  window.setTimeout(() => finish("no"), reducedMotion ? 80 : 950);
}

function resetExperience() {
  window.clearInterval(petalTimer);
  petalRain.replaceChildren();
  evasions = 0;
  noAttempts = 0;
  noIsTired = reducedMotion;
  noButton.className = "choice choice--no";
  noButton.removeAttribute("style");
  noButton.textContent = "Não";
  reaction.className = "reaction";
  reaction.textContent = "Escolha com sabedoria. Homero está observando.";
  showScene("intro");
}

startButton.addEventListener("click", runCountdown);
ticket.addEventListener("pointermove", tiltTicket);
ticket.addEventListener("pointerleave", resetTicketTilt);
yesButton.addEventListener("click", () => finish("yes"));
noButton.addEventListener("pointerenter", evadeNoButton);
noButton.addEventListener("pointerdown", evadeNoButton);
noButton.addEventListener("click", (event) => {
  if (!noIsTired && !reducedMotion) {
    event.preventDefault();
    return;
  }
  decline();
});
replayButton.addEventListener("click", resetExperience);

window.addEventListener("resize", () => {
  if (noButton.classList.contains("is-running")) randomButtonPosition();
});

showScene("intro");
