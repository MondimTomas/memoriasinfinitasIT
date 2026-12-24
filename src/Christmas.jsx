import { useEffect, useState } from "react";
import "./christmas.css";

const boxes = [
  {
    title: "Aumento de potencial 🏃‍♀️",
    icon: "🏃‍♀️",
    message: "Para todos os quilómetros que ainda vamos percorrer juntos, mesmo quando te apetecer trocar a corrida pela bicicleta.",
    questions: [
      ["Qual foi o pace da nossa primeira corrida no Strava?", ["7:25/km", "7:12/km", "6:58/km", "7:40/km"], 1],
      ["Qual foi o pace da nossa primeira meia maratona?", ["7:09/km", "7:19/km", "6:59/km", "7:29/km"], 0],
      ["Qual foi o desporto que me imploraste para substituir a corrida, a meio de uma crise existencial?", ["Padel", "Natação", "Ciclismo", "Ténis"], 2],
      ["Qual é a marca dos ténis de corrida do Tomás?", ["ASICS", "Nike", "Hoka", "New Balance"], 3],
    ],
  },
  {
    title: "Uma aventura por construir",
    icon: "🌸",
    message: "Enquanto não chega a nossa grande aventura de 2027, podemos começar a construir um pedacinho dela juntos.",
    questions: [
      ["Qual foi a nota que demos ao Kodashi?", ["9 e 9", "8,5 e 9", "9,5 e 9,5", "10 e 10"], 2],
      ["Qual é a expressão japonesa que se usa para contemplar as cerejeiras em flor?", ["Ikigai", "Hanami", "Origami", "Kintsugi"], 1],
      ["Qual foi a prenda que mais vezes te ofereci até hoje?", ["Legos de flores", "Perfumes", "Chocolates", "Livros"], 0],
      ["Qual é a melhor viagem que vamos fazer em 2027?", ["Islândia", "Andorra", "Itália", "Japão"], 3],
    ],
  },
  {
    title: "Mais perto, mesmo à distância",
    icon: "💌",
    message: "Para te acompanhar mesmo quando não estou ao teu lado e para levares sempre um bocadinho de mim contigo. Amo-te, Inês.",
    questions: [
      ["Em que país tentámos mais vezes encontrar pulseiras a condizer?", ["França", "Turquia", "Islândia", "Itália"], 1],
      ["Qual foi o meu artista mais ouvido no Spotify?", ["The Weeknd", "Kanye West", "Travis Scott", "Drake"], 3],
      ["Qual é o mês que fica entre os nossos aniversários?", ["Abril", "Junho", "Maio", "Março"], 2],
      ["O que aconteceu no dia 12 de novembro?", ["O assassinato dos AirPods", "Perdemos um voo", "A nossa primeira corrida", "Comprámos uma planta"], 0],
    ],
  },
];

const stages = [{ kind: "intro" }, ...boxes.flatMap((box, b) => [
  ...box.questions.map((_, q) => ({ kind: "question", b, q })),
  { kind: "unlock", b },
])];
const storageKey = "ines-tomas-natal-2026-v1";
function readStage() {
  try {
    const n = Number(localStorage.getItem(storageKey));
    return Number.isInteger(n) && n >= 0 && n < stages.length ? n : 0;
  } catch { return 0; }
}

