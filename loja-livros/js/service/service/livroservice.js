// CAMADA DE SERVIÇO (BUSINESS LAYER)
// Responsável por: Validar dados do produto, Calcular total da compra
class LivroService {
    constructor() {
        this.repository = new LivroRepository();
    }
    
    // Validar dados do produto (regra de negócio)
    validarLivro(livro) {
        const errors = [];
        
        if (!livro.title || livro.title.trim().length < 2) {
            errors.push("❌ Título deve ter pelo menos 2 caracteres");
        }
        
        if (!livro.author || livro.author.trim().length < 3) {
            errors.push("❌ Autor deve ter pelo menos 3 caracteres");
        }
        
        if (!livro.price || isNaN(livro.price) || livro.price <= 0) {
            errors.push("❌ Preço deve ser um valor positivo");
        }
        
        if (livro.price > 500) {
            errors.push("⚠️ Preço muito alto! Considere reduzir");
        }
        
        if (livro.publishYear && (livro.publishYear < 1500 || livro.publishYear > 2026)) {
            errors.push("❌ Ano de publicação inválido");
        }
        
        if (!livro.category) {
            errors.push("❌ Selecione uma categoria");
        }
        
        return {
            isValid: errors.length === 0,
            errors: errors
        };
    }
    
    // Regra de negócio: verificar título duplicado
    verificarTituloDuplicado(title, ignoreId = null) {
        const livrosExistentes = this.repository.getAll();
        return livrosExistentes.some(livro => 
            livro.title.toLowerCase() === title.toLowerCase() && livro.id !== ignoreId
        );
    }
    
    // Criar livro com regras de negócio
    criarLivro(livroData) {
        // Regra: verificar duplicidade
        if (this.verificarTituloDuplicado(livroData.title)) {
            throw new Error("Já existe um livro com este título!");
        }
        
        // Regra: aplicar desconto automático para livros caros (>= R$100)
        let finalPrice = parseFloat(livroData.price);
        let aplicouDesconto = false;
        
        if (finalPrice >= 100) {
            finalPrice = finalPrice * 0.9; // 10% de desconto
            aplicouDesconto = true;
        }
        
        const validacao = this.validarLivro({ ...livroData, price: finalPrice });
        if (!validacao.isValid) {
            throw new Error(validacao.errors.join("\n"));
        }
        
        const novoLivro = {
            ...livroData,
            price: finalPrice,
            aplicouDesconto: aplicouDesconto
        };
        
        return this.repository.create(novoLivro);
    }
    
    // Calcular total da compra (regra de negócio)
    calcularTotalCompra(carrinhoItems) {
        if (!carrinhoItems || carrinhoItems.length === 0) {
            return { subtotal: 0, desconto: 0, total: 0, frete: 15.90 };
        }
        
        const subtotal = carrinhoItems.reduce((sum, item) => sum + item.price, 0);
        
        // Regra: desconto progressivo
        let desconto = 0;
        if (subtotal >= 200) {
            desconto = subtotal * 0.15; // 15% de desconto
        } else if (subtotal >= 100) {
            desconto = subtotal * 0.10; // 10% de desconto
        } else if (subtotal >= 50) {
            desconto = subtotal * 0.05; // 5% de desconto
        }
        
        // Regra: frete grátis acima de R$150
        let frete = 15.90;
        if (subtotal >= 150) {
            frete = 0;
        }
        
        const total = subtotal - desconto + frete;
        
        return {
            subtotal: subtotal,
            desconto: desconto,
            frete: frete,
            total: total
        };
    }
    
    // Buscar livros com filtros
    buscarLivrosComFiltros(filtros) {
        let livros = this.repository.getAll();
        
        if (filtros.categoria && filtros.categoria !== 'todos') {
            livros = livros.filter(l => l.category === filtros.categoria);
        }
        
        if (filtros.searchTerm) {
            const term = filtros.searchTerm.toLowerCase();
            livros = livros.filter(l => 
                l.title.toLowerCase().includes(term) || 
                l.author.toLowerCase().includes(term)
            );
        }
        
        return livros;
    }
    
    // Regra: calcular preço com imposto por estado
    calcularPrecoComImposto(price, estado = 'SP') {
        const impostos = {
            'SP': 0.18,
            'RJ': 0.20,
            'MG': 0.17,
            'BA': 0.15,
            'default': 0.18
        };
        const aliquota = impostos[estado] || impostos.default;
        return price * (1 + aliquota);
    }
}