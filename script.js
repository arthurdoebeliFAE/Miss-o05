// 🔧 Configurações do Airtable
const API_TOKEN = "patRDCGPBKG38pA63.7324856dd0d6859996e99ab73c3b5195f744190b23e45f343cf186cd49ba96ea";
const BASE_ID = "appIPnGoRdwKXO3rC";
const TABLE_NAME = "Filmes"; // Nome da tabela criada no Airtable

const API_URL = `https://api.airtable.com/v0/${BASE_ID}/${TABLE_NAME}`;

// Seletores
const lista = document.getElementById("lista");
const statusDiv = document.getElementById("status");
const form = document.getElementById("addForm");

// Função para mostrar status
function showStatus(msg, isError = false) {
  statusDiv.textContent = msg;
  statusDiv.style.color = isError ? "#e50914" : "#46d369"; // verde Netflix
}

// Listar registros
async function getRecords() {
  lista.innerHTML = "";
  showStatus("Carregando...");

  try {
    const res = await fetch(API_URL, {
      headers: { Authorization: `Bearer ${API_TOKEN}` }
    });
    const data = await res.json();

    if (!data.records || data.records.length === 0) {
      showStatus("Nenhum registro encontrado.");
      return;
    }

    showStatus("");

    data.records.forEach(record => {
      const { Titulo, Genero, Ano } = record.fields;

      const card = document.createElement("div");
      card.className = "card";

      const info = document.createElement("div");
      info.className = "card-info";
      info.innerHTML = `<h3>${Titulo || "Sem título"}</h3>
                        <p>🎭 ${Genero || "Sem gênero"}</p>
                        <p>📅 ${Ano || "Sem ano"}</p>`;

      const buttonContainer = document.createElement("div");
      buttonContainer.className = "button-container";

      const editBtn = document.createElement("button");
      editBtn.textContent = "Editar";
      editBtn.className = "edit-btn";
      editBtn.onclick = () => editRecord(record.id, Titulo, Genero, Ano, card);

      const delBtn = document.createElement("button");
      delBtn.textContent = "Excluir";
      delBtn.className = "delete-btn";
      delBtn.onclick = () => deleteRecord(record.id);

      buttonContainer.appendChild(editBtn);
      buttonContainer.appendChild(delBtn);

      card.appendChild(info);
      card.appendChild(buttonContainer);
      lista.appendChild(card);
    });
  } catch (error) {
    console.error(error);
    showStatus("Erro ao carregar registros", true);
  }
}

// Criar registro
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const titulo = document.getElementById("titulo").value;
  const genero = document.getElementById("genero").value;
  const ano = document.getElementById("ano").value;

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${API_TOKEN}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        fields: { Titulo: titulo, Genero: genero, Ano: parseInt(ano) }
      })
    });

    if (!res.ok) throw new Error("Erro ao adicionar");

    showStatus("Adicionado com sucesso!");
    form.reset();
    getRecords();
  } catch (error) {
    console.error(error);
    showStatus("Erro ao adicionar registro", true);
  }
});

// Editar registro
function editRecord(id, titulo, genero, ano, cardElement) {
  // Criar formulário de edição inline
  const cardInfo = cardElement.querySelector('.card-info');
  
  cardInfo.innerHTML = `
    <input type="text" id="edit-titulo-${id}" value="${titulo || ''}" class="edit-input">
    <input type="text" id="edit-genero-${id}" value="${genero || ''}" class="edit-input">
    <input type="number" id="edit-ano-${id}" value="${ano || ''}" class="edit-input">
  `;
  
  // Substituir botões
  const buttonContainer = cardElement.querySelector('.button-container');
  buttonContainer.innerHTML = `
    <button class="save-btn" onclick="saveEditRecord('${id}')">Salvar</button>
    <button class="cancel-btn" onclick="cancelEditRecord()">Cancelar</button>
  `;
}

// Salvar edição
async function saveEditRecord(id) {
  const titulo = document.getElementById(`edit-titulo-${id}`).value;
  const genero = document.getElementById(`edit-genero-${id}`).value;
  const ano = document.getElementById(`edit-ano-${id}`).value;

  try {
    const res = await fetch(`${API_URL}/${id}`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${API_TOKEN}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        fields: { Titulo: titulo, Genero: genero, Ano: parseInt(ano) }
      })
    });

    if (!res.ok) throw new Error("Erro ao editar");

    showStatus("Editado com sucesso!");
    getRecords(); // Recarregar a lista
  } catch (error) {
    console.error(error);
    showStatus("Erro ao editar registro", true);
  }
}

// Cancelar edição
function cancelEditRecord() {
  getRecords(); // Recarregar a lista para restaurar estado original
}

// Excluir registro
async function deleteRecord(id) {
  try {
    const res = await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${API_TOKEN}` }
    });

    if (!res.ok) throw new Error("Erro ao excluir");

    showStatus("Excluído com sucesso!");
    getRecords();
  } catch (error) {
    console.error(error);
    showStatus("Erro ao excluir registro", true);
  }
}

// Inicializa
getRecords();