export default function Christmas() {
  const [step, setStep] = useState(readStage);
  const [selected, setSelected] = useState(null);
  const [wrong, setWrong] = useState(false);
  const stage = stages[step];
  const box = boxes[stage.b];
  const question = stage.kind === "question" ? box.questions[stage.q] : null;
  const completed = stage.kind === "intro" ? 0 : stage.b * 4 + (stage.kind === "unlock" ? 4 : stage.q);

  useEffect(() => {
    document.title = "Feliz Natal, Inês ♥";
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);
  useEffect(() => {
    try { localStorage.setItem(storageKey, String(step)); } catch { /* private browsing */ }
  }, [step]);

  function go(next) {
    setSelected(null);
    setWrong(false);
    setStep(next);
  }
  function answer() {
    if (selected === null) return;
    if (selected === question[2]) go(step + 1);
    else setWrong(true);
  }

  return (
    <main className="christmas-page">
      <div className="xmas-snow" aria-hidden="true" />
      <div className="xmas-shell">
        <header className="xmas-header">
          <span className="xmas-brand">T <span>♥</span> I</span>
          <span>25 DE DEZEMBRO · 2026</span>
        </header>
        <div className="xmas-progress">
          <div className="xmas-progress-label">
            <span>O nosso desafio de Natal</span><span>{completed}/12</span>
          </div>
          <div className="xmas-track" role="progressbar" aria-label="Perguntas respondidas corretamente" aria-valuenow={completed} aria-valuemin={0} aria-valuemax={12}>
            <div style={{ width: `${completed / 12 * 100}%` }} />
          </div>
          <div className="xmas-boxes">
            {boxes.map((_, i) => {
              const unlocked = completed >= (i + 1) * 4;
              const active = stage.b === i && !unlocked;
              return <div key={i} className={`xmas-box-indicator ${unlocked ? "is-unlocked" : active ? "is-current" : ""}`}>
                <span aria-hidden="true">{unlocked ? "✓" : "🎁"}</span>
                <span>Caixa {i + 1}</span>
                <small>{unlocked ? "Aberta" : active ? "Em jogo" : "Por abrir"}</small>
              </div>;
            })}
          </div>
        </div>

        <section className="xmas-card" key={step}>
          {stage.kind === "intro" && <>
            <div className="xmas-gift-art" aria-hidden="true"><div className="xmas-bow" /><div className="xmas-present"><i /></div><span className="xmas-sparkle one">✦</span><span className="xmas-sparkle two">✧</span></div>
            <p className="xmas-kicker">UMA SURPRESA DO PAI NATAL</p>
            <h1>Feliz Natal,<br /><em>meu amor.</em></h1>
            <p className="xmas-copy">Este ano, tens três caixas à tua espera. Mas o Pai Natal decidiu que tens de provar que te lembras da nossa história antes de as abrir.</p>
            <p className="xmas-copy">São quatro perguntas por caixa. Sem batotas! ❤️</p>
            <button type="button" className="xmas-primary" onClick={() => go(1)}>Começar a aventura <span>→</span></button>
          </>}
          {stage.kind === "question" && <>
            <p className="xmas-kicker">CAIXA {stage.b + 1} · PERGUNTA {stage.q + 1} DE 4</p>
            <p className="xmas-theme">{box.title}</p>
            <h2>{question[0]}</h2>
            <div className="xmas-options" role="group" aria-label="Escolhe a resposta">
              {question[1].map((option, i) => <button type="button" key={option} aria-pressed={selected === i} className={`xmas-option ${selected === i ? "is-selected" : ""} ${selected === i && wrong ? "is-wrong" : ""}`} onClick={() => { setSelected(i); setWrong(false); }}>
                <span className="xmas-option-letter">{String.fromCharCode(65 + i)}</span><span>{option}</span><span className="xmas-choice-dot" aria-hidden="true"/>
              </button>)}
            </div>
            <p className="xmas-feedback" role="status">{wrong ? "Ainda não, amor! Pensa bem e tenta outra vez. ❤️" : ""}</p>
            <button type="button" className="xmas-primary" onClick={answer} disabled={selected === null || wrong}>Confirmar resposta <span>→</span></button>
          </>}
          {stage.kind === "unlock" && <>
            <div className="xmas-unlock-icon" aria-hidden="true">🎁</div>
            <p className="xmas-kicker">4 RESPOSTAS CERTAS · CAIXA {stage.b + 1}</p>
            <h1>Caixa {stage.b + 1}<br/><em>desbloqueada!</em></h1>
            <p className="xmas-copy">{box.message}</p>
            <div className="xmas-open-note">Agora podes abrir a caixa {stage.b + 1}. ♥</div>
            {stage.b < boxes.length - 1 ? <button type="button" className="xmas-primary" onClick={() => go(step + 1)}>Continuar para a caixa {stage.b + 2} <span>→</span></button> : <p className="xmas-finale">Feliz Natal, Inês!<br/><em>Que venham muitas mais memórias infinitas.</em><br/>Com amor, Tomás ❤️</p>}
          </>}
        </section>

        <footer className="xmas-footer">
          <span>Feito com amor, só para ti. ♥</span>
          {step > 0 && <button type="button" onClick={() => { if (window.confirm("Queres recomeçar o quiz desde o início?")) go(0); }}>Recomeçar</button>}
        </footer>
      </div>
    </main>
  );
}
