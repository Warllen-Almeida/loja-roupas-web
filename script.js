document.addEventListener('DOMContentLoaded', () => {

  // ===============================================
  // 1. MENU MOBILE (GAVETA LATERAL) - Funciona em todas as páginas
  // ===============================================
  const menuToggle = document.getElementById('menu-toggle');
  const mobileOverlay = document.getElementById('mobile-menu-overlay');
  const closeMenuBtn = document.getElementById('close-mobile-menu');

  if (menuToggle && mobileOverlay && closeMenuBtn) {
    // Abrir
    menuToggle.addEventListener('click', () => {
      mobileOverlay.classList.add('ativo');
    });

    // Fechar no X
    closeMenuBtn.addEventListener('click', () => {
      mobileOverlay.classList.remove('ativo');
    });

    // Fechar clicando fora
    mobileOverlay.addEventListener('click', (e) => {
      if (e.target === mobileOverlay) {
        mobileOverlay.classList.remove('ativo');
      }
    });
  }

  // ===============================================
  // 2. CARRINHO DE COMPRAS (Lógica Global)
  // ===============================================
  const cartButton = document.getElementById('cartButton');
  const cartSidebar = document.getElementById('cartSidebar');
  const closeCartButton = document.getElementById('closeCart');
  const cartContent = document.getElementById('cartContent');
  const cartTotalEl = document.getElementById('cartTotal');
  const cartCountEl = document.getElementById('cartCount');

  // Função para abrir/fechar carrinho
  function toggleCart() {
    if (cartSidebar) cartSidebar.classList.toggle('show');
  }

  if (cartButton) cartButton.addEventListener('click', toggleCart);
  if (closeCartButton) closeCartButton.addEventListener('click', toggleCart);

  // Função global para adicionar ao carrinho
  window.adicionarAoCarrinho = function(id, nome, preco, imagem) {
    let carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
    
    // Verifica se já existe (opcional, aqui estamos apenas adicionando)
    carrinho.push({ id, name: nome, price: preco, image: imagem });
    
    localStorage.setItem('carrinho', JSON.stringify(carrinho));
    loadCart(); // Recarrega visualmente
    
    // Abre o carrinho para mostrar que funcionou
    if (cartSidebar) cartSidebar.classList.add('show');
    
    // Mostra notificação se existir
    const notif = document.getElementById('notificacao');
    if (notif) {
        notif.classList.add('mostrar');
        setTimeout(() => notif.classList.remove('mostrar'), 3000);
    }
  };

  // Função para carregar itens do localStorage para a tela
  function loadCart() {
    if (!cartContent) return; // Se não tiver carrinho na tela, para.

    const savedItems = JSON.parse(localStorage.getItem('carrinho')) || [];
    cartContent.innerHTML = ''; // Limpa

    let total = 0;

    savedItems.forEach((item, index) => {
      const divItem = document.createElement('div');
      divItem.classList.add('cart-item');
      
      // Tenta converter preço para número
      let precoNum = 0;
      if(item.price) {
        let precoLimpo = item.price.replace('R$', '').replace('.', '').replace(',', '.').trim();
        precoNum = parseFloat(precoLimpo);
      }
      if (!isNaN(precoNum)) total += precoNum;

      divItem.innerHTML = `
        <div style="display: flex; align-items: center; gap: 10px; width: 100%; margin-bottom: 10px; border-bottom: 1px solid #eee; padding-bottom: 10px;">
          ${item.image ? `<img src="${item.image}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 4px;">` : ''}
          <div style="flex: 1;">
            <p style="margin: 0; font-weight: bold; font-size: 0.85rem;">${item.name}</p>
            <p style="margin: 0; font-size: 0.8rem; color: #555;">${item.price}</p>
          </div>
          <button class="remover-item" data-index="${index}" style="color: red; background: none; border: none; cursor: pointer; font-weight: bold;">X</button>
        </div>
      `;
      cartContent.appendChild(divItem);
    });

    // Atualiza Total
    if (cartTotalEl) {
        cartTotalEl.textContent = `Total: R$ ${total.toFixed(2).replace('.', ',')}`;
    }

    // Atualiza Bolinha do contador
    if (cartCountEl) {
        cartCountEl.textContent = savedItems.length;
        cartCountEl.style.display = savedItems.length > 0 ? 'flex' : 'none';
    }
  }

  // Evento para remover item (delegação de evento)
  if (cartContent) {
      cartContent.addEventListener('click', function(e) {
          if (e.target.classList.contains('remover-item')) {
              const index = e.target.getAttribute('data-index');
              let carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
              carrinho.splice(index, 1); // Remove o item pelo índice
              localStorage.setItem('carrinho', JSON.stringify(carrinho));
              loadCart();
          }
      });
  }

  // Carrega o carrinho ao abrir a página
  loadCart();

  // ===============================================
  // 3. FINALIZAR COMPRA (WHATSAPP)
  // ===============================================
  window.finalizarCompra = function() {
    const carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
    if (carrinho.length === 0) {
      alert("Seu carrinho está vazio!");
      return;
    }

    let mensagem = "Olá, Great Works! Gostaria de finalizar o seguinte pedido:%0A%0A";
    let total = 0;

    carrinho.forEach(item => {
      let precoNum = 0;
      if(item.price) {
         let precoLimpo = item.price.replace('R$', '').replace('.', '').replace(',', '.').trim();
         precoNum = parseFloat(precoLimpo);
      }
      if (!isNaN(precoNum)) total += precoNum;
      
      mensagem += `▪️ ${item.name} - ${item.price}%0A`;
    });

    mensagem += `%0A*Total do Pedido: R$ ${total.toFixed(2).replace('.', ',')}*`;
    mensagem += "%0A%0AAguardo as instruções de pagamento!";

    const telefone = "5511910328149"; // Seu número aqui
    const linkZap = `https://wa.me/${telefone}?text=${mensagem}`;
    window.open(linkZap, '_blank');
  };

  // ===============================================
  // 4. BARRA DE PESQUISA (Só roda se existir a barra)
  // ===============================================
  const barraPesquisa = document.getElementById('barraPesquisa');
  if (barraPesquisa) {
    barraPesquisa.addEventListener('keyup', function(e) {
      const termo = e.target.value.toLowerCase();
      const produtos = document.querySelectorAll('.produto');

      produtos.forEach(produto => {
        const titulo = produto.querySelector('h3').textContent.toLowerCase();
        if (titulo.includes(termo)) {
          produto.style.display = 'flex'; // Mantém flex para o card não quebrar
        } else {
          produto.style.display = 'none';
        }
      });
    });
  }

  // ===============================================
  // 5. LOGIN (Reconhecer Usuário)
  // ===============================================
  function verificarLogin() {
    const usuarioLogado = JSON.parse(localStorage.getItem('usuarioLogado'));
    const divBoasVindas = document.getElementById('boasVindas');
    const botaoLogin = document.querySelector('a[href="login.html"].icon-btn'); // Seleciona pelo link

    if (usuarioLogado && divBoasVindas) {
      divBoasVindas.innerHTML = `<span style="font-size: 0.8rem; font-weight: bold; margin-right: 10px;">Olá, ${usuarioLogado.nome.split(' ')[0]}</span>`;
      
      if (botaoLogin) {
        botaoLogin.href = "#"; 
        botaoLogin.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="red" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>`; // Ícone de sair
        botaoLogin.title = "Sair da conta";
        botaoLogin.addEventListener('click', function(e) {
          e.preventDefault();
          localStorage.removeItem('usuarioLogado');
          alert("Você saiu da conta.");
          location.reload();
        });
      }
    }
  }
  verificarLogin();

});