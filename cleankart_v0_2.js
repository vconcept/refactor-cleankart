// v0_2.js - Basic refactoring: extraction, naming, separation

class ShoppingCart {
    constructor() {
        this.items = [];
        this.totalAmount = 0;
        this.discountAmount = 0;
        this.currentUser = null;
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
    }
    
    calculateDiscount() {
        if (this.totalAmount > 100) {
            this.discountAmount = this.totalAmount * 0.1;
        } else if (this.totalAmount > 50) {
            this.discountAmount = this.totalAmount * 0.05;
        } else {
            this.discountAmount = 0;
        }
        return this.discountAmount;
    }
    
    getFinalTotal() {
        const discount = this.calculateDiscount();
        const finalTotal = this.totalAmount - discount;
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

// Usage
const cart = new ShoppingCart();
cart.setUser("John", "john@example.com");
cart.addItem(1, "Laptop", 999.99);
cart.addItem(2, "Mouse", 29.99);
cart.removeItem(2);
cart.getFinalTotal();