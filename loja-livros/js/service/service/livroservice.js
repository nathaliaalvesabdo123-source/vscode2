class LivroService {
    constructor() {
this.repository = null;
    }
    

    setRepository(repository) {
        this.repository = repository;
    }
    /**
     * Validar dados do livro (REGRAS DE NEGÓCIO)
     * @param {Object} livro - Dados do livro a ser validado
     * @returns {Object} { isValid: boolean, errors: string[] }
     */
    validarLivro(livro) {
        const errors = [];
        
        if (!livro.title || livro.title.trim().length < 2) {
            errors.push("❌ Título deve ter pelo menos 2 caracteres");
        }
        
        if (livro.title && livro.title.length > 100) {
            errors.push("❌ Título não pode ter mais de 100 caracteres");
        }
        
        if (!livro.author || livro.author.trim().length < 3) {
            errors.push("❌ Autor deve ter pelo menos 3 caracteres");
        }
        
        if (!livro.price || isNaN(livro.price) || livro.price <= 0) {
            errors.push("❌ Preço deve ser um valor positivo");
        }
        
        if (livro.price > 500) {
            errors.push("⚠️ Preço muito alto! Considere reduzir para no máximo R$ 500,00");
        }
        
        if (livro.price < 1) {
            errors.push("❌ Preço não pode ser menor que R$ 1,00");
        }
        
        const anoAtual = new Date().getFullYear();
        if (livro.publishYear && (livro.publishYear < 1500 || livro.publishYear > anoAtual + 1)) {
            errors.push(`❌ Ano de publicação inválido (deve estar entre 1500 e ${anoAtual + 1})`);
        }
        
        if (!livro.category || livro.category === "") {
            errors.push("❌ Selecione uma categoria");
        }
        
        if (livro.description && livro.description.length > 500) {
            errors.push("❌ Descrição não pode ter mais de 500 caracteres");
        }
        
        return {
            isValid: errors.length === 0,
            errors: errors
        };
    }
    
    /**
     * Verificar se já existe um livro com o mesmo título (evitar duplicatas)
     * @param {string} title - Título a ser verificado
     * @param {number} ignoreId - ID a ser ignorado (para edição)
     * @returns {boolean} - True se existir duplicata
     */
    verificarTituloDuplicado(title, ignoreId = null) {
        if (!this.repository) {
            console.warn("Repositório não configurado no LivroService");
            return false;
        }
        
        const livrosExistentes = this.repository.getAll();
        return livrosExistentes.some(livro => 
            livro.title.toLowerCase() === title.toLowerCase() && 
            livro.id !== ignoreId &&
            livro.isDefault !== false
        );
    }
    
    /**
     * Aplicar desconto automático para livros caros
     * Regra: Livros com preço >= R$100 ganham 10% de desconto automático
     * @param {number} price - Preço original
     * @returns {Object} { novoPreco: number, descontoAplicado: boolean, percentual: number }
     */
    aplicarDescontoAutomatico(price) {
        const precoOriginal = parseFloat(price);
        let novoPreco = precoOriginal;
        let descontoAplicado = false;
        let percentual = 0;
        
        if (precoOriginal >= 100) {
            percentual = 10;
            novoPreco = precoOriginal * 0.9; 
            descontoAplicado = true;
        }
        
        if (precoOriginal >= 300) {
            percentual = 20;
            novoPreco = precoOriginal * 0.8;
            descontoAplicado = true;
        }
        
        return {
            novoPreco: Math.round(novoPreco * 100) / 100,
            descontoAplicado: descontoAplicado,
            percentual: percentual,
            economia: precoOriginal - novoPreco
        };
    }
    
    /**
     * Criar novo livro (aplicando todas as regras de negócio)
     * @param {Object} livroData - Dados do novo livro
     * @returns {Object} Livro criado
     * @throws {Error} Se houver erro de validação
     */
    criarLivro(livroData) {
        if (this.verificarTituloDuplicado(livroData.title)) {
            throw new Error(`❌ Já existe um livro com o título "${livroData.title}"!`);
        }
        
        const precoOriginal = parseFloat(livroData.price);
        const { novoPreco, descontoAplicado, percentual, economia } = this.aplicarDescontoAutomatico(precoOriginal);
        
        const livroParaValidar = { ...livroData, price: novoPreco };
        const validacao = this.validarLivro(livroParaValidar);
        
        if (!validacao.isValid) {
            throw new Error(validacao.errors.join("\n"));
        }
        
        const novoLivro = {
            ...livroData,
            price: novoPreco,
            precoOriginal: descontoAplicado ? precoOriginal : null,
            descontoAplicado: descontoAplicado,
            percentualDesconto: percentual,
            economiaCliente: economia,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            isDefault: false
        };
        
        if (this.repository) {
            return this.repository.create(novoLivro);
        }
        
        return novoLivro;
    }
    
    
    /**
     * Calcular total da compra com todas as regras de negócio
     * @param {Array} carrinhoItems - Itens no carrinho
     * @returns {Object} Detalhes do total
     */
    calcularTotalCompra(carrinhoItems) {
        if (!carrinhoItems || carrinhoItems.length === 0) {
            return {
                subtotal: 0,
                desconto: 0,
                frete: 15.90,
                total: 15.90,
                itens: 0,
                mensagemFrete: "Frete: R$ 15,90",
                economiaTotal: 0
            };
        }
        
        const subtotal = carrinhoItems.reduce((sum, item) => sum + (item.price || 0), 0);
        
        let desconto = 0;
        let percentualDesconto = 0;
        
        if (subtotal >= 200) {
            percentualDesconto = 15;
            desconto = subtotal * 0.15;
        } else if (subtotal >= 100) {
            percentualDesconto = 10;
            desconto = subtotal * 0.10;
        } else if (subtotal >= 50) {
            percentualDesconto = 5;
            desconto = subtotal * 0.05;
        }
        
        let frete = 15.90;
        let mensagemFrete = "Frete: R$ 15,90";
        
        if (subtotal >= 150) {
            frete = 0;
            mensagemFrete = "✨ Frete Grátis! ✨";
        }
        
        const isPrimeiraCompra = this.isPrimeiraCompra();
        let descontoPrimeiraCompra = 0;
        
        if (isPrimeiraCompra && subtotal > 0) {
            descontoPrimeiraCompra = subtotal * 0.10;
            desconto += descontoPrimeiraCompra;
            percentualDesconto += 10;
        }
        
        const total = subtotal - desconto + frete;
        const economiaTotal = desconto;
        
        return {
            subtotal: Math.round(subtotal * 100) / 100,
            desconto: Math.round(desconto * 100) / 100,
            percentualDesconto: percentualDesconto,
            frete: frete,
            total: Math.round(total * 100) / 100,
            itens: carrinhoItems.length,
            mensagemFrete: mensagemFrete,
            economiaTotal: Math.round(economiaTotal * 100) / 100,
            primeiraCompra: isPrimeiraCompra && subtotal > 0,
            descontoPrimeiraCompra: Math.round(descontoPrimeiraCompra * 100) / 100
        };
    }
    
    /**
     * Verificar se é primeira compra do usuário
     * @returns {boolean}
     */
    isPrimeiraCompra() {
        const historico = localStorage.getItem('historico_compras');
        return !historico || JSON.parse(historico).length === 0;
    }
    
    /**
     * Registrar uma compra concluída
     * @param {Object} compra - Dados da compra
     */
    registrarCompra(compra) {
        const historico = localStorage.getItem('historico_compras');
        const compras = historico ? JSON.parse(historico) : [];
        compras.push({
            ...compra,
            data: new Date().toISOString()
        });
        localStorage.setItem('historico_compras', JSON.stringify(compras));
    }

    
    /**
     * Buscar livros com múltiplos filtros (QUERY PARAMETERS)
     * @param {Object} filtros - Filtros a serem aplicados
     * @returns {Array} Livros filtrados
     */
    buscarLivrosComFiltros(filtros) {
        if (!this.repository) {
            console.warn("Repositório não configurado");
            return [];
        }
        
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
        
        // Filtro por preço mínimo (QUERY PARAMETER)
        if (filtros.precoMin && filtros.precoMin > 0) {
            livros = livros.filter(l => l.price >= filtros.precoMin);
        }
        
        if (filtros.precoMax && filtros.precoMax > 0) {
            livros = livros.filter(l => l.price <= filtros.precoMax);
        }
        
        if (filtros.ordenarPor) {
            switch(filtros.ordenarPor) {
                case 'preco_asc':
                    livros.sort((a, b) => a.price - b.price);
                    break;
                case 'preco_desc':
                    livros.sort((a, b) => b.price - a.price);
                    break;
                case 'titulo_asc':
                    livros.sort((a, b) => a.title.localeCompare(b.title));
                    break;
                case 'ano_desc':
                    livros.sort((a, b) => (b.publishYear || 0) - (a.publishYear || 0));
                    break;
                default:
                
                    livros.sort((a, b) => a.id - b.id);
            }
        }
        
        return livros;
    }
    
    /**
     * Calcular preço com imposto por estado (REGRAS DE NEGÓCIO)
     * @param {number} price - Preço do produto
     * @param {string} estado - Sigla do estado (SP, RJ, MG, BA, etc)
     * @returns {Object} Detalhes do imposto
     */
    calcularPrecoComImposto(price, estado = 'SP') {
        const impostos = {
            'SP': { aliquota: 0.18, nome: 'São Paulo' },
            'RJ': { aliquota: 0.20, nome: 'Rio de Janeiro' },
            'MG': { aliquota: 0.17, nome: 'Minas Gerais' },
            'BA': { aliquota: 0.15, nome: 'Bahia' },
            'RS': { aliquota: 0.16, nome: 'Rio Grande do Sul' },
            'PR': { aliquota: 0.16, nome: 'Paraná' },
            'DF': { aliquota: 0.19, nome: 'Distrito Federal' },
            'default': { aliquota: 0.18, nome: 'Outros estados' }
        };
        
        const impostoInfo = impostos[estado] || impostos.default;
        const valorImposto = price * impostoInfo.aliquota;
        const precoFinal = price + valorImposto;
        
        return {
            precoOriginal: price,
            estado: estado,
            estadoNome: impostoInfo.nome,
            aliquota: impostoInfo.aliquota * 100 + '%',
            valorImposto: Math.round(valorImposto * 100) / 100,
            precoFinal: Math.round(precoFinal * 100) / 100
        };
    }
    
    /**
     * Validar e aplicar cupom de desconto (REGRAS DE NEGÓCIO)
     * @param {string} codigo - Código do cupom
     * @param {number} subtotal - Subtotal da compra
     * @returns {Object} Resultado da aplicação do cupom
     */
    aplicarCupom(codigo, subtotal) {
        const cupons = {
            'BEMVINDO10': { tipo: 'percentual', valor: 10, descricao: '10% OFF na primeira compra', validade: 'primeira_compra' },
            'ROSALOVE': { tipo: 'percentual', valor: 15, descricao: '15% OFF para amantes de romance', validade: 'sempre' },
            'LIVRO20': { tipo: 'percentual', valor: 20, descricao: '20% OFF em livros', validade: 'sempre', minimo: 100 },
            'FRETEGRATIS': { tipo: 'frete', valor: 0, descricao: 'Frete Grátis', validade: 'sempre' },
            'CASHBACK': { tipo: 'fixo', valor: 20, descricao: 'R$ 20 de desconto', validade: 'sempre', minimo: 150 }
        };
        
        const cupom = cupons[codigo.toUpperCase()];
        
        if (!cupom) {
            return {
                valido: false,
                mensagem: `❌ Cupom "${codigo}" inválido!`,
                desconto: 0,
                novoTotal: subtotal
            };
        }
        
        if (cupom.minimo && subtotal < cupom.minimo) {
            return {
                valido: false,
                mensagem: `❌ Cupom requer compra mínima de R$ ${cupom.minimo.toFixed(2)}`,
                desconto: 0,
                novoTotal: subtotal
            };
        }
        
        let desconto = 0;
        
        switch(cupom.tipo) {
            case 'percentual':
                desconto = subtotal * (cupom.valor / 100);
                break;
            case 'fixo':
                desconto = cupom.valor;
                break;
            case 'frete':
                desconto = 15.90; 
                break;
        }
        
        if (desconto > subtotal * 0.5) {
            desconto = subtotal * 0.5;
        }
        
        return {
            valido: true,
            mensagem: `✅ Cupom aplicado! ${cupom.descricao}`,
            desconto: Math.round(desconto * 100) / 100,
            novoTotal: Math.round((subtotal - desconto) * 100) / 100,
            cupom: cupom
        };
    }
    
    /**
     * Obter estatísticas do catálogo
     * @returns {Object} Estatísticas
     */
    getEstatisticasCatalogo() {
        if (!this.repository) {
            return { total: 0, porCategoria: {}, precoMedio: 0 };
        }
        
        const livros = this.repository.getAll();
        const total = livros.length;
        const porCategoria = {};
        let somaPrecos = 0;
        
        livros.forEach(livro => {
            porCategoria[livro.category] = (porCategoria[livro.category] || 0) + 1;
            somaPrecos += livro.price;
        });
        
        return {
            total: total,
            porCategoria: porCategoria,
            precoMedio: total > 0 ? Math.round(somaPrecos / total * 100) / 100 : 0,
            livrosCadastrados: livros.filter(l => !l.isDefault).length,
            livrosPadrao: livros.filter(l => l.isDefault).length
        };
    }
    
    /**
     * Recomendar livros baseado no carrinho (REGRAS DE NEGÓCIO)
     * @param {Array} carrinho - Itens no carrinho
     * @returns {Array} Livros recomendados
     */
    recomendarLivros(carrinho) {
        if (!this.repository || carrinho.length === 0) {
            return [];
        }
        
        const categoriasNoCarrinho = [...new Set(carrinho.map(item => item.category))];
        const todosLivros = this.repository.getAll();
        
        const idsNoCarrinho = new Set(carrinho.map(item => item.id));
        
        const recomendacoes = [];
        
        for (const categoria of categoriasNoCarrinho) {
            const livrosDaCategoria = todosLivros.filter(l => 
                l.category === categoria && !idsNoCarrinho.has(l.id)
            );
            recomendacoes.push(...livrosDaCategoria.slice(0, 2)); 
        }
        
        const unicos = [...new Map(recomendacoes.map(l => [l.id, l])).values()];
        return unicos.slice(0, 5);
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = LivroService;
}