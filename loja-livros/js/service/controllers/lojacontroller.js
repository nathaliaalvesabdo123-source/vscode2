// CAMADA DE APRESENTAÇÃO (INTERFACE)
// Responsável por: Mostrar produtos na tela, interações do usuário
class LojaController {
    constructor() {
        this.livroService = new LivroService();
        this.carrinhoService = new CarrinhoService(this.livroService);
        this.filtroAtual = 'todos';
        this.termoBusca = '';
        this.init();
    }
    
    init() {
        this.renderizarLivros();
        this.renderizarCarrinho();
        this.adicionarEventListeners();
        
        // Ouvir atualizações de livros
        window.addEventListener('livrosAtualizados', () => {
            this.renderizarLivros();
        });
    }
    
    renderizarLivros() {
        const filtros = {
            categoria: this.filtroAtual,
            searchTerm: this.termoBusca
        };
        
        const livros = this.livroService.buscarLivrosComFiltros(filtros);
        const bookGrid = document.getElementById('bookGrid');
        
        if (!bookGrid) return;
        
        if (livros.length === 0) {
            bookGrid.innerHTML = '<div class="no-results">Nenhum livro encontrado 💔</div>';
            return;
        }
        
        bookGrid.innerHTML = livros.map(livro => `
            <div class="book-card">
                <div class="img-container">
                    <img src="${livro.image}" alt="${livro.title}" onerror="this.src='https://picsum.photos/130/170?random=${livro.id}'">
                </div>
                <div class="book-title">${livro.title}</div>
                <div class="book-author">${livro.author}</div>
                <div class="book-price">R$ ${livro.price.toFixed(2)}</div>
                <button class="add-to-cart" data-id="${livro.id}">
                    <i class="fas fa-cart-plus"></i> Adicionar
                </button>
            </div>
        `).join('');
        
        // Adicionar eventos aos botões
        document.querySelectorAll('.add-to-cart').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(btn.dataset.id);
                this.adicionarAoCarrinho(id);
            });
        });
    }
    
    renderizarCarrinho() {
        const carrinho = this.carrinhoService.getCarrinho();
        const cartItems = document.getElementById('cartItems');
        const cartTotal = document.getElementById('cartTotal');
        
        if (!cartItems) return;
        
        if (carrinho.length === 0) {
            cartItems.innerHTML = '<p style="text-align:center">Carrinho vazio 💕</p>';
            cartTotal.textContent = 'Total: R$ 0,00';
            return;
        }
        
        cartItems.innerHTML = carrinho.map((item, index) => `
            <div class="cart-item">
                <div>
                    <div class="cart-item-title">${item.title}</div>
                    <small>R$ ${item.price.toFixed(2)}</small>
                </div>
                <button class="remove-item" data-index="${index}">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `).join('');
        
        const totalInfo = this.carrinhoService.getTotalCompra();
        cartTotal.innerHTML = `
            <div>Subtotal: R$ ${totalInfo.subtotal.toFixed(2)}</div>
            <div>Desconto: -R$ ${totalInfo.desconto.toFixed(2)}</div>
            <div>Frete: R$ ${totalInfo.frete.toFixed(2)}</div>
            <div style="font-size:1.4rem;"><strong>Total: R$ ${totalInfo.total.toFixed(2)}</strong></div>
        `;
        
        // Adicionar eventos de remover
        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(btn.dataset.index);
                this.removerDoCarrinho(index);
            });
        });
    }
    
    adicionarAoCarrinho(bookId) {
        try {
            this.carrinhoService.adicionarAoCarrinho(bookId);
            this.renderizarCarrinho();
            this.mostrarNotificacao('📚 Livro adicionado ao carrinho!', 'success');
        } catch (error) {
            this.mostrarNotificacao(error.message, 'error');
        }
    }
    
    removerDoCarrinho(index) {
        this.carrinhoService.removerDoCarrinho(index);
        this.renderizarCarrinho();
        this.mostrarNotificacao('🗑️ Item removido do carrinho', 'info');
    }
    
    limparCarrinho() {
        this.carrinhoService.limparCarrinho();
        this.renderizarCarrinho();
        this.mostrarNotificacao('🧹 Carrinho limpo!', 'info');
    }
    
    filtrarPorCategoria(categoria) {
        this.filtroAtual = categoria;
        this.renderizarLivros();
        
        // Atualizar botões ativos
        document.querySelectorAll('.filtro-btn').forEach(btn => {
            if (btn.dataset.categoria === categoria) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }
    
    buscarLivros(termo) {
        this.termoBusca = termo;
        this.renderizarLivros();
    }
    
    mostrarNotificacao(msg, tipo) {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.innerHTML = `<i class="fas ${tipo === 'success' ? 'fa-check-circle' : 'fa-info-circle'}"></i> ${msg}`;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 2500);
    }
    
    adicionarEventListeners() {
        
        const searchBar = document.getElementById('searchBar');
        if (searchBar) {
            searchBar.addEventListener('input', (e) => this.buscarLivros(e.target.value));
        }
        
        const clearBtn = document.getElementById('clearCartBtn');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => this.limparCarrinho());
        }
        
        document.querySelectorAll('.filtro-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const categoria = btn.dataset.categoria;
                this.filtrarPorCategoria(categoria);
            });
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.lojaController = new LojaController();
});