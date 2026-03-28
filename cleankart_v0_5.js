// v0_5.js - Builder pattern for complex product creation

// Product Builder Pattern
class ProductBuilder {
    constructor() {
        this.id = null;
        this.name = "";
        this.price = 0;
        this.description = "";
        this.category = "";
        this.tags = [];
        this.inStock = true;
        this.manufacturer = "";
        this.weight = 0;
        this.dimensions = { width: 0, height: 0, depth: 0 };
    }
    
    setId(id) {
        this.id = id;
        return this;
    }
    
    setName(name) {
        this.name = name;
        return this;
    }
    
    setPrice(price) {
        this.price = price;
        return this;
    }
    
    setDescription(description) {
        this.description = description;
        return this;
    }
    
    setCategory(category) {
        this.category = category;
        return this;
    }
    
    addTag(tag) {
        this.tags.push(tag);
        return this;
    }
    
    setStockStatus(inStock) {
        this.inStock = inStock;
        return this;
    }
    
    setManufacturer(manufacturer) {
        this.manufacturer = manufacturer;
        return this;
    }
    
    setWeight(weight) {
        this.weight = weight;
        return this;
    }
    
    setDimensions(width, height, depth) {
        this.dimensions = { width, height, depth };
        return this;
    }
    
    build() {
        if (!this.id || !this.name || this.price <= 0) {
            throw new Error("Product must have id, name, and valid price");
        }
        return new Product(
            this.id, 
            this.name, 
            this.price, 
            this.description,
            this.category,
            this.tags,
            this.inStock,
            this.manufacturer,
            this.weight,
            this.dimensions
        );
    }
}

// Enhanced Product Class
class Product {
    constructor(id, name, price, description = "", category = "", tags = [], 
                inStock = true, manufacturer = "", weight = 0, dimensions = {}) {
        this.id = id;
        this.name = name;
        this.price = price;
        this.description = description;
        this.category = category;
        this.tags = tags;
        this.inStock = inStock;
        this.manufacturer = manufacturer;
        this.weight = weight;
        this.dimensions = dimensions;
        this.observers = [];
    }
    
    setPrice(newPrice) {
        const oldPrice = this.price;
        if (newPrice < oldPrice && this.inStock) {
            this.price = newPrice;
            this.notifyPriceDrop(oldPrice, newPrice);
        } else {
            this.price = newPrice;
        }
    }
    
    attach(observer) {
        this.observers.push(observer);
    }
    
    notifyPriceDrop(oldPrice, newPrice) {
        this.observers.forEach(observer => {
            observer.update('PRICE_DROP', {
                product: this,
                oldPrice,
                newPrice
            });
        });
    }
    
    getDisplayInfo() {
        return `${this.name} - $${this.price} (${this.category})`;
    }
}

// Final Shopping Cart with all patterns integrated
class ShoppingCart extends Subject {
    constructor(discountStrategy = new NoDiscount()) {
        super();
        this.items = new Map(); // Using Map for better performance
        this.totalAmount = 0;
        this.discountAmount = 0;
        this.currentUser = null;
        this.discountStrategy = discountStrategy;
        this.emailService = new EmailService();
        
        this.attach(new ConsoleLogObserver());
        this.attach(new EmailNotificationObserver(this.emailService));
    }
    
    setDiscountStrategy(strategy) {
        this.discountStrategy = strategy;
        this.updateTotal();
    }
    
    addItem(product, quantity = 1) {
        if (!product.inStock) {
            console.log(`Sorry, ${product.name} is out of stock`);
            return false;
        }
        
        const existingItem = this.items.get(product.id);
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.items.set(product.id, new CartItem(product.id, product.name, product.price, quantity));
        }
        
