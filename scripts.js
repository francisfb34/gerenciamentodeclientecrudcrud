  // Configuração da API do CrudCrud

      const API_URL =
        "https://crudcrud.com/api/9351f3d55261407cbed35de1172c26ed";
      const ENDPOINT_CLIENTES = `${API_URL}/clientes`;

      // Elementos do DOM
      const formCliente = document.getElementById("form-cliente");
      const btnLimpar = document.getElementById("btn-limpar");
      const btnCarregar = document.getElementById("btn-carregar");
      const listaClientes = document.getElementById("lista-clientes");
      const mensagem = document.getElementById("mensagem");
      const semClientes = document.getElementById("sem-clientes");

      // Função para exibir mensagens
      function exibirMensagem(texto, tipo = "info") {
        mensagem.textContent = texto;
        mensagem.className = `mensagem ${tipo}`;

        if (tipo !== "info") {
          setTimeout(() => {
            mensagem.className = "mensagem";
          }, 5000);
        }
      }

          // Função para limpar o formulário
      function limparFormulario() {
        document.getElementById("nome").value = "";
        document.getElementById("email").value = "";
        document.getElementById("nome").focus();
      }

      // Função para validar e-mail
      function validarEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
      }

         // Cadastrar um novo cliente
      async function cadastrarCliente(cliente) {
        try {
          const response = await fetch(ENDPOINT_CLIENTES, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(cliente),
          });

          if (!response.ok) {
            throw new Error(`Erro HTTP: ${response.status}`);
          }

          return await response.json();
        } catch (error) {
          console.error("Erro no cadastro:", error);
          throw error;
        }
      }
    // Listar todos os clientes
      async function listarClientes() {
        try {
          const response = await fetch(ENDPOINT_CLIENTES);

          if (!response.ok) {
            throw new Error(`Erro HTTP: ${response.status}`);
          }

          const clientes = await response.json();
          return clientes;
        } catch (error) {
          console.error("Erro na listagem:", error);
          throw error;
        }
      }

      // Excluir um cliente
      async function excluirCliente(id) {
        try {
          const response = await fetch(`${ENDPOINT_CLIENTES}/${id}`, {
            method: "DELETE",
          });

          if (!response.ok) {
            throw new Error(`Erro HTTP: ${response.status}`);
          }

          return true;
        } catch (error) {
          console.error("Erro na exclusão:", error);
          throw error;
        }
      }

      // Atualizar a lista de clientes na tela
      function atualizarListaClientes(clientes) {
        listaClientes.innerHTML = "";

        if (clientes.length === 0) {
          semClientes.style.display = "";
          listaClientes.appendChild(semClientes);
          return;
        }

        semClientes.style.display = "none";

        clientes.forEach((cliente) => {
          const tr = document.createElement("tr");

          const tdNome = document.createElement("td");
          tdNome.textContent = cliente.nome || "Nome não informado";

          const tdEmail = document.createElement("td");
          tdEmail.textContent = cliente.email || "E-mail não informado";

          const tdAcoes = document.createElement("td");

          const btnExcluir = document.createElement("button");
          btnExcluir.className = "btn btn-danger";
          btnExcluir.innerHTML = '<i class="fas fa-trash-alt"></i> Excluir';
          btnExcluir.onclick = () =>
            confirmarExclusao(cliente._id, cliente.nome);

          tdAcoes.appendChild(btnExcluir);

          tr.appendChild(tdNome);
          tr.appendChild(tdEmail);
          tr.appendChild(tdAcoes);

          listaClientes.appendChild(tr);
        });
      }

      // Confirmar exclusão de cliente
      async function confirmarExclusao(id, nome) {
        if (confirm(`Tem certeza que deseja excluir o cliente "${nome}"?`)) {
          try {
            exibirMensagem("Excluindo cliente...", "info");
            await excluirCliente(id);
            exibirMensagem("Cliente excluído com sucesso!", "sucesso");
            carregarClientes();
          } catch (error) {
            exibirMensagem("Erro ao excluir cliente", "erro");
          }
        }
      }

      // Carregar e exibir clientes
      async function carregarClientes() {
        try {
          exibirMensagem("Carregando clientes...", "info");
          const clientes = await listarClientes();
          atualizarListaClientes(clientes);

          if (clientes.length > 0) {
            exibirMensagem(
              `${clientes.length} cliente(s) carregado(s) com sucesso!`,
              "sucesso",
            );
          } else {
            exibirMensagem("Nenhum cliente cadastrado ainda.", "info");
          }
        } catch (error) {
          exibirMensagem(
            "Erro ao carregar clientes. Verifique sua conexão ou a chave da API.",
            "erro",
          );
          atualizarListaClientes([]);
        }
      }

      // Event Listeners
      formCliente.addEventListener("submit", async function (e) {
        e.preventDefault();

        const nome = document.getElementById("nome").value.trim();
        const email = document.getElementById("email").value.trim();

        // Validação
        if (!nome) {
          exibirMensagem("Por favor, informe o nome do cliente.", "erro");
          document.getElementById("nome").focus();
          return;
        }

        if (!email) {
          exibirMensagem("Por favor, informe o e-mail do cliente.", "erro");
          document.getElementById("email").focus();
          return;
        }

        if (!validarEmail(email)) {
          exibirMensagem("Por favor, informe um e-mail válido.", "erro");
          document.getElementById("email").focus();
          return;
        }

        
        // Criar objeto cliente
        const cliente = {
          nome: nome,
          email: email,
          dataCadastro: new Date().toISOString(),
        };

        try {
          // Desabilitar botão durante o cadastro
          const btnSalvar = document.getElementById("btn-salvar");
          btnSalvar.disabled = true;
          btnSalvar.innerHTML =
            '<i class="fas fa-spinner fa-spin"></i> Salvando...';

          // Cadastrar cliente
          exibirMensagem("Cadastrando cliente...", "info");
          await cadastrarCliente(cliente);

          // Sucesso
          exibirMensagem("Cliente cadastrado com sucesso!", "sucesso");
          limparFormulario();

          // Recarregar lista de clientes
          await carregarClientes();
        } catch (error) {
          exibirMensagem("Erro ao cadastrar cliente. Tente novamente.", "erro");
        } finally {
          // Reabilitar botão
          const btnSalvar = document.getElementById("btn-salvar");
          btnSalvar.disabled = false;
          btnSalvar.innerHTML = '<i class="fas fa-save"></i> Salvar Cliente';
        }
      });

      btnLimpar.addEventListener("click", limparFormulario);

      btnCarregar.addEventListener("click", carregarClientes);

      // Carregar clientes ao iniciar a página automaticamente
      document.addEventListener("DOMContentLoaded", () => {
        exibirMensagem("Aplicação carregada. Carregando clientes...", "info");
        document.getElementById("nome").focus();
        // Carrega os clientes automaticamente ao iniciar
        carregarClientes();
      });