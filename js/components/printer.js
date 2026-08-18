/**
 * PRINTER COMPONENT - HoS Cellular
 * OPTIMAL UNTUK THERMAL 58mm
 */

const Printer = {
    settings: {
        storeName: 'HoS Cellular',
        storeAddress: 'Jl. Merdeka No. 123, Jakarta',
        storePhone: '0812-3456-7890',
        storeEmail: 'info@hoscellular.com',
        footerText: 'Terima kasih atas kunjungan Anda!',
        showTax: false,
        taxRate: 0,
        paperSize: '58mm',
        fontSize: 'small',
        showLogo: true,
        logoUrl: ''
    },

    // ===== GET LOGO HTML UNTUK 58mm =====
    getLogoHTML: function() {
        const settings = this.settings;
        if (!settings.showLogo) return '';
        
        const logoUrl = settings.logoUrl || '';
        
        if (logoUrl) {
            return `
                <div class="print-logo">
                    <img src="${logoUrl}" alt="${settings.storeName}" onerror="this.style.display='none'" style="max-width:45px;height:auto;">
                    <div class="print-store-name" style="font-size:13px;font-weight:700;margin:2px 0 1px 0;">${settings.storeName}</div>
                    <div class="print-store-phone" style="font-size:9px;color:#666;"><i class="fas fa-phone"></i> ${settings.storePhone}</div>
                    <div class="print-store-address" style="font-size:8px;color:#999;">${settings.storeAddress}</div>
                </div>
                <hr class="receipt-divider">
            `;
        } else {
            return `
                <div style="text-align:center;margin-bottom:6px;">
                    <div style="font-size:15px;font-weight:700;letter-spacing:1px;">${settings.storeName}</div>
                    <div style="font-size:9px;color:#666;"><i class="fas fa-phone"></i> ${settings.storePhone}</div>
                    <div style="font-size:8px;color:#999;">${settings.storeAddress}</div>
                </div>
                <hr class="receipt-divider">
            `;
        }
    },

    // ===== GET PRINT STYLES UNTUK 58mm =====
    getPrintStyles: function() {
        return `
            /* ===== RESET UNTUK 58mm ===== */
            * { margin: 0; padding: 0; box-sizing: border-box; }
            
            body { 
                font-family: 'Courier New', monospace; 
                padding: 4px 6px; 
                max-width: 230px; 
                margin: 0 auto; 
                font-size: 9px;
                line-height: 1.3;
                background: white;
                color: #1e293b;
            }
            
            /* ===== HEADER ===== */
            .print-logo { text-align: center; margin-bottom: 4px; }
            .print-logo img { max-width: 40px; height: auto; }
            .print-store-name { font-size: 13px; font-weight: 700; margin: 2px 0 1px 0; }
            .print-store-phone { font-size: 9px; color: #666; }
            .print-store-address { font-size: 8px; color: #999; }
            
            h3 { font-size: 13px; margin: 0 0 3px 0; text-align: center; }
            h4 { text-align: center; margin: 4px 0; font-size: 11px; }
            
            /* ===== DIVIDER ===== */
            .receipt-divider { 
                border: none; 
                border-top: 1px dashed #999; 
                margin: 4px 0; 
            }
            
            /* ===== ROW ===== */
            .receipt-row { 
                display: flex; 
                justify-content: space-between; 
                padding: 1px 0; 
                font-size: 9px; 
            }
            .receipt-total { font-weight: bold; font-size: 12px; }
            .receipt-total .receipt-row { padding: 2px 0; }
            
            /* ===== SERVICE DETAIL ===== */
            .service-detail-item { 
                display: flex; 
                justify-content: space-between; 
                padding: 2px 0; 
                font-size: 9px; 
                border-bottom: 1px solid #eee; 
            }
            .label { color: #666; font-size: 8px; }
            
            /* ===== TOTAL ===== */
            .total-row { display: flex; justify-content: space-between; padding: 2px 0; font-size: 10px; }
            .grand-total { font-weight: bold; font-size: 13px; border-top: 2px solid #333; padding-top: 4px; margin-top: 4px; }
            
            /* ===== TABLE ===== */
            table { width: 100%; font-size: 8px; border-collapse: collapse; }
            th { text-align: left; padding: 2px 0; border-bottom: 1px solid #ddd; font-size: 8px; }
            td { padding: 2px 0; border-bottom: 1px solid #eee; font-size: 8px; }
            
            /* ===== BADGE ===== */
            .status-badge { 
                display: inline-block; 
                padding: 1px 5px; 
                border-radius: 50px; 
                font-size: 7px; 
                font-weight: 600; 
            }
            .status-success { background: #d1fae5; color: #065f46; }
            .status-warning { background: #fef3c7; color: #92400e; }
            .status-info { background: #dbeafe; color: #1e40af; }
            .status-danger { background: #fee2e2; color: #991b1b; }
            
            /* ===== CUSTOM TEXT ===== */
            .custom-text { 
                background: #f8fafc; 
                padding: 3px 5px; 
                border-radius: 3px; 
                margin: 3px 0;
                border-left: 2px solid #4361ee;
                font-style: italic;
                font-size: 8px;
            }
            
            /* ===== POLA 3x3 UNTUK 58mm ===== */
            .pattern-container {
                text-align: center;
                margin: 3px 0;
                padding: 3px;
                background: #f8fafc;
                border-radius: 3px;
                border: 1px solid #e2e8f0;
                font-family: 'Courier New', monospace;
            }
            .pattern-container .pattern-title {
                font-weight: bold;
                font-size: 9px;
                margin-bottom: 2px;
            }
            .pattern-container .pattern-grid {
                display: inline-block;
                text-align: center;
                font-size: 11px;
                line-height: 1.3;
                letter-spacing: 1px;
            }
            .pattern-container .pattern-grid .dot-selected {
                color: #4361ee;
                font-weight: bold;
            }
            .pattern-container .pattern-grid .dot-empty {
                color: #ccc;
            }
            .pattern-container .pattern-info {
                font-size: 8px;
                color: #666;
                margin-top: 2px;
            }
            
            /* ===== FOOTER ===== */
            .footer-text {
                font-size: 7px;
                color: #666;
                margin-top: 4px;
                text-align: center;
            }
            
            /* ===== PRINT ===== */
            @media print { 
                .no-print { display: none !important; } 
                body { padding: 3px 4px; }
                .custom-text { background: none; border-left: 2px solid #999; }
                .pattern-container { background: none; border: 1px solid #999; }
            }
        `;
    },

    // ===== PRINT FUNCTION UNTUK 58mm =====
    print: function(content, options = {}) {
        const { title = 'HoS Cellular - Print', width = 250, height = 400 } = options;

        const styles = this.getPrintStyles();

        const printWindow = window.open('', '_blank', `width=${width},height=${height}`);
        if (!printWindow) {
            const printDiv = document.createElement('div');
            printDiv.style.cssText = 'font-family: monospace; padding: 4px 6px; max-width: 230px; margin: 0 auto; background: white; font-size: 9px;';
            printDiv.innerHTML = content;
            document.body.appendChild(printDiv);
            setTimeout(() => {
                window.print();
                setTimeout(() => document.body.removeChild(printDiv), 500);
            }, 300);
            return;
        }

        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
                <head>
                    <title>${title}</title>
                    <style>${styles}</style>
                </head>
                <body>
                    ${content}
                    <script>
                        window.onload = function() {
                            window.print();
                            window.close();
                        };
                    <\/script>
                </body>
            </html>
        `);
        printWindow.document.close();
    },

    // ===== CREATE RECEIPT UNTUK 58mm =====
    createReceipt: function(data, customText = '') {
        const settings = this.settings;
        const { invoiceId, customer, date, items, subtotal, total, payment, cash, change, status, cashier = 'Admin' } = data;

        let itemsHtml = items.map(item => `
            <div class="receipt-row">
                <span>${this.truncateText(item.product, 18)} x${item.qty}</span>
                <span>Rp ${AppData.formatRupiah(item.price * item.qty)}</span>
            </div>
        `).join('');

        const statusClass = status === 'Lunas' ? 'status-success' : 'status-warning';

        let customHtml = '';
        if (customText && customText.trim() !== '') {
            customHtml = `
                <hr class="receipt-divider">
                <div class="custom-text">
                    ${customText.replace(/\n/g, '<br>')}
                </div>
            `;
        }

        const logoHtml = this.getLogoHTML();

        return `
            ${logoHtml}
            <div style="text-align:left;">
                <div class="receipt-row" style="font-size:8px;"><span>No.Invoice</span><span>${invoiceId}</span></div>
                <div class="receipt-row" style="font-size:8px;"><span>Tanggal</span><span>${date}</span></div>
                <div class="receipt-row" style="font-size:8px;"><span>Customer</span><span>${this.truncateText(customer, 15)}</span></div>
                <div class="receipt-row" style="font-size:8px;"><span>Kasir</span><span>${cashier}</span></div>
                <div class="receipt-row" style="font-size:8px;"><span>Status</span><span><span class="status-badge ${statusClass}">${status}</span></span></div>
            </div>
            <hr class="receipt-divider">
            <div style="text-align:left;">
                ${itemsHtml}
            </div>
            <hr class="receipt-divider">
            <div class="receipt-total" style="text-align:left;">
                <div class="receipt-row"><span>TOTAL</span><span>Rp ${AppData.formatRupiah(total)}</span></div>
            </div>
            <hr class="receipt-divider">
            <div style="text-align:left;">
                <div class="receipt-row" style="font-size:8px;"><span>Bayar</span><span>${payment}</span></div>
                <div class="receipt-row" style="font-size:8px;"><span>Tunai</span><span>Rp ${AppData.formatRupiah(cash)}</span></div>
                <div class="receipt-row" style="font-size:8px;"><span>Kembali</span><span>Rp ${AppData.formatRupiah(change)}</span></div>
            </div>
            ${customHtml}
            <hr class="receipt-divider">
            <p class="footer-text">
                ${settings.footerText}<br>
                ${new Date().toLocaleString('id-ID')}
            </p>
        `;
    },

    // ===== CREATE SERVICE DETAIL UNTUK 58mm =====
    createServiceDetail: function(data, customText = '') {
        const settings = this.settings;
        const { id, customer, phone, issue, date, estimate, cost, status, progress, notes = '' } = data;

        const statusClass = {
            'Proses': 'status-info',
            'Selesai': 'status-success',
            'Menunggu': 'status-warning',
            'Batal': 'status-danger'
        }[status] || 'status-info';

        let customHtml = '';
        if (customText && customText.trim() !== '') {
            customHtml = `
                <hr class="receipt-divider">
                <div class="custom-text">
                    ${customText.replace(/\n/g, '<br>')}
                </div>
            `;
        }

        const logoHtml = this.getLogoHTML();

        return `
            ${logoHtml}
            <h4>DETAIL SERVICE</h4>
            <div class="service-detail-item"><span class="label">ID</span><span><strong>${id}</strong></span></div>
            <div class="service-detail-item"><span class="label">Customer</span><span><strong>${this.truncateText(customer, 15)}</strong></span></div>
            <div class="service-detail-item"><span class="label">HP</span><span><strong>${this.truncateText(phone, 18)}</strong></span></div>
            <div class="service-detail-item"><span class="label">Keluhan</span><span style="font-size:8px;">${this.truncateText(issue, 25)}</span></div>
            <div class="service-detail-item"><span class="label">Tanggal</span><span>${date}</span></div>
            <div class="service-detail-item"><span class="label">Estimasi</span><span>${estimate} hari</span></div>
            <div class="service-detail-item"><span class="label">Biaya</span><span><strong>Rp ${AppData.formatRupiah(cost)}</strong></span></div>
            <div class="service-detail-item"><span class="label">Status</span><span><span class="status-badge ${statusClass}">${status}</span></span></div>
            <div class="service-detail-item"><span class="label">Progress</span><span>${progress}%</span></div>
            ${notes ? `<div class="service-detail-item"><span class="label">Catatan</span><span style="font-size:8px;">${this.truncateText(notes, 30)}</span></div>` : ''}
            ${customHtml}
            <hr class="receipt-divider">
            <p class="footer-text">
                ${settings.footerText}<br>
                ${new Date().toLocaleString('id-ID')}
            </p>
        `;
    },

    // ===== TRUNCATE TEXT UNTUK 58mm =====
    truncateText: function(text, maxLength) {
        if (!text) return '';
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength - 3) + '...';
    },

    // ===== UPDATE SETTINGS =====
    updateSettings: function(newSettings) {
        this.settings = { ...this.settings, ...newSettings };
        try {
            localStorage.setItem('printerSettings', JSON.stringify(this.settings));
        } catch(e) {}
        if (newSettings.storeName) AppData.company.name = newSettings.storeName;
        if (newSettings.storePhone) AppData.company.phone = newSettings.storePhone;
        if (newSettings.storeAddress) AppData.company.address = newSettings.storeAddress;
    },

    // ===== LOAD SETTINGS =====
    loadSettings: function() {
        try {
            const saved = localStorage.getItem('printerSettings');
            if (saved) {
                this.settings = { ...this.settings, ...JSON.parse(saved) };
            }
        } catch(e) {}
        return this.settings;
    }
};

// Load settings saat startup
Printer.loadSettings();