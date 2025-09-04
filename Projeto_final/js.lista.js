/* =========================================
    Função: Colorir notas na listagem
========================================= */
function colorirNotas() {
  document.querySelectorAll(".nota").forEach((notaEl) => {
    const match = notaEl.textContent.match(/([\d.,]+)/);
    if (!match) return;

    const notaStr = match[1].replace(",", ".");
    const nota = parseFloat(notaStr);

    if (nota < 6) {
      notaEl.style.color = "#e63946"; // vermelho
    } else if (nota <= 8) {
      notaEl.style.color = "#f1c40f"; // amarelo
    } else if (nota > 8 && nota <= 10) {
      notaEl.style.color = "#2ecc71"; // verde
    } else {
      notaEl.style.color = "#e63946"; // fora do padrão
    }
  });
}

/* =========================================
    Função: Limitar a descrição do texto
========================================= */
function limitarDescricao(descricao, limite) {
  const sufixo = "...";
  if (descricao.length <= limite) return descricao;
  if (limite <= sufixo.length) return sufixo.slice(0, limite);
  return descricao.slice(0, limite - sufixo.length) + sufixo;
}

/* =========================================
    Função: Carregar lista de filmes na listagem
========================================= */
function carregarFilmes() {
  const filmes = JSON.parse(localStorage.getItem("filmes")) || [];
  const container = document.getElementById("lista-filmes");
  if (!container) return;

  container.innerHTML = "";

  filmes.forEach((filme, index) => {
    const descricaoLimitada = limitarDescricao(filme.descricao || "", 110);
    container.innerHTML += `
      <div class="card">
        <div class="titulo">${filme.titulo}</div>
        <div class="imagem-wrapper">
          <img src="${filme.imagem || "img/default.png"}" alt="${
      filme.titulo
    }" class="imagem-filme">
        </div>
        <div class="info"><strong>Descrição:</strong> ${descricaoLimitada}</div>
        <div class="info"><strong>Diretor:</strong> ${filme.diretor}</div>
        <div class="info"><strong>Gênero:</strong> ${filme.genero}</div>
        <div class="info"><strong>Ano:</strong> ${filme.ano}</div>
        <div class="info nota"><strong>Nota:</strong> ${filme.nota}</div>
        <div class="info"><strong>Duração:</strong> ${filme.duracao} min</div>
        <div class="acoes-filme">
          <button class="btn-alterar" onclick="editarFilme(${index})">Alterar</button>
          <button class="btn-excluir" onclick="excluirFilme(${index})">Excluir</button>
        </div>
      </div>
    `;
  });

  colorirNotas();
}

/* =========================================
    Função: Redirecionar para edição
========================================= */
function editarFilme(index) {
  localStorage.setItem("filmeIndexParaEditar", index);
  window.location.href = "alterar.html";
}

/* =========================================
    Função: Mostrar modal de sucesso ou redirecionar
========================================= */
function mostrarSucesso() {
  const modal = document.getElementById("sucessoModal");

  if (modal) {
    modal.style.display = "flex";
    const btnFechar = document.getElementById("btn-fechar-modal");
    btnFechar.focus();

    btnFechar.onclick = () => {
      modal.style.display = "none";
      window.location.href = "listagem.html";
    };
  } else {
    alert("Alterações concluídas.");
    window.location.href = "listagem.html";
  }
}

/* =========================================
    Função: Atualizar pré-visualização da imagem
========================================= */
function atualizarPreviewImagem(src) {
  const preview = document.getElementById("preview-imagem");
  if (!preview) return;

  if (src) {
    preview.src = src;
    preview.style.display = "block";
  } else {
    preview.src = "";
    preview.style.display = "none";
  }
}

/* =========================================
    Função: Carregar dados do filme na tela de alteração
========================================= */
function carregarFilmeParaAlterar() {
  const index = Number(localStorage.getItem("filmeIndexParaEditar"));
  const filmes = JSON.parse(localStorage.getItem("filmes")) || [];

  if (isNaN(index) || !filmes[index]) {
    alert("Filme não encontrado!");
    window.location.href = "index.html";
    return null;
  }

  const filme = filmes[index];

  document.getElementById("titulo").value = filme.titulo || "";
  document.getElementById("descricao").value = filme.descricao || "";
  document.getElementById("genero").value = filme.genero || "";
  document.getElementById("diretor").value = filme.diretor || "";
  document.getElementById("ano").value = filme.ano || "";
  document.getElementById("nota").value = filme.nota || "";
  document.getElementById("duracao").value = filme.duracao || "";
  document.getElementById("imagem").value = ""; // input file não pode ser preenchido por JS
  atualizarPreviewImagem(filme.imagem || "");

  return { filmes, filme, index };
}

