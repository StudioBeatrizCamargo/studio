/* =========================================================
   ANNY STUDIO — scripts
   ========================================================= */

// >>> TROQUE AQUI pelo número do WhatsApp do studio (com DDI 55 + DDD, só números)
const WHATSAPP = "5583996589330";

const linkWhats = (mensagem) =>
  `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensagem)}`;

// Todos os links com data-whats abrem o WhatsApp com a mensagem pronta
document.querySelectorAll("[data-whats]").forEach((el) => {
  el.href = linkWhats(el.dataset.whats);
  el.target = "_blank";
  el.rel = "noopener";
});

// Ano no rodapé
document.getElementById("ano").textContent = new Date().getFullYear();

// Textos que rodam no topo
const janela = document.querySelector(".rotativo__janela");
if (janela) {
  const palavras = [...janela.querySelectorAll(".rotativo__palavra")];
  const TEMPO = 2600; // ms que cada texto fica na tela
  let atual = 0;
  janela.classList.add("tick");
  setInterval(() => {
    const anterior = palavras[atual];
    atual = (atual + 1) % palavras.length;
    anterior.classList.remove("ativo");
    anterior.classList.add("saindo");
    palavras[atual].classList.remove("saindo");
    palavras[atual].classList.add("ativo");
    setTimeout(() => anterior.classList.remove("saindo"), 750);
    // reinicia a barrinha dourada junto com a troca
    janela.classList.remove("tick");
    void janela.offsetWidth;
    janela.classList.add("tick");
  }, TEMPO);
}

// Cabeçalho muda ao rolar
const topo = document.getElementById("topo");
const aoRolar = () => topo.classList.toggle("rolado", window.scrollY > 30);
window.addEventListener("scroll", aoRolar, { passive: true });
aoRolar();

// Menu mobile
const menu = document.getElementById("menu");
const toggle = document.getElementById("menuToggle");
toggle.addEventListener("click", () => {
  const aberto = menu.classList.toggle("aberto");
  toggle.setAttribute("aria-expanded", aberto);
  toggle.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
});
menu.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    menu.classList.remove("aberto");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Abrir menu");
  })
);

// Destaca no menu a seção visível
const linksMenu = [...menu.querySelectorAll('a[href^="#"]:not(.btn)')];
const secoes = linksMenu
  .map((a) => document.querySelector(a.getAttribute("href")))
  .filter(Boolean);
const obsMenu = new IntersectionObserver(
  (entradas) => {
    entradas.forEach((e) => {
      if (!e.isIntersecting) return;
      linksMenu.forEach((a) =>
        a.classList.toggle("ativo", a.getAttribute("href") === `#${e.target.id}`)
      );
    });
  },
  { rootMargin: "-45% 0px -50% 0px" }
);
secoes.forEach((s) => obsMenu.observe(s));

// Animação de entrada dos elementos
const obsRevelar = new IntersectionObserver(
  (entradas, obs) => {
    entradas.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("visivel");
        obs.unobserve(e.target);
      }
    });
  },
  { threshold: 0.12 }
);
document.querySelectorAll(".revelar").forEach((el, i) => {
  el.style.transitionDelay = `${(i % 3) * 90}ms`;
  obsRevelar.observe(el);
});

// Abas da tabela de preços
const abas = document.querySelectorAll(".aba");
abas.forEach((aba) =>
  aba.addEventListener("click", () => {
    abas.forEach((a) => {
      const ativa = a === aba;
      a.classList.toggle("ativa", ativa);
      a.setAttribute("aria-selected", ativa);
      const painel = document.getElementById(a.getAttribute("aria-controls"));
      painel.hidden = !ativa;
      painel.classList.toggle("visivel", ativa);
    });
  })
);

// Botão "Mostrar só manutenções" na tabela de preços
const secaoPrecos = document.getElementById("precos");
const btnManut = document.getElementById("filtroManutencao");
if (secaoPrecos && btnManut) {
  // marca as linhas que são manutenção (pelo nome)
  secaoPrecos.querySelectorAll(".tabela").forEach((tabela) => {
    let primeira = true;
    tabela.querySelectorAll("li").forEach((li) => {
      const nome = li.querySelector(".tabela__nome").textContent.trim().toLowerCase();
      if (nome.startsWith("manutenção")) {
        li.classList.add("manutencao");
        if (primeira) { li.classList.add("primeira"); primeira = false; }
      }
    });
  });
  btnManut.addEventListener("click", () => {
    const ligado = secaoPrecos.classList.toggle("so-manutencao");
    btnManut.setAttribute("aria-pressed", ligado);
    btnManut.querySelector("span").textContent = ligado
      ? "Voltar aos serviços"
      : "Mostrar só manutenções";
  });
}

// Formulário -> WhatsApp
const form = document.getElementById("formAgendamento");
const erro = document.getElementById("formErro");
const campoData = document.getElementById("data");
campoData.min = new Date().toISOString().split("T")[0];

form.addEventListener("submit", (ev) => {
  ev.preventDefault();
  const nome = form.nome.value.trim();
  const servico = form.servico.value;

  form.nome.classList.toggle("invalido", !nome);
  form.servico.classList.toggle("invalido", !servico);
  if (!nome || !servico) {
    erro.textContent = "Por favor, preencha seu nome e escolha um serviço.";
    return;
  }
  erro.textContent = "";

  let data = "";
  if (form.data.value) {
    const [a, m, d] = form.data.value.split("-");
    data = `${d}/${m}/${a}`;
  }

  const linhas = [
    `Olá! Meu nome é ${nome} e gostaria de agendar um horário 💅`,
    `• Serviço: ${servico}`,
    data && `• Data preferida: ${data}`,
    `• Período: ${form.periodo.value}`,
    form.obs.value.trim() && `• Observações: ${form.obs.value.trim()}`,
  ].filter(Boolean);

  window.open(linkWhats(linhas.join("\n")), "_blank", "noopener");
});
