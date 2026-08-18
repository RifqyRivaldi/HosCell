/**
 * DASHBOARD PAGE - HoS Cellular
 * Dengan logo dan info perusahaan
 */

const DashboardPage = {
    render: function() {
        const settings = Printer.settings;
        const today = AppData.getToday();
        const todayTransactions = AppData.transactions.filter(t => t.date && t.date.startsWith(today));
        const todayTotal = todayTransactions.reduce((sum, t) => sum + (t.total || 0), 0);
        const activeServices = AppData.services.filter(s => s.status === 'Proses').length;
        const completedServices = AppData.services.filter(s => s.status === 'Selesai').length;

        // Logo HTML
        let logoHtml = '';
        if (settings.logoUrl) {
            logoHtml = `
                <div style="display:flex;align-items:center;gap:15px;margin-bottom:20px;padding:16px 20px;background:var(--white);border-radius:var(--radius);border:1px solid #e2e8f0;">
                    <img src="${settings.logoUrl}" style="width:60px;height:60px;border-radius:10px;object-fit:contain;" alt="Logo">
                    <div>
                        <h2 style="font-size:22px;font-weight:700;margin:0;">${settings.storeName}</h2>
                        <p style="margin:2px 0 0 0;color:var(--gray);font-size:14px;">
                            <i class="fas fa-phone"></i> ${settings.storePhone} &nbsp;|&nbsp; 
                            <i class="fas fa-map-marker-alt"></i> ${settings.storeAddress}
                        </p>
                    </div>
                </div>
            `;
        } else {
            logoHtml = `
                <div style="margin-bottom:20px;padding:16px 20px;background:var(--white);border-radius:var(--radius);border:1px solid #e2e8f0;">
                    <h2 style="font-size:22px;font-weight:700;margin:0;">${settings.storeName}</h2>
                    <p style="margin:2px 0 0 0;color:var(--gray);font-size:14px;">
                        <i class="fas fa-phone"></i> ${settings.storePhone} &nbsp;|&nbsp; 
                        <i class="fas fa-map-marker-alt"></i> ${settings.storeAddress}
                    </p>
                </div>
            `;
        }

        let recentTrans = AppData.transactions.slice(-5).reverse().map(t => `
            <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f1f5f9;">
                <div>
                    <strong>${t.id || 'N/A'}</strong>
                    <small style="color:var(--gray);display:block;">${t.customer || 'Unknown'}</small>
                </div>
                <div style="text-align:right;">
                    <span style="font-weight:600;">Rp ${AppData.formatRupiah(t.total || 0)}</span>
                    <small style="color:var(--gray);display:block;">${t.date || ''}</small>
                </div>
            </div>
        `).join('');

        let recentServices = AppData.services.slice(-4).reverse().map(s => `
            <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f1f5f9;">
                <div>
                    <strong>${s.phone || 'N/A'}</strong>
                    <small style="color:var(--gray);display:block;">${s.customer || 'Unknown'}</small>
                </div>
                <div style="text-align:right;">
                    <span class="status-badge ${s.status === 'Selesai' ? 'success' : s.status === 'Proses' ? 'info' : 'warning'}">${s.status || 'Unknown'}</span>
                    <small style="color:var(--gray);display:block;">${AppData.formatDate(s.date)}</small>
                </div>
            </div>
        `).join('');

        return `
            <div class="page">
                ${logoHtml}
                
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-icon" style="background:#4361ee;"><i class="fas fa-shopping-bag"></i></div>
                        <div class="stat-info">
                            <h3>Rp ${AppData.formatRupiah(todayTotal)}</h3>
                            <p>Total Penjualan Hari Ini</p>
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
                            <h3>${activeServices}</h3>
                            <p>Service Aktif (${completedServices} selesai)</p>
                        </div>
                    </div>
                </div>

                <div class="chart-container">
                    <div class="chart-header">
                        <h2>Grafik Penjualan & Service</h2>
                        <select>
                            <option>Minggu Ini</option>
                            <option selected>Bulan Ini</option>
                            <option>Tahun Ini</option>
                        </select>
                    </div>
                    <div class="chart-placeholder">
                        <i class="fas fa-chart-line"></i>
                        <p>Grafik akan ditampilkan di sini</p>
                        <small style="color:#aaa;">Data penjualan dan service bulan ini</small>
                    </div>
                </div>

                <div style="margin-top:24px;display:grid;grid-template-columns:1fr 1fr;gap:20px;">
                    <div class="chart-container">
                        <h3 style="margin-bottom:16px;">Transaksi Terbaru</h3>
                        ${recentTrans || '<p style="color:var(--gray);text-align:center;padding:20px;">Belum ada transaksi</p>'}
                    </div>
                    <div class="chart-container">
                        <h3 style="margin-bottom:16px;">Service Terbaru</h3>
                        ${recentServices || '<p style="color:var(--gray);text-align:center;padding:20px;">Belum ada service</p>'}
                    </div>
                </div>
            </div>
        `;
    }
};