document.addEventListener("DOMContentLoaded", () => {
  if (
    document.getElementById("form-filme") &&
    window.location.pathname.includes("alterar.html")
  ) {
    const data = carregarFilmeParaAlterar();
    if (!data) return;

    const { filmes, index } = data;
    const form = document.getElementById("form-filme");

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const titulo = document.getElementById("titulo").value.trim();
      const descricao = document.getElementById("descricao").value.trim();
      const genero = document.getElementById("genero").value.trim();
      const diretor = document.getElementById("diretor").value.trim();
      const ano = parseInt(document.getElementById("ano").value);
      const nota = parseFloat(
        document.getElementById("nota").value.replace(",", ".")
      );
      const duracao = parseInt(document.getElementById("duracao").value);
      const imagemInput = document.getElementById("imagem");
      const urlImagem = document.getElementById("urlImagem")
        ? document.getElementById("urlImagem").value.trim()
        : "";

      const salvarAlteracao = (imagemFinal) => {
        filmes[index] = {
          titulo,
          descricao,
          genero,
          diretor,
          ano,
          nota,
          duracao,
          imagem: imagemFinal,
        };

        localStorage.setItem("filmes", JSON.stringify(filmes));
        mostrarSucesso();
      };

      if (urlImagem !== "") {
        salvarAlteracao(urlImagem);
      } else if (
        imagemInput &&
        imagemInput.files &&
        imagemInput.files.length > 0
      ) {
        const reader = new FileReader();
        reader.onload = () => {
          salvarAlteracao(reader.result);
        };
        reader.readAsDataURL(imagemInput.files[0]);
      } else {
        // Se não mudou imagem nem colocou URL, mantém a anterior
        salvarAlteracao(filmes[index].imagem || "");
      }
    });
  }
});

/* =========================================
    Função: Cadastro de novos filmes
========================================= */
function configurarCadastroFilme() {
  const form = document.getElementById("form-filme");
  if (!form) return;

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    const titulo = document.getElementById("titulo").value.trim();
    const descricao = document.getElementById("descricao").value.trim();
    const diretor = document.getElementById("diretor").value.trim();
    const genero = document.getElementById("genero").value.trim();
    const ano = parseInt(document.getElementById("ano").value);
    const nota = parseFloat(document.getElementById("nota").value);
    const duracao = parseInt(document.getElementById("duracao").value);
    const imagemInput = document.getElementById("imagem");
    const urlImagemEl = document.getElementById("urlImagem");
    const urlImagem = urlImagemEl ? urlImagemEl.value.trim() : "";

    const filmes = JSON.parse(localStorage.getItem("filmes")) || [];

    const salvarFilme = (imagemFinal) => {
      const novoFilme = {
        titulo,
        descricao,
        diretor,
        genero,
        ano,
        nota,
        duracao,
        imagem: imagemFinal,
      };

      filmes.push(novoFilme);
      localStorage.setItem("filmes", JSON.stringify(filmes));
      window.location.href = "listagem.html";
    };

    if (urlImagem !== "") {
      salvarFilme(urlImagem);
    } else if (
      imagemInput &&
      imagemInput.files &&
      imagemInput.files.length > 0
    ) {
      const reader = new FileReader();
      reader.onload = () => {
        salvarFilme(reader.result);
      };
      reader.readAsDataURL(imagemInput.files[0]);
    } else {
      alert("Por favor, selecione uma imagem ou forneça uma URL.");
    }
  }); // Fecha o addEventListener
} // Fecha a função configurarCadastroFilme

/* =========================================
    Inicialização automática
========================================= */
document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("lista-filmes")) {
    // Verifica se já existem filmes no localStorage
    if (!localStorage.getItem("filmes")) {
      // Se não houver, inicializa com os filmes padrão
      inicializarFilmes();
    }
    carregarFilmes();
  }

  if (
    document.getElementById("form-filme") &&
    window.location.pathname.includes("alterar.html")
  ) {
    carregarFilmeParaAlterar();
  }

  if (
    document.getElementById("form-filme") &&
    window.location.pathname.includes("adicionar.html")
  ) {
    configurarCadastroFilme();
  }
});

/* =========================================
    Função opcional: inicializarFilmes()
    Use manualmente no console, se quiser resetar o localStorage
========================================= */
function inicializarFilmes() {
  const filmesIniciais = [
    {
      titulo: "O Poderoso Chefão",
      descricao:
        "A saga da família Corleone, marcada por honra, poder e sobrevivência, em meio ao mundo da máfia.",
      diretor: "Francis Ford Coppola",
      genero: "Drama / Crime",
      ano: 1972,
      nota: 9.2,
      duracao: 175,
      imagem: "img/filme1.jpg",
    },
    {
      titulo: "Interestelar",
      descricao:
        "Exploradores viajam por um buraco de minhoca em busca de um novo lar para garantir a sobrevivência.",
      diretor: "Christopher Nolan",
      genero: "Ficção Científica / Aventura",
      ano: 2014,
      nota: 8.6,
      duracao: 169,
      imagem: "img/filme2.jpg",
    },
    {
      titulo: "Parasita",
      descricao:
        "Família pobre se infiltra em uma casa rica, revelando desigualdades e segredos ocultos da sociedade.",
      diretor: "Bong Joon-ho",
      genero: "Suspense / Drama",
      ano: 2019,
      nota: 8.5,
      duracao: 132,
      imagem: "img/filme3.jpg",
    },
  ];

  localStorage.setItem("filmes", JSON.stringify(filmesIniciais));
}

function excluirFilme(index) {
  if (confirm("Tem certeza que deseja excluir este filme?")) {
    const filmes = JSON.parse(localStorage.getItem("filmes")) || [];
    filmes.splice(index, 1); // Remove 1 item no índice
    localStorage.setItem("filmes", JSON.stringify(filmes));
    carregarFilmes(); // Recarrega a lista atualizada
  }
}
