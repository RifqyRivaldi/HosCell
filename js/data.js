/**
 * DATA STORE - HoS Cellular
 * Menggunakan localStorage agar data tidak hilang saat refresh
 */

// ===== DATA DEFAULT (KOSONG) =====
const DEFAULT_DATA = {
    company: {
        name: 'HoS Cellular',
        address: 'Jl. Merdeka No. 123, Jakarta',
        phone: '0812-3456-7890',
        email: 'info@hoscellular.com',
        website: 'www.hoscellular.com',
        logo: '',
        logoUrl: ''
    },
    customers: [],
    products: [],
    services: [],
    transactions: []
};

// ===== LOAD DATA DARI LOCALSTORAGE =====
function loadData() {
    try {
        const saved = localStorage.getItem('hosData');
        if (saved) {
            const parsed = JSON.parse(saved);
            // Gabungkan dengan default jika ada field yang hilang
            return { ...DEFAULT_DATA, ...parsed };
        }
    } catch (e) {
        console.warn('Gagal load data dari localStorage:', e);
    }
    // Jika tidak ada data, simpan default ke localStorage
    saveData(DEFAULT_DATA);
    return { ...DEFAULT_DATA };
}

// ===== SAVE DATA KE LOCALSTORAGE =====
function saveData(data) {
    try {
        localStorage.setItem('hosData', JSON.stringify(data));
        console.log('💾 Data saved to localStorage');
    } catch (e) {
        console.warn('Gagal save data ke localStorage:', e);
    }
}

// ===== RELOAD DATA DARI LOCALSTORAGE =====
function reloadData() {
    const saved = loadData();
    // Update AppDataProxy dengan data terbaru
    Object.keys(saved).forEach(key => {
        AppDataProxy[key] = saved[key];
    });
    return AppDataProxy;
}

// ===== BUAT APP DATA PROXY =====
let AppData = loadData();

// ===== WRAPPER UNTUK AUTO-SAVE =====
const AppDataProxy = new Proxy(AppData, {
    get: function(obj, prop) {
        // Jika properti adalah fungsi, jalankan dengan konteks obj
        if (typeof obj[prop] === 'function') {
            return function(...args) {
                return obj[prop].apply(obj, args);
            };
        }
        return obj[prop];
    },
    set: function(obj, prop, value) {
        obj[prop] = value;
        saveData(obj);
        return true;
    },
    deleteProperty: function(obj, prop) {
        delete obj[prop];
        saveData(obj);
        return true;
    }
});

// ===== FUNGSI HELPER =====
AppDataProxy.getNextId = function(prefix, collection) {
    if (!collection || collection.length === 0) {
        return prefix + '001';
    }
    const numbers = collection.map(item => {
        const num = parseInt(item.id.replace(prefix, ''));
        return isNaN(num) ? 0 : num;
    });
    const max = Math.max(...numbers, 0);
    return prefix + String(max + 1).padStart(3, '0');
};

AppDataProxy.getCustomerById = function(id) {
    return this.customers.find(c => c.id === id);
};

AppDataProxy.getProductById = function(id) {
    return this.products.find(p => p.id === id);
};

AppDataProxy.getServiceById = function(id) {
    return this.services.find(s => s.id === id);
};

AppDataProxy.getTransactionById = function(id) {
    return this.transactions.find(t => t.id === id);
};

AppDataProxy.formatRupiah = function(amount) {
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

AppDataProxy.formatDate = function(dateStr) {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
};

AppDataProxy.formatDateTime = function(dateStr) {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    return d.toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

AppDataProxy.getToday = function() {
    return new Date().toISOString().split('T')[0];
};

// ===== EXPOSE KE GLOBAL =====
window.AppData = AppDataProxy;
window.saveData = saveData;
window.reloadData = reloadData;

// ===== ADD DUMMY DATA (OPSIONAL) =====
function addDummyData() {
    if (AppDataProxy.customers.length === 0 && AppDataProxy.products.length === 0) {
        AppDataProxy.customers = [
            { id: 'C001', name: 'Budi Santoso', phone: '0812-3456-7890', address: 'Jl. Merdeka No. 10, Jakarta', total: 5500000, joinDate: '2026-01-15' },
            { id: 'C002', name: 'Ani Wijaya', phone: '0813-9876-5432', address: 'Jl. Sudirman No. 25, Bandung', total: 8200000, joinDate: '2026-02-20' },
            { id: 'C003', name: 'Rudi Hermawan', phone: '0821-5555-6666', address: 'Jl. Gatot Subroto No. 8, Surabaya', total: 3750000, joinDate: '2026-03-10' }
        ];
        
        AppDataProxy.products = [
            { id: 'PRD001', name: 'iPhone 15 Pro Max', category: 'Smartphone', price: 15999000, stock: 5, unit: 'unit' },
            { id: 'PRD002', name: 'iPhone 15 Pro', category: 'Smartphone', price: 12999000, stock: 8, unit: 'unit' },
            { id: 'PRD003', name: 'Samsung Galaxy S24 Ultra', category: 'Smartphone', price: 13999000, stock: 6, unit: 'unit' }
        ];
        
        AppDataProxy.services = [
            { id: 'SVC001', customer: 'Budi Santoso', phone: 'iPhone 15 Pro Max', issue: 'Layar retak dan baterai cepat habis', date: AppDataProxy.getToday(), estimate: 3, cost: 1500000, hpPasswordType: 'Pola', hpPassword: '1235789', status: 'Proses', progress: 70, notes: 'Menunggu part layar' }
        ];
        
        AppDataProxy.transactions = [
            { id: 'INV001', customer: 'Budi Santoso', date: AppDataProxy.formatDateTime(new Date().toISOString()), items: [{ product: 'iPhone 15 Pro', qty: 2, price: 12999000 }], subtotal: 25998000, tax: 0, total: 25998000, payment: 'Tunai', cash: 26000000, change: 2000, status: 'Lunas', cashier: 'Admin' }
        ];
        
        saveData(AppDataProxy);
        console.log('📦 Dummy data added!');
        location.reload();
    }
}

// ===== RESET DATA =====
window.resetData = function() {
    if (confirm('Yakin ingin mereset semua data? Data akan hilang permanen!')) {
        localStorage.removeItem('hosData');
        localStorage.removeItem('printerSettings');
        localStorage.removeItem('currentPage');
        localStorage.removeItem('darkMode');
        location.reload();
    }
};

console.log('📦 Data Store loaded!');
console.log('📊 Total Customers:', AppDataProxy.customers.length);
console.log('📦 Total Products:', AppDataProxy.products.length);
console.log('🔧 Total Services:', AppDataProxy.services.length);
console.log('🧾 Total Transactions:', AppDataProxy.transactions.length);
console.log('💾 Data auto-save to localStorage');