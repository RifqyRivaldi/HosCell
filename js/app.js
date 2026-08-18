/**
 * MAIN APPLICATION - HoS Cellular
 * Dengan Dark Mode, Auto-Save, dan Halaman Terakhir
 */

const App = {
    currentPage: 'dashboard',

    // ===== TOGGLE DARK MODE =====
    toggleDarkMode: function() {
        const html = document.documentElement;
        const isDark = html.getAttribute('data-theme') === 'dark';
        
        if (isDark) {
            html.removeAttribute('data-theme');
            localStorage.setItem('darkMode', 'false');
            const toggleIcon = document.querySelector('.theme-toggle i');
            if (toggleIcon) toggleIcon.className = 'fas fa-moon';
        } else {
            html.setAttribute('data-theme', 'dark');
            localStorage.setItem('darkMode', 'true');
            const toggleIcon = document.querySelector('.theme-toggle i');
            if (toggleIcon) toggleIcon.className = 'fas fa-sun';
        }
    },

    // ===== LOAD DARK MODE PREFERENCE =====
    loadDarkMode: function() {
        const isDark = localStorage.getItem('darkMode') === 'true';
        if (isDark) {
            document.documentElement.setAttribute('data-theme', 'dark');
            const toggleIcon = document.querySelector('.theme-toggle i');
            if (toggleIcon) toggleIcon.className = 'fas fa-sun';
        }
    },

    // ===== SAVE CURRENT PAGE =====
    saveCurrentPage: function(page) {
        try {
            localStorage.setItem('currentPage', page);
        } catch(e) {}
    },

    // ===== LOAD CURRENT PAGE =====
    loadCurrentPage: function() {
        try {
            const page = localStorage.getItem('currentPage');
            return page || 'dashboard';
        } catch(e) {
            return 'dashboard';
        }
    },

    loadPage: function(page) {
        const container = document.getElementById('pageContainer');
        if (!container) return;

        // Save current page
        this.saveCurrentPage(page);

        let content = '';
        switch (page) {
            case 'dashboard':
                content = DashboardPage.render();
                break;
            case 'customer':
                content = CustomerPage.render();
                break;
            case 'service':
                content = ServicePage.render();
                break;
            case 'products':
                content = ProductsPage.render();
                break;
            case 'transactions':
                content = TransactionsPage.render();
                break;
            case 'reports':
                content = ReportsPage.render();
                break;
            case 'settings':
                if (typeof SettingsPage !== 'undefined') {
                    content = SettingsPage.render();
                } else {
                    content = '<p>Halaman Pengaturan belum tersedia</p>';
                }
                break;
            default:
                content = '<p>Halaman tidak ditemukan</p>';
        }

        container.innerHTML = content;
        this.currentPage = page;

        // Update active menu
        document.querySelectorAll('.sidebar-menu a').forEach(link => {
            link.classList.toggle('active', link.dataset.page === page);
        });

        const titles = {
            dashboard: 'Dashboard',
            customer: 'Data Customer',
            service: 'Service HP',
            products: 'Manajemen Produk',
            transactions: 'Transaksi',
            reports: 'Laporan',
            settings: 'Pengaturan'
        };
        document.getElementById('pageTitle').textContent = titles[page] || 'Dashboard';

        if (window.innerWidth <= 768) {
            document.getElementById('sidebar')?.classList.remove('open');
        }

        // Inisialisasi SettingsPage
        if (page === 'settings' && typeof SettingsPage !== 'undefined' && SettingsPage.init) {
            setTimeout(function() {
                SettingsPage.init();
            }, 100);
        }

        // Update Bluetooth status di UI
        if (typeof BluetoothPrinter !== 'undefined') {
            BluetoothPrinter.updateUIStatus(BluetoothPrinter.isConnected);
        }
    },

    init: function() {
        // Load dark mode preference
        this.loadDarkMode();

        // Initialize Modal
        Modal.init();

        // Sidebar toggle
        document.getElementById('menuToggle')?.addEventListener('click', function() {
            document.getElementById('sidebar')?.classList.toggle('open');
        });

        // Sidebar navigation
        document.querySelectorAll('.sidebar-menu a').forEach(function(link) {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                var page = this.dataset.page;
                if (page) App.loadPage(page);
            });
        });

        // Search
        document.getElementById('searchInput')?.addEventListener('input', function(e) {
            var query = e.target.value.toLowerCase();
            document.querySelectorAll('.table-container tbody tr').forEach(function(row) {
                row.style.display = row.textContent.toLowerCase().includes(query) ? '' : 'none';
            });
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') Modal.closeAll();
            if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
                e.preventDefault();
                if (typeof TransactionsPage !== 'undefined' && TransactionsPage.showModal) {
                    TransactionsPage.showModal();
                }
            }
            // Dark mode toggle with Ctrl+Shift+D
            if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'D') {
                e.preventDefault();
                App.toggleDarkMode();
            }
        });

        // Close modal on outside click
        document.addEventListener('click', function(e) {
            if (e.target.classList.contains('modal')) {
                Modal.close(e.target.id);
            }
        });

        // Load last page or default
        const lastPage = this.loadCurrentPage();
        this.loadPage(lastPage);

        // Cek status Bluetooth
        if (typeof BluetoothPrinter !== 'undefined') {
            setTimeout(function() {
                BluetoothPrinter.updateUIStatus(BluetoothPrinter.isConnected);
            }, 500);
        }

        // Auto-save setiap 30 detik (untuk jaga-jaga)
        setInterval(function() {
            if (typeof AppData !== 'undefined' && typeof saveData === 'function') {
                saveData(AppData);
                console.log('💾 Auto-save data...');
            }
        }, 30000);

        console.log('🚀 HoS Cellular System loaded!');
        console.log('📄 Last page:', lastPage);
        console.log('⌨️ Shortcuts: Ctrl+N = New Transaction, ESC = Close modal, Ctrl+Shift+D = Dark Mode');
        console.log('💾 Data Auto-save setiap 30 detik');
        console.log('🔵 Bluetooth Printer:', typeof BluetoothPrinter !== 'undefined' ? 'Loaded' : 'Not loaded');
    }
};

// Start application
document.addEventListener('DOMContentLoaded', function() {
    App.init();
});