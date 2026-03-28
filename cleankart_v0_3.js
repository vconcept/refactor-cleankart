// v0_3.js - Strategy pattern for discounts

// Discount Strategy Interface
class DiscountStrategy {
    calculate(amount) {
        throw new Error("Method not implemented");
    }
}

class PercentageDiscount extends DiscountStrategy {
    constructor(threshold, percentage) {
        super();
        this.threshold = threshold;
        this.percentage = percentage;
    }
    
    calculate(amount) {
        if (amount > this.threshold) {
            return amount * (this.percentage / 100);
        }
        return 0;
    }
}

class TieredDiscount extends DiscountStrategy {
    constructor(tiers) {
        super();
        this.tiers = tiers.sort((a, b) => b.threshold - a.threshold);
    }
    
    calculate(amount) {
        const applicableTier = this.tiers.find(tier => amount > tier.threshold);
        return applicableTier ? amount * (applicableTier.percentage / 100) : 0;
    }
}

class NoDiscount extends DiscountStrategy {
    calculate(amount) {
        return 0;
    }
}

class FixedAmountDiscount extends DiscountStrategy {
    constructor(amount) {
        super();
        this.fixedAmount = amount;
    }
    
    calculate(amount) {
        return Math.min(this.fixedAmount, amount);
    }
}

class ShoppingCart {
    constructor(discountStrategy = new NoDiscount()) {
        this.items = [];
        this.totalAmount = 0;
        this.discountAmount = 0;
        this.currentUser = null;
        this.discountStrategy = discountStrategy;
    }
    
    setDiscountStrategy(strategy) {
        this.discountStrategy = strategy;
        this.discountAmount = this.discountStrategy.calculate(this.totalAmount);
    }
    
    addItem(productId, productName, productPrice, quantity = 1) {
        const item = new CartItem(productId, productName, productPrice, quantity);
        this.items.push(item);
        this.updateTotal();
        this.logAddition(productName);
        this.notifyUserAboutItemAdded();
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
    
    notifyUserAboutItemAdded() {
        if (this.hasValidUser()) {
            console.log(`Email sent to: ${this.currentUser.email}`);
        }
    }
    
    setUser(name, email) {
        this.currentUser = { name, email };
    }
    
    hasValidUser() {
        return this.currentUser && this.currentUser.email;
    }
    
    notifyPriceDrops() {
        if (this.hasValidUser()) {
            console.log(`Notifying ${this.currentUser.name} about price drops`);
        }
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

// Usage demonstrating Strategy pattern
const cart = new ShoppingCart();
cart.setUser("John", "john@example.com");

// Use different discount strategies
const percentageDiscount = new PercentageDiscount(100, 10);
cart.setDiscountStrategy(percentageDiscount);
cart.addItem(1, "Laptop", 999.99);
cart.addItem(2, "Mouse", 29.99);
cart.getFinalTotal();

// Switch to tiered discount
const tieredDiscount = new TieredDiscount([
    { threshold: 200, percentage: 15 },
    { threshold: 100, percentage: 10 },
    { threshold: 50, percentage: 5 }
]);
cart.setDiscountStrategy(tieredDiscount);
cart.getFinalTotal();