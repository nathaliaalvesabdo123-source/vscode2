
class LivroRepository {
    constructor() {
        this.storageKey = 'livros_db';
        this.initDefaultBooks();
    }
    
    initDefaultBooks() {
        const existing = localStorage.getItem(this.storageKey);
        if (!existing) {
    
            const defaultBooks = [
                { id: 1, title: "Amor & Gelato", author: "Jenna Evans Welch", price: 42.90, image: "https://picsum.photos/130/170?random=1", category: "Romance", description: "Uma história de amor na Itália", publishYear: 2016, stock: 10 },
                { id: 2, title: "É Assim Que Acaba", author: "Colleen Hoover", price: 39.90, image: "https://picsum.photos/130/170?random=2", category: "Romance", description: "Um romance emocionante sobre superação", publishYear: 2016, stock: 10 },
                { id: 3, title: "A Hipótese do Amor", author: "Ali Hazelwood", price: 49.90, image: "https://picsum.photos/130/170?random=3", category: "Romance", description: "Cientistas e romance", publishYear: 2021, stock: 10 },
                { id: 4, title: "Vermelho, Branco e Sangue Azul", author: "Casey McQuiston", price: 54.90, image: "https://picsum.photos/130/170?random=4", category: "Romance", description: "Um romance entre dois jovens políticos", publishYear: 2019, stock: 10 },
                { id: 5, title: "Os Sete Maridos de Evelyn Hugo", author: "Taylor Jenkins Reid", price: 47.90, image: "https://picsum.photos/130/170?random=5", category: "Drama", description: "Os segredos de uma estrela de Hollywood", publishYear: 2017, stock: 10 },
                { id: 6, title: "Todas as Suas Imperfeições", author: "Colleen Hoover", price: 44.90, image: "https://picsum.photos/130/170?random=6", category: "Romance", description: "Um amor imperfeito", publishYear: 2018, stock: 10 },
                { id: 7, title: "O Lado Feio do Amor", author: "Colleen Hoover", price: 41.90, image: "https://picsum.photos/130/170?random=7", category: "Romance", description: "Um amor complicado", publishYear: 2014, stock: 10 },
                { id: 8, title: "A Biblioteca da Meia-Noite", author: "Matt Haig", price: 52.90, image: "https://picsum.photos/130/170?random=8", category: "Ficção", description: "Entre vida e morte", publishYear: 2020, stock: 10 },
                { id: 9, title: "O Amor Não É Óbvio", author: "Elayne Baeta", price: 38.90, image: "https://picsum.photos/130/170?random=9", category: "Romance", description: "Histórias de amor contemporâneas", publishYear: 2021, stock: 10 },
                { id: 10, title: "Pessoas Normais", author: "Sally Rooney", price: 46.90, image: "https://picsum.photos/130/170?random=10", category: "Drama", description: "Conexões raras", publishYear: 2018, stock: 10 },
                { id: 11, title: "Um Terno pra Dois", author: "Tiago Valente", price: 35.90, image: "https://picsum.photos/130/170?random=11", category: "Romance", description: "Amor LGBTQIA+", publishYear: 2022, stock: 10 },
                { id: 12, title: "A Cinco Passos de Você", author: "Rachael Lippincott", price: 37.90, image: "https://picsum.photos/130/170?random=12", category: "Romance", description: "Amor que desafia limites", publishYear: 2018, stock: 10 },
                { id: 13, title: "Para Todos os Garotos que Já Amei", author: "Jenny Han", price: 43.90, image: "https://picsum.photos/130/170?random=13", category: "Romance", description: "Cartas de amor", publishYear: 2014, stock: 10 },
                { id: 14, title: "O Ódio que Você Semeia", author: "Angie Thomas", price: 48.90, image: "https://picsum.photos/130/170?random=14", category: "Drama", description: "Luta contra o racismo", publishYear: 2017, stock: 10 },
                { id: 15, title: "A Seleção", author: "Kiera Cass", price: 36.90, image: "https://picsum.photos/130/170?random=15", category: "Distopia", description: "Competição por amor", publishYear: 2012, stock: 10 }
               
            ];
            this.saveAll(defaultBooks);
        }
    }
    
    getAll() {
        const data = localStorage.getItem(this.storageKey);
        return data ? JSON.parse(data) : [];
    }
    
    getById(id) {
        const books = this.getAll();
        return books.find(book => book.id === id);
    }
    
    create(livroData) {
        const books = this.getAll();
        const newId = books.length > 0 ? Math.max(...books.map(b => b.id)) + 1 : 1;
        
        const novoLivro = {
            ...livroData,
            id: newId,
            createdAt: new Date().toISOString(),
            stock: 10
        };
        
        books.push(novoLivro);
        this.saveAll(books);
        return novoLivro;
    }
    
    update(id, updatedData) {
        const books = this.getAll();
        const index = books.findIndex(book => book.id === id);
        
        if (index !== -1) {
            books[index] = { ...books[index], ...updatedData };
            this.saveAll(books);
            return books[index];
        }
        return null;
    }
    
    delete(id) {
        const books = this.getAll();
        const filtered = books.filter(book => book.id !== id);
        this.saveAll(filtered);
        return true;
    }
    
    saveAll(books) {
        localStorage.setItem(this.storageKey, JSON.stringify(books));
        window.dispatchEvent(new CustomEvent('livrosAtualizados'));
    }
}