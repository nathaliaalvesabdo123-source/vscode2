// CAMADA DE MODELO/DADOS
class Livro {
    constructor(id, title, author, price, image, category, description, publishYear) {
        this.id = id;
        this.title = title;
        this.author = author;
        this.price = parseFloat(price);
        this.image = image || 'placeholder.jpg';
        this.category = category || 'Geral';
        this.description = description || '';
        this.publishYear = publishYear || new Date().getFullYear();
        this.createdAt = new Date().toISOString();
        this.stock = 10;
        this.rating = 0;
    }
    
    applyDiscount(percent) {
        const discountPrice = this.price * (1 - percent / 100);
        return discountPrice.toFixed(2);
    }
    
    getFormattedPrice() {
        return `R$ ${this.price.toFixed(2)}`;
    }
    
    isInStock() {
        return this.stock > 0;
    }
}