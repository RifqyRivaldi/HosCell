/**
 * REPORTS PAGE - HoS Cellular
 */

const ReportsPage = {
    render: function() {
        const totalSales = AppData.transactions.reduce((sum, t) => sum + (t.total || 0), 0);
        const today = AppData.getToday();
        const todayTransactions = AppData.transactions.filter(t => t.date && t.date.startsWith(today));
        const todaySales = todayTransactions.reduce((sum, t) => sum + (t.total || 0), 0);

        return `
            <div class="page">
                <div class="page-header">
                    <h2>Laporan</h2>
                    <button class="btn-secondary" onclick="location.reload()">
                        <i class="fas fa-sync"></i> Refresh
                    </button>
                </div>

                <div class="stats-grid" style="margin-bottom:24px;">
                    <div class="stat-card">
                        <div class="stat-icon" style="background:#4361ee;"><i class="fas fa-chart-line"></i></div>
                        <div class="stat-info">
                            <h3>Rp ${AppData.formatRupiah(totalSales)}</h3>
                            <p>Total Pendapatan</p>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon" style="background:#3a86ff;"><i class="fas fa-receipt"></i></div>
                        <div class="stat-info">
                            <h3>${AppData.transactions.length}</h3>
                            <p>Total Transaksi</p>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon" style="background:#8338ec;"><i class="fas fa-users"></i></div>
                        <div class="stat-info">
                            <h3>${AppData.customers.length}</h3>
                            <p>Total Customer</p>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon" style="background:#f72585;"><i class="fas fa-tools"></i></div>
                        <div class="stat-info">
                            <h3>${AppData.services.length}</h3>
                            <p>Total Service</p>
                        </div>
                    </div>
                </div>

                <div class="chart-container" style="margin-bottom:24px;">
                    <div class="chart-header">
                        <h2>Penjualan Hari Ini</h2>
                        <span style="font-size:18px;font-weight:700;color:var(--primary);">
                            Rp ${AppData.formatRupiah(todaySales)}
                        </span>
                    </div>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;">
                        ${todayTransactions.length > 0 ? 
                            todayTransactions.map(t => `
                                <span class="status-badge success" style="padding:6px 12px;">
                                    ${t.id || 'N/A'}: Rp ${AppData.formatRupiah(t.total || 0)}
                                </span>
                            `).join('') :
                            '<span style="color:var(--gray);">Belum ada transaksi hari ini</span>'
                        }
                    </div>
                </div>

                <div class="report-grid">
                    <div class="report-card">
                        <i class="fas fa-file-invoice" style="font-size:40px;color:var(--primary);"></i>
                        <h3>Laporan Penjualan</h3>
                        <p>Rekap penjualan harian, mingguan, bulanan</p>
                        <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">
                            <button class="btn-primary btn-sm" onclick="ReportsPage.printSales('daily')"><i class="fas fa-print"></i> Harian</button>
                            <button class="btn-primary btn-sm" onclick="ReportsPage.printSales('weekly')"><i class="fas fa-print"></i> Mingguan</button>
                            <button class="btn-primary btn-sm" onclick="ReportsPage.printSales('monthly')"><i class="fas fa-print"></i> Bulanan</button>
                        </div>
                    </div>

                    <div class="report-card">
                        <i class="fas fa-tools" style="font-size:40px;color:#3a86ff;"></i>
                        <h3>Laporan Service</h3>
                        <p>Rekap service HP yang masuk</p>
                        <button class="btn-primary" onclick="ReportsPage.printService()"><i class="fas fa-print"></i> Cetak Laporan</button>
                    </div>

                    <div class="report-card">
                        <i class="fas fa-users" style="font-size:40px;color:#8338ec;"></i>
                        <h3>Laporan Customer</h3>
                        <p>Data customer dan riwayat transaksi</p>
                        <button class="btn-primary" onclick="ReportsPage.printCustomer()"><i class="fas fa-print"></i> Cetak Laporan</button>
                    </div>

                    <div class="report-card">
                        <i class="fas fa-box" style="font-size:40px;color:#f72585;"></i>
                        <h3>Laporan Stok Produk</h3>
                        <p>Rekap stok produk dan produk menipis</p>
                        <button class="btn-primary" onclick="ReportsPage.printStock()"><i class="fas fa-print"></i> Cetak Laporan</button>
                    </div>
                </div>
            </div>
        `;
    },

    printSales: function(period) {
        let filtered = [];
        let periodLabel = '';
        const now = new Date();
        const today = AppData.getToday();

        switch (period) {
            case 'daily':
                filtered = AppData.transactions.filter(t => t.date && t.date.startsWith(today));
                periodLabel = AppData.formatDate(today);
                break;
            case 'weekly':
                const weekStart = new Date(now);
                weekStart.setDate(now.getDate() - now.getDay());
                const weekEnd = new Date(weekStart);
                weekEnd.setDate(weekStart.getDate() + 6);
                filtered = AppData.transactions.filter(t => {
                    const d = new Date(t.date);
                    return d >= weekStart && d <= weekEnd;
                });
                periodLabel = `${AppData.formatDate(weekStart.toISOString())} - ${AppData.formatDate(weekEnd.toISOString())}`;
                break;
            case 'monthly':
                const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
                const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
                filtered = AppData.transactions.filter(t => {
                    const d = new Date(t.date);
                    return d >= monthStart && d <= monthEnd;
                });
                periodLabel = now.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
                break;
            default:
                filtered = AppData.transactions;
                periodLabel = 'Semua';
        }

        const total = filtered.reduce((sum, t) => sum + (t.total || 0), 0);

        let rows = filtered.length > 0 ?
            filtered.map(t => ({
                label: `${t.id || 'N/A'} - ${t.customer || 'Unknown'}`,
                value: `Rp ${AppData.formatRupiah(t.total || 0)}`
            })) :
            [{ label: 'Belum ada transaksi', value: '-' }];

        let content = `
            <h3>HoS Cellular</h3>
            <p style="text-align:center;font-size:12px;color:#666;">Jl. Merdeka No. 123, Jakarta</p>
            <hr class="receipt-divider">
            <h4 style="text-align:center;">LAPORAN PENJUALAN</h4>
            <p style="text-align:center;font-size:12px;color:#666;">Periode: ${periodLabel}</p>
            <hr class="receipt-divider">
            ${rows.map(r => `<div class="receipt-row"><span>${r.label}</span><span>${r.value}</span></div>`).join('')}
            <hr class="receipt-divider">
            <div class="receipt-row fw-bold"><span>Total Transaksi</span><span>${filtered.length} transaksi</span></div>
            <div class="receipt-row fw-bold"><span>Total Pendapatan</span><span>Rp ${AppData.formatRupiah(total)}</span></div>
            <hr class="receipt-divider">
            <p style="text-align:center;font-size:12px;color:#666;margin-top:12px;">Dicetak: ${new Date().toLocaleString('id-ID')}</p>
        `;

        Printer.print(content, { title: `Laporan Penjualan ${periodLabel}` });
    },

    printService: function() {
        const statusCounts = {
            'Menunggu': AppData.services.filter(s => s.status === 'Menunggu').length,
            'Proses': AppData.services.filter(s => s.status === 'Proses').length,
            'Selesai': AppData.services.filter(s => s.status === 'Selesai').length,
            'Batal': AppData.services.filter(s => s.status === 'Batal').length
        };

        let rows = AppData.services.length > 0 ?
            AppData.services.map(s => ({
                label: `${s.id || 'N/A'} - ${s.phone || 'N/A'}`,
                value: `${s.status || 'Unknown'} (Rp ${AppData.formatRupiah(s.cost || 0)})`
            })) :
            [{ label: 'Belum ada service', value: '-' }];

        let content = `
            <h3>HoS Cellular</h3>
            <p style="text-align:center;font-size:12px;color:#666;">Jl. Merdeka No. 123, Jakarta</p>
            <hr class="receipt-divider">
            <h4 style="text-align:center;">LAPORAN SERVICE</h4>
            <p style="text-align:center;font-size:12px;color:#666;">Periode: ${AppData.formatDate(AppData.getToday())}</p>
            <hr class="receipt-divider">
            ${rows.map(r => `<div class="receipt-row"><span>${r.label}</span><span>${r.value}</span></div>`).join('')}
            <hr class="receipt-divider">
            <div class="receipt-row fw-bold"><span>Total Service</span><span>${AppData.services.length} service</span></div>
            <div class="receipt-row fw-bold"><span>Menunggu</span><span>${statusCounts['Menunggu']} service</span></div>
            <div class="receipt-row fw-bold"><span>Proses</span><span>${statusCounts['Proses']} service</span></div>
            <div class="receipt-row fw-bold"><span>Selesai</span><span>${statusCounts['Selesai']} service</span></div>
            <hr class="receipt-divider">
            <p style="text-align:center;font-size:12px;color:#666;margin-top:12px;">Dicetak: ${new Date().toLocaleString('id-ID')}</p>
        `;

        Printer.print(content, { title: 'Laporan Service' });
    },

    printCustomer: function() {
        let rows = AppData.customers.length > 0 ?
            AppData.customers.map(c => ({
                label: `${c.name || 'N/A'} (${c.phone || 'N/A'})`,
                value: `Rp ${AppData.formatRupiah(c.total || 0)}`
            })) :
            [{ label: 'Belum ada customer', value: '-' }];

        const totalSpent = AppData.customers.reduce((sum, c) => sum + (c.total || 0), 0);

        let content = `
            <h3>HoS Cellular</h3>
            <p style="text-align:center;font-size:12px;color:#666;">Jl. Merdeka No. 123, Jakarta</p>
            <hr class="receipt-divider">
            <h4 style="text-align:center;">LAPORAN CUSTOMER</h4>
            <p style="text-align:center;font-size:12px;color:#666;">Periode: ${AppData.formatDate(AppData.getToday())}</p>
            <hr class="receipt-divider">
            ${rows.map(r => `<div class="receipt-row"><span>${r.label}</span><span>${r.value}</span></div>`).join('')}
            <hr class="receipt-divider">
            <div class="receipt-row fw-bold"><span>Total Customer</span><span>${AppData.customers.length} customer</span></div>
            <div class="receipt-row fw-bold"><span>Total Belanja</span><span>Rp ${AppData.formatRupiah(totalSpent)}</span></div>
            <div class="receipt-row fw-bold"><span>Rata-rata</span><span>Rp ${AppData.formatRupiah(AppData.customers.length > 0 ? Math.round(totalSpent / AppData.customers.length) : 0)}</span></div>
            <hr class="receipt-divider">
            <p style="text-align:center;font-size:12px;color:#666;margin-top:12px;">Dicetak: ${new Date().toLocaleString('id-ID')}</p>
        `;

        Printer.print(content, { title: 'Laporan Customer' });
    },

    printStock: function() {
        const lowStock = AppData.products.filter(p => (p.stock || 0) <= 5);
        const outOfStock = AppData.products.filter(p => (p.stock || 0) === 0);

        let rows = AppData.products.length > 0 ?
            AppData.products.map(p => ({
                label: `${p.name || 'N/A'} (${p.category || 'N/A'})`,
                value: `${p.stock || 0} ${p.unit || 'unit'} ${(p.stock || 0) <= 5 ? '⚠️' : ''}`
            })) :
            [{ label: 'Belum ada produk', value: '-' }];

        let content = `
            <h3>HoS Cellular</h3>
            <p style="text-align:center;font-size:12px;color:#666;">Jl. Merdeka No. 123, Jakarta</p>
            <hr class="receipt-divider">
            <h4 style="text-align:center;">LAPORAN STOK PRODUK</h4>
            <p style="text-align:center;font-size:12px;color:#666;">Periode: ${AppData.formatDate(AppData.getToday())}</p>
            <hr class="receipt-divider">
            ${rows.map(r => `<div class="receipt-row"><span>${r.label}</span><span>${r.value}</span></div>`).join('')}
            <hr class="receipt-divider">
            <div class="receipt-row fw-bold"><span>Total Produk</span><span>${AppData.products.length} produk</span></div>
            <div class="receipt-row fw-bold"><span>Stok Menipis (≤5)</span><span>${lowStock.length} produk</span></div>
            <div class="receipt-row fw-bold"><span>Habis (0)</span><span>${outOfStock.length} produk</span></div>
            <hr class="receipt-divider">
            <p style="text-align:center;font-size:12px;color:#666;margin-top:12px;">Dicetak: ${new Date().toLocaleString('id-ID')}</p>
        `;

        Printer.print(content, { title: 'Laporan Stok' });
    }
};