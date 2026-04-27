// CAMADA DE SERVIÇO DO CARRINHO
class CarrinhoService {
    constructor(livroService) {
        this.livroService = livroService;
        this.carrinho = this.carregarCarrinho();
    }
    
    carregarCarrinho() {
        const saved = localStorage.getItem('carrinho_service_data');
        return saved ? JSON.parse(saved) : [];
    }
    
    salvarCarrinho() {
        localStorage.setItem('carrinho_service_data', JSON.stringify(this.carrinho));
    }
    
    adicionarAoCarrinho(bookId) {
        const livro = this.livroService.repository.getById(bookId);
        
        if (!livro) {
            throw new Error("Livro não encontrado");
        }
        
        this.carrinho.push(livro);
        this.salvarCarrinho();
        return this.carrinho;
    }
    
    removerDoCarrinho(index) {
        if (index >= 0 && index < this.carrinho.length) {
            this.carrinho.splice(index, 1);
            this.salvarCarrinho();
        }
        return this.carrinho;
    }
    
    limparCarrinho() {
        this.carrinho = [];
        this.salvarCarrinho();
        return this.carrinho;
    }
    
    getCarrinho() {
        return this.carrinho;
    }
    
    getTotalCompra() {
        return this.livroService.calcularTotalCompra(this.carrinho);
    }
}