// v0_1.js - Initial messy version

class Cart {
    constructor() {
        this.items = [];
        this.total = 0;
        this.discount = 0;
        this.user = null;
    }
    
    add(i, p, q) {
        let item = {id: i, name: p, price: q, qty: 1};
        this.items.push(item);
        this.total = this.total + (p * q);
        console.log("Added " + p);
        if(this.user && this.user.email) {
            console.log("Email sent to: " + this.user.email);
            // send email logic would be here
        }
    }
    
    remove(i) {
        for(let x=0; x<this.items.length; x++) {
            if(this.items[x].id === i) {
                let price = this.items[x].price;
                let qty = this.items[x].qty;
                this.total = this.total - (price * qty);
                this.items.splice(x,1);
                console.log("Removed item");
                break;
            }
        }
    }
    
    calc() {
        let disc = 0;
        if(this.total > 100) {
            disc = this.total * 0.1;
        } else if(this.total > 50) {
            disc = this.total * 0.05;
        }
        this.discount = disc;
        let final = this.total - disc;
        console.log("Total: " + this.total + " Discount: " + disc + " Final: " + final);
        return final;
    }
    
    notify() {
        if(this.user && this.user.email) {
            console.log("Notifying user about price drops");
            // notification logic
        }
    }
    
    setUser(u, e) {
        this.user = {name: u, email: e};
    }
}

// Usage
let cart = new Cart();
cart.setUser("John", "john@example.com");
cart.add(1, "Laptop", 999.99);
cart.add(2, "Mouse", 29.99);
cart.remove(2);
cart.calc();