        this.updateTotal();
        this.notify('ITEM_ADDED', {
            user: this.currentUser,
            item: product,
            quantity
        });
        return true;
    }
    
    removeItem(productId, quantity = null) {
        const item = this.items.get(productId);
        if (!item) return false;
        
        if (quantity === null || quantity >= item.quantity) {
            this.items.delete(productId);
        } else {
            item.quantity -= quantity;
        }
        
        this.updateTotal();
        console.log("Item updated successfully");
        return true;
    }
    
    updateTotal() {
        this.totalAmount = Array.from(this.items.values())
            .reduce((sum, item) => sum + item.getSubtotal(), 0);
        this.discountAmount = this.discountStrategy.calculate(this.totalAmount);
    }
    
    getFinalTotal() {
        const finalTotal = this.totalAmount - this.discountAmount;
        this.displayTotalSummary(finalTotal);
        return finalTotal;
    }
    
    displayTotalSummary(finalTotal) {
        console.log("\n=== Cart Summary ===");
        console.log(`Items: ${this.items.size}`);
        console.log(`Total: $${this.totalAmount.toFixed(2)}`);
        console.log(`Discount: $${this.discountAmount.toFixed(2)}`);
        console.log(`Final Total: $${finalTotal.toFixed(2)}`);
        console.log("===================\n");
    }
    
    setUser(name, email) {
        this.currentUser = { name, email };
    }
    
    hasValidUser() {
        return this.currentUser && this.currentUser.email;
    }
    
    getCartItems() {
        return Array.from(this.items.values());
    }
    
    clearCart() {
        this.items.clear();
        this.updateTotal();
    }
}

class CartItem {
    constructor(id, name, price, quantity) {
        this.id = id;
        this.name = name;
        this.price = price;
        this.quantity = quantity;
    }
    
    getSubtotal() {
        return this.price * this.quantity;
    }
}

// Usage with Builder Pattern
console.log("=== Shopping Cart System with Builder Pattern ===\n");

// Create products using Builder pattern
const gamingLaptop = new ProductBuilder()
    .setId(1)
    .setName("Gaming Laptop")
    .setPrice(1299.99)
    .setDescription("High-performance gaming laptop with RTX 3080")
    .setCategory("Electronics")
    .addTag("gaming")
    .addTag("laptop")
    .addTag("premium")
    .setManufacturer("TechBrand")
    .setWeight(2.5)
    .setDimensions(35, 25, 2)
    .build();

const wirelessMouse = new ProductBuilder()
    .setId(2)
    .setName("Wireless Mouse")
    .setPrice(49.99)
    .setDescription("Ergonomic wireless mouse with RGB lighting")
    .setCategory("Accessories")
    .addTag("wireless")
    .addTag("ergonomic")
    .setManufacturer("AccessoryCo")
    .build();

const mechanicalKeyboard = new ProductBuilder()
    .setId(3)
    .setName("Mechanical Keyboard")
    .setPrice(89.99)
    .setDescription("RGB mechanical keyboard with blue switches")
    .setCategory("Accessories")
    .addTag("mechanical")
    .addTag("gaming")
    .setManufacturer("KeyMaster")
    .build();

const monitor = new ProductBuilder()
    .setId(4)
    .setName("4K Monitor")
    .setPrice(399.99)
    .setDescription("27-inch 4K UHD monitor")
    .setCategory("Electronics")
    .addTag("4k")
    .addTag("monitor")
    .setManufacturer("DisplayTech")
    .setWeight(5.0)
    .setDimensions(62, 37, 5)
    .build();

// Setup cart with tiered discount
const tieredDiscountStrategy = new TieredDiscount([
    { threshold: 1000, percentage: 15 },
    { threshold: 500, percentage: 10 },
    { threshold: 200, percentage: 5 }
]);

const cart2 = new ShoppingCart(tieredDiscountStrategy);
cart2.setUser("Alice", "alice@example.com");

// Attach observers to products for price drop notifications
[gamingLaptop, wirelessMouse, mechanicalKeyboard, monitor].forEach(product => {
    product.attach(new EmailNotificationObserver(new EmailService()));
});

// Add items to cart
cart2.addItem(gamingLaptop, 1);
cart2.addItem(wirelessMouse, 2);
cart2.addItem(mechanicalKeyboard, 1);
cart2.addItem(monitor, 1);

// Simulate price drops
console.log("\n=== Simulating Price Drops ===\n");
gamingLaptop.setPrice(1199.99);
wirelessMouse.setPrice(39.99);

// Get final total
cart2.getFinalTotal();

// Display cart contents
console.log("\n=== Final Cart Contents ===");
cart2.getCartItems().forEach(item => {
    console.log(`${item.name} x${item.quantity}: $${item.getSubtotal().toFixed(2)}`);
});