class CadastroController {
    constructor() {
        console.log('CadastroController iniciado!');
        this.livroService = new LivroService();
        this.init();
    }
    
    init() {
        this.adicionarEventListeners();
        this.mostrarLivrosRecentes();
        this.atualizarEstatisticas();
        
        window.addEventListener('livrosAtualizados', () => {
            this.mostrarLivrosRecentes();
            this.atualizarEstatisticas();
        });
    }
    
    atualizarEstatisticas() {
        const livros = this.livroService.getAllBooks();
        const total = livros.length;
        const totalElement = document.getElementById('totalLivros');
        const progressoBar = document.getElementById('progressoBar');
        
        if (totalElement) {
            totalElement.textContent = total;
        }
        
        if (progressoBar) {
            // Meta é 20 livros (15 iniciais + 5 para completar)
            const porcentagem = Math.min(100, (total / 20) * 100);
            progressoBar.style.width = `${porcentagem}%`;
        }
    }
    
    cadastrarLivro(event) {
        event.preventDefault();
        
        const livroData = {
            title: document.getElementById('title').value.trim(),
            author: document.getElementById('author').value.trim(),
            price: parseFloat(document.getElementById('price').value),
            publishYear: parseInt(document.getElementById('publishYear').value) || new Date().getFullYear(),
            category: document.getElementById('category').value,
            image: document.getElementById('image').value.trim() || `https://picsum.photos/130/170?random=${Date.now()}`,
            description: document.getElementById('description').value.trim()
        };
        
        try {
            const novoLivro = this.livroService.criarLivro(livroData);
            const livrosAtuais = this.livroService.getAllBooks();
            const faltam = 20 - livrosAtuais.length;
            
            let mensagemExtra = '';
            if (faltam > 0) {
                mensagemExtra = ` Faltam ${faltam} livro(s) para completar 20!`;
            } else if (faltam === 0) {
                mensagemExtra = ' 🎉 Parabéns! Você completou 20 livros!';
            } else {
                mensagemExtra = ` 🎉 Incrível! Agora temos ${livrosAtuais.length} livros no catálogo!`;
            }
            
            this.mostrarMensagem(`✅ Livro "${novoLivro.title}" cadastrado!${mensagemExtra}`, 'success');
            this.limparFormulario();
            this.mostrarLivrosRecentes();
            this.atualizarEstatisticas();
            
            if (novoLivro.aplicouDesconto) {
                this.mostrarMensagem('🎉 Desconto automático de 10% aplicado!', 'info');
            }
        } catch (error) {
            this.mostrarMensagem(error.message, 'error');
        }
    }
    
    mostrarLivrosRecentes() {
        const livros = this.livroService.getAllBooks();
        const ultimosLivros = livros.slice(-5).reverse();
        const container = document.getElementById('listaRecentes');
        
        if (!container) return;
        
        if (ultimosLivros.length === 0) {
            container.innerHTML = '<p>Nenhum livro cadastrado ainda</p>';
            return;
        }
        
        container.innerHTML = ultimosLivros.map(livro => `
            <div class="livro-recente-item" style="display:flex; justify-content:space-between; align-items:center; padding:12px; background:#ffeef4; border-radius:20px; margin-bottom:8px;">
                <div>
                    <strong>${livro.title}</strong><br>
                    <small>${livro.author} - R$ ${parseFloat(livro.price).toFixed(2)}</small>
                </div>
                <small>${livro.category}</small>
            </div>
        `).join('');
    }
    
    limparFormulario() {
        document.getElementById('formCadastroLivro').reset();
    }
    
    mostrarMensagem(msg, tipo) {
        const feedbackDiv = document.getElementById('mensagemFeedback');
        feedbackDiv.className = `mensagem-feedback ${tipo}`;
        feedbackDiv.innerHTML = msg;
        
        setTimeout(() => {
            feedbackDiv.className = 'mensagem-feedback';
            feedbackDiv.innerHTML = '';
        }, 5000);
    }
    
    adicionarEventListeners() {
        const form = document.getElementById('formCadastroLivro');
        if (form) {
            form.addEventListener('submit', (e) => this.cadastrarLivro(e));
        }
        
        const btnLimpar = document.getElementById('btnLimpar');
        if (btnLimpar) {
            btnLimpar.addEventListener('click', () => this.limparFormulario());
        }
    }
}

document.addEventListener('DOMContentLoaded', function() {
    console.log('Inicializando Cadastro...');
    window.cadastroController = new CadastroController();
});