// v0_4.js - Observer pattern for notifications

// Observer Pattern Implementation
class Observer {
    update(eventType, data) {
        throw new Error("Method not implemented");
    }
}

class Subject {
    constructor() {
        this.observers = [];
    }
    
    attach(observer) {
        this.observers.push(observer);
    }
    
    detach(observer) {
        const index = this.observers.indexOf(observer);
        if (index > -1) {
            this.observers.splice(index, 1);
        }
    }
    
    notify(eventType, data) {
        this.observers.forEach(observer => observer.update(eventType, data));
    }
}

// Concrete Observers
class EmailNotificationObserver extends Observer {
    constructor(emailService) {
        super();
        this.emailService = emailService;
    }
    
    update(eventType, data) {
        if (eventType === 'ITEM_ADDED') {
            this.emailService.sendItemAddedNotification(data.user, data.item);
        } else if (eventType === 'PRICE_DROP') {
            this.emailService.sendPriceDropNotification(data.user, data.product);
        }
    }
}

class ConsoleLogObserver extends Observer {
    update(eventType, data) {
        console.log(`[${eventType}]`, data);
    }
}

// Email Service
class EmailService {
    sendItemAddedNotification(user, item) {
        if (user && user.email) {
            console.log(`📧 Email sent to ${user.email}: "${item.name}" added to cart`);
        }
    }
    
    sendPriceDropNotification(user, product) {
        if (user && user.email) {
            console.log(`📧 Price drop alert sent to ${user.email}: ${product.name} is now $${product.price}`);
        }
    }
}

// Product Class with price tracking
class Product {
    constructor(id, name, price, description = "") {
        this.id = id;
        this.name = name;
        this.price = price;
        this.description = description;
        this.observers = [];
    }
    
    setPrice(newPrice) {
        const oldPrice = this.price;
        if (newPrice < oldPrice) {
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
}

// Updated Shopping Cart with Observer
class ShoppingCart extends Subject {
    constructor(discountStrategy = new NoDiscount()) {
        super();
        this.items = [];
        this.totalAmount = 0;
        this.discountAmount = 0;
        this.currentUser = null;
        this.discountStrategy = discountStrategy;
        this.emailService = new EmailService();
        
        // Attach default observers
        this.attach(new ConsoleLogObserver());
        this.attach(new EmailNotificationObserver(this.emailService));
    }
    
    setDiscountStrategy(strategy) {
        this.discountStrategy = strategy;
        this.discountAmount = this.discountStrategy.calculate(this.totalAmount);
    }
    
    addItem(product, quantity = 1) {
        const item = new CartItem(product.id, product.name, product.price, quantity);
        this.items.push(item);
        this.updateTotal();
        this.logAddition(product.name);
        
        // Notify observers about item addition
        this.notify('ITEM_ADDED', {
            user: this.currentUser,
            item: product
        });
    }
    
    removeItem(productId) {
        const itemIndex = this.findItemIndex(productId);
        if (itemIndex !== -1) {
            this.items.splice(itemIndex, 1);
            this.updateTotal();
            console.log("Item removed successfully");
        }
    }
    
    findItemIndex(productId) {
        return this.items.findIndex(item => item.id === productId);
    }
    
    updateTotal() {
        this.totalAmount = this.items.reduce((sum, item) => sum + item.getSubtotal(), 0);
        this.discountAmount = this.discountStrategy.calculate(this.totalAmount);
    }
    
    getFinalTotal() {
        const finalTotal = this.totalAmount - this.discountAmount;
        this.displayTotalSummary(finalTotal);
        return finalTotal;
    }
    
    displayTotalSummary(finalTotal) {
        console.log(`Total: $${this.totalAmount.toFixed(2)}`);
        console.log(`Discount: $${this.discountAmount.toFixed(2)}`);
        console.log(`Final Total: $${finalTotal.toFixed(2)}`);
    }
    
    logAddition(productName) {
        console.log(`Added: ${productName}`);
    }
    
    setUser(name, email) {
        this.currentUser = { name, email };
    }
    
    hasValidUser() {
        return this.currentUser && this.currentUser.email;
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

// Usage demonstrating Observer pattern
const cart = new ShoppingCart(new PercentageDiscount(100, 10));
cart.setUser("John", "john@example.com");

const laptop = new Product(1, "Laptop", 999.99, "High-performance laptop");
const mouse = new Product(2, "Mouse", 29.99, "Wireless mouse");

// Attach cart as observer to products for price drops
laptop.attach(new EmailNotificationObserver(new EmailService()));
mouse.attach(new EmailNotificationObserver(new EmailService()));

cart.addItem(laptop);
cart.addItem(mouse);

// Simulate price drop - this will trigger notifications
laptop.setPrice(899.99);
mouse.setPrice(19.99);

cart.getFinalTotal();