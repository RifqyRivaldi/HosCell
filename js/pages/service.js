/**
 * SERVICE PAGE - HoS Cellular
 * Dengan fitur Edit, Status, Pola 3x3, Rupiah, Bluetooth + Logo
 * Password/PIN/Pola bersifat opsional (bisa diisi atau dikosongkan)
 * Grid 3x3 tetap ada untuk memilih pola
 * Data otomatis tersimpan ke localStorage
 * Format nota rapi dengan spasi 1 setelah `:`
 */

const ServicePage = {
    render: function() {
        // ===== RELOAD DATA DARI LOCALSTORAGE =====
        if (typeof reloadData === 'function') {
            reloadData();
        }
        
        if (AppData.services.length === 0) {
            return `
                <div class="page">
                    <div class="page-header">
                        <h2>Service HP</h2>
                        <button class="btn-primary" onclick="ServicePage.showAddModal()">
                            <i class="fas fa-plus"></i> Service Baru
                        </button>
                    </div>
                    <div class="empty-state">
                        <i class="fas fa-tools"></i>
                        <h3>Belum Ada Service</h3>
                        <p>Mulai tambahkan service HP baru</p>
                        <button class="btn-primary" onclick="ServicePage.showAddModal()" style="margin-top:12px;">
                            <i class="fas fa-plus"></i> Tambah Service
                        </button>
                    </div>
                </div>
            `;
        }

        const statusMap = {
            'Proses': 'in-progress',
            'Selesai': 'completed',
            'Menunggu': 'pending',
            'Batal': 'cancelled'
        };

        const statusColors = {
            'Proses': '#dbeafe',
            'Selesai': '#d1fae5',
            'Menunggu': '#fef3c7',
            'Batal': '#fee2e2'
        };

        const statusTextColors = {
            'Proses': '#1e40af',
            'Selesai': '#065f46',
            'Menunggu': '#92400e',
            'Batal': '#991b1b'
        };

        let cards = AppData.services.map(s => {
            let passwordDisplay = '';
            if (s.hpPassword) {
                if (s.hpPasswordType === 'Pola') {
                    passwordDisplay = `<span style="background:#e2e8f0;padding:2px 8px;border-radius:4px;font-family:monospace;font-size:11px;">🔒 Pola: ${s.hpPassword}</span>`;
                } else if (s.hpPasswordType === 'PIN') {
                    passwordDisplay = `<span style="background:#e2e8f0;padding:2px 8px;border-radius:4px;font-family:monospace;font-size:11px;">🔒 PIN: ${s.hpPassword}</span>`;
                } else if (s.hpPasswordType === 'Password') {
                    passwordDisplay = `<span style="background:#e2e8f0;padding:2px 8px;border-radius:4px;font-family:monospace;font-size:11px;">🔒 Pass: ${s.hpPassword}</span>`;
                }
            }

            return `
            <div class="service-card" onclick="ServicePage.view('${s.id}')">
                <div class="service-header">
                    <span class="service-id">#${s.id}</span>
                    <span class="service-status ${statusMap[s.status] || 'pending'}" 
                          style="background:${statusColors[s.status] || '#e2e8f0'};color:${statusTextColors[s.status] || '#1e293b'};">
                        ${s.status}
                    </span>
                </div>
                
                <h3 style="font-size:18px;font-weight:600;margin:8px 0 4px 0;">${s.phone}</h3>
                
                <p class="service-customer" style="margin:0 0 8px 0;color:var(--gray);font-size:14px;">
                    <i class="fas fa-user" style="width:16px;"></i> ${s.customer}
                </p>
                
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px 12px;background:#f8fafc;padding:8px 12px;border-radius:6px;margin-bottom:10px;font-size:13px;">
                    <div style="display:flex;align-items:center;gap:4px;">
                        <i class="fas fa-calendar" style="color:var(--gray);width:14px;"></i>
                        <span>${AppData.formatDate(s.date)}</span>
                    </div>
                    <div style="display:flex;align-items:center;gap:4px;justify-content:flex-end;">
                        <i class="fas fa-clock" style="color:var(--gray);width:14px;"></i>
                        <span>${s.estimate} hari</span>
                    </div>
                    <div style="display:flex;align-items:center;gap:4px;">
                        <i class="fas fa-money-bill" style="color:var(--gray);width:14px;"></i>
                        <span style="font-weight:600;">Rp ${AppData.formatRupiah(s.cost)}</span>
                    </div>
                    <div style="display:flex;align-items:center;gap:4px;justify-content:flex-end;">
                        ${passwordDisplay || '<span style="color:var(--gray);font-size:12px;">Tidak ada</span>'}
                    </div>
                </div>
                
                <div class="service-progress" style="margin-bottom:12px;">
                    <div class="progress-bar" style="flex:1;height:8px;background:#e2e8f0;border-radius:50px;overflow:hidden;">
                        <div class="progress-fill ${s.progress === 100 ? 'success' : s.progress >= 50 ? 'warning' : ''}" 
                             style="width:${s.progress}%;height:100%;background:${s.progress === 100 ? '#06d6a0' : s.progress >= 50 ? '#ffd166' : '#4361ee'};transition:width 0.8s ease;"></div>
                    </div>
                    <span style="font-size:13px;font-weight:600;min-width:40px;text-align:right;">${s.progress}%</span>
                </div>
                
                <div class="service-actions" style="display:grid;grid-template-columns:repeat(6,1fr);gap:6px;">
                    <button class="btn-primary btn-sm" onclick="event.stopPropagation(); ServicePage.view('${s.id}')" 
                            style="padding:6px 4px;font-size:10px;border-radius:6px;background:#4361ee;color:white;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:3px;">
                        <i class="fas fa-eye" style="font-size:10px;"></i> Detail
                    </button>
                    <button class="btn-success btn-sm" onclick="event.stopPropagation(); ServicePage.showEditModal('${s.id}')" 
                            style="padding:6px 4px;font-size:10px;border-radius:6px;background:#06d6a0;color:white;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:3px;">
                        <i class="fas fa-edit" style="font-size:10px;"></i> Edit
                    </button>
                    <button class="btn-secondary btn-sm" onclick="event.stopPropagation(); ServicePage.print('${s.id}')" 
                            style="padding:6px 4px;font-size:10px;border-radius:6px;background:#f1f5f9;color:#1e293b;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:3px;">
                        <i class="fas fa-print" style="font-size:10px;"></i> Cetak
                    </button>
                    <button class="btn-info btn-sm" onclick="event.stopPropagation(); ServicePage.printBluetooth('${s.id}')" 
                            style="padding:6px 4px;font-size:10px;border-radius:6px;background:#3a86ff;color:white;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:3px;">
                        <i class="fas fa-bluetooth-b" style="font-size:10px;"></i> BT
                    </button>
                    <button class="btn-warning btn-sm" onclick="event.stopPropagation(); ServicePage.openStatusModal('${s.id}')" 
                            style="padding:6px 4px;font-size:10px;border-radius:6px;background:#ffd166;color:#1e293b;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:3px;">
                        <i class="fas fa-sync" style="font-size:10px;"></i> Status
                    </button>
                    <button class="btn-danger btn-sm" onclick="event.stopPropagation(); ServicePage.delete('${s.id}')" 
                            style="padding:6px 4px;font-size:10px;border-radius:6px;background:#ef476f;color:white;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:3px;">
                        <i class="fas fa-trash" style="font-size:10px;"></i> Hapus
                    </button>
                </div>
            </div>
            `;
        }).join('');

        return `
            <div class="page">
                <div class="page-header">
                    <h2>Service HP</h2>
                    <div style="display:flex;gap:12px;flex-wrap:wrap;">
                        <select class="form-control" style="width:auto;padding:8px 12px;border-radius:8px;border:1px solid #e2e8f0;" onchange="ServicePage.filter(this.value)">
                            <option value="all">Semua Status</option>
                            <option value="Menunggu">Menunggu</option>
                            <option value="Proses">Proses</option>
                            <option value="Selesai">Selesai</option>
                            <option value="Batal">Batal</option>
                        </select>
                        <button class="btn-primary" onclick="ServicePage.showAddModal()" style="padding:8px 16px;border-radius:8px;background:#4361ee;color:white;border:none;cursor:pointer;display:flex;align-items:center;gap:6px;">
                            <i class="fas fa-plus"></i> Service Baru
                        </button>
                        <button class="btn-secondary" onclick="ServicePage.connectBluetooth()" style="padding:8px 16px;border-radius:8px;background:#f1f5f9;color:#1e293b;border:none;cursor:pointer;display:flex;align-items:center;gap:6px;">
                            <i class="fas fa-bluetooth"></i> <span id="btServiceStatus">Sambungkan BT</span>
                        </button>
                    </div>
                </div>
                <div class="service-grid" id="serviceGrid" style="display:grid;grid-template-columns:repeat(auto-fill, minmax(340px, 1fr));gap:20px;">
                    ${cards}
                </div>
            </div>
        `;
    },

    // ===== CONNECT BLUETOOTH =====
    connectBluetooth: async function() {
        const statusEl = document.getElementById('btServiceStatus');
        
        if (!BluetoothPrinter || !BluetoothPrinter.isSupported) {
            Modal.toast('Web Bluetooth tidak didukung browser ini.', 'error');
            return;
        }

        if (BluetoothPrinter.isConnected) {
            const confirm = await Modal.confirm({
                title: 'Printer Bluetooth',
                message: 'Printer sudah terhubung. Ingin memutuskan koneksi?',
                confirmText: 'Ya, Putuskan',
                cancelText: 'Batal'
            });
            if (confirm) {
                BluetoothPrinter.disconnect();
                if (statusEl) statusEl.textContent = 'Sambungkan BT';
            }
            return;
        }

        statusEl.textContent = 'Menghubungkan...';
        const connected = await BluetoothPrinter.connect();
        
        if (connected) {
            statusEl.textContent = 'BT Terhubung ✓';
            Modal.toast('Printer Bluetooth siap digunakan!', 'success');
        } else {
            statusEl.textContent = 'Sambungkan BT';
        }
    },

    // ===== PRINT BLUETOOTH =====
    printBluetooth: async function(id) {
        const service = AppData.getServiceById(id);
        if (!service) {
            Modal.toast('Service tidak ditemukan', 'error');
            return;
        }

        if (!BluetoothPrinter.isConnected) {
            Modal.toast('Printer Bluetooth belum terhubung. Klik "Sambungkan BT" dulu.', 'warning');
            return;
        }

        // Cari data customer berdasarkan nama
        const customerData = AppData.customers.find(c => c.name === service.customer);

        // Kirim data ke Bluetooth dengan format rapi
        const text = this.buildServiceText({
            id: service.id,
            customer: service.customer,
            phone: service.phone,
            issue: service.issue,
            date: AppData.formatDate(service.date),
            estimate: service.estimate,
            cost: service.cost,
            status: service.status,
            progress: service.progress,
            notes: service.notes,
            password: service.hpPassword || '',
            passwordType: service.hpPasswordType || '',
            customerAddress: customerData ? customerData.address || '' : '',
            customerPhone: customerData ? customerData.phone || '' : ''
        });

        const success = await BluetoothPrinter.print(text);

        if (success) {
            Modal.toast('Detail service berhasil dikirim ke printer!', 'success');
        } else {
            const confirmPrint = await Modal.confirm({
                title: 'Print Bluetooth Gagal',
                message: 'Gagal mencetak via Bluetooth. Ingin mencetak melalui Browser?',
                confirmText: 'Cetak Browser',
                cancelText: 'Batal',
                confirmClass: 'btn-primary'
            });
            
            if (confirmPrint) {
                this.print(id);
            }
        }
    },

    // ===== BUILD SERVICE TEXT UNTUK BLUETOOTH (RAPI) =====
    buildServiceText: function(data) {
        var id = data.id || '';
        var customer = data.customer || '';
        var phone = data.phone || '';
        var issue = data.issue || '';
        var date = data.date || '';
        var password = data.password || '';
        var passwordType = data.passwordType || '';
        var customerAddress = data.customerAddress || '';
        var customerPhone = data.customerPhone || '';
        var estimate = data.estimate || 0;
        var cost = data.cost || 0;
        var status = data.status || '';
        var progress = data.progress || 0;
        var notes = data.notes || '';

        var text = '';
        var maxWidth = 32;
        var line = '--------------------------------';
        
        // ===== HEADER (TENGAH) =====
        var storeName = 'HOS CELLULAR';
        var bigName = storeName.split('').join(' ');
        var namePadding = Math.max(0, (maxWidth - bigName.length) / 2);
        var nameSpaces = ' '.repeat(Math.floor(namePadding));
        text += '\n';
        text += nameSpaces + bigName + '\n';
        text += '\n';
        
        var storeAddress = 'Mejayan - Caruban';
        var addrPadding = Math.max(0, (maxWidth - storeAddress.length) / 2);
        var addrSpaces = ' '.repeat(Math.floor(addrPadding));
        text += addrSpaces + storeAddress + '\n';
        
        var storePhone = '085649174800';
        var phonePadding = Math.max(0, (maxWidth - storePhone.length) / 2);
        var phoneSpaces = ' '.repeat(Math.floor(phonePadding));
        text += phoneSpaces + storePhone + '\n';
        text += '\n';
        
        var title = '--- NOTA SERVICE ---';
        var titlePadding = Math.max(0, (maxWidth - title.length) / 2);
        var titleSpaces = ' '.repeat(Math.floor(titlePadding));
        text += titleSpaces + title + '\n';
        text += line + '\n';
        
        // ===== DETAIL SERVICE (SPASI 1 SETELAH `:`) =====
        text += 'ID              : ' + id + '\n';
        text += 'Tanggal         : ' + date + '\n';
        text += 'Nama            : ' + customer + '\n';
        text += 'Alamat          : ' + (customerAddress || '-') + '\n';
        text += 'No. Telp        : ' + (customerPhone || '-') + '\n';
        text += 'Tipe handphone  : ' + phone + '\n';
        text += 'Kerusakan       : ' + issue + '\n';
        
        // Biaya dengan padding
        var costStr = 'Rp' + this.formatRupiah(cost);
        var costPadding = maxWidth - 14 - costStr.length - 1;
        var costSpaces = ' '.repeat(costPadding > 0 ? costPadding : 1);
        text += 'Biaya           : ' + costSpaces + costStr + '\n';
        
        text += 'Status          : ' + status + '\n';
        text += 'Progress        : ' + progress + '%\n';
        
        // ===== SANDI / PASSWORD =====
        if (password && password.length > 0) {
            var typeLabel = passwordType || 'Password';
            if (typeLabel === 'Pola') {
                text += 'Sandi           : ' + password + '\n';
                text += 'Pola            :\n';
                text += this.drawPatternDots(password) + '\n';
            } else {
                text += 'Sandi           : ' + typeLabel + ': ' + password + '\n';
                text += 'Pola            : -\n';
            }
        } else {
            text += 'Sandi           : -\n';
            text += 'Pola            : -\n';
            text += this.drawPatternDots('') + '\n';
        }
        
        if (notes) {
            text += 'Catatan         : ' + notes + '\n';
        }
        
        text += '\n';
        text += line + '\n';
        
        // ===== KETERANGAN =====
        text += '1. Harap nota dibawa saat pengambilan HP.\n';
        text += '2. HP yang tidak diambil lebih dari 1 minggu,\n';
        text += '   bukan tanggung jawab kami.\n';
        text += '3. Komplain / kritik saran chat WA.\n';
        text += '\n';
        
        // ===== TERIMA KASIH (TENGAH) =====
        var thankYou = '--- TERIMA KASIH ---';
        var thankYouPadding = Math.max(0, (maxWidth - thankYou.length) / 2);
        var thankYouSpaces = ' '.repeat(Math.floor(thankYouPadding));
        text += thankYouSpaces + thankYou + '\n';
        text += '\n';
        text += '\n';
        text += '\n';

        return text;
    },

    // ===== DRAW PATTERN DOTS =====
    drawPatternDots: function(pattern) {
        var grid = [
            ['1', '2', '3'],
            ['4', '5', '6'],
            ['7', '8', '9']
        ];
        
        var result = '';
        result += '  POLA 3x3:\n';
        result += '  ---------\n';
        
        var cleanPattern = pattern || '';
        
        for (var row = 0; row < 3; row++) {
            var line = '  ';
            for (var col = 0; col < 3; col++) {
                var num = grid[row][col];
                var isSelected = cleanPattern.indexOf(num) !== -1;
                line += isSelected ? ' * ' : ' . ';
                if (col < 2) line += ' ';
            }
            result += line + '\n';
        }
        result += '  ---------\n';
        
        if (cleanPattern) {
            var patternSeq = cleanPattern.split('').join(' -> ');
            result += '  Pola: ' + cleanPattern + '\n';
            result += '  Urutan: ' + patternSeq;
        } else {
            result += '  Pola: (kosong)';
        }
        
        return result;
    },

    // ===== FORMAT RUPIAH =====
    formatRupiah: function(amount) {
        if (!amount) return '0';
        return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    },

    // ===== DRAW PATTERN ASCII =====
    drawPatternAscii: function(pattern) {
        if (!pattern) return '';
        
        const grid = [
            ['1', '2', '3'],
            ['4', '5', '6'],
            ['7', '8', '9']
        ];
        
        let result = '';
        result += '    POLA 3x3\n';
        result += '  ┌───┬───┬───┐\n';
        
        for (let row = 0; row < 3; row++) {
            let line = '  │';
            for (let col = 0; col < 3; col++) {
                const num = grid[row][col];
                const isSelected = pattern.includes(num);
                line += isSelected ? ' ● ' : ' ○ ';
                if (col < 2) line += '│';
            }
            line += '│\n';
            result += line;
            if (row < 2) {
                result += '  ├───┼───┼───┤\n';
            }
        }
        result += '  └───┴───┴───┘\n';
        result += `  Pola: ${pattern}`;
        
        return result;
    },

    // ===== DRAW PATTERN HTML =====
    drawPatternHtml: function(pattern) {
        if (!pattern) return '';
        
        const grid = [
            ['1', '2', '3'],
            ['4', '5', '6'],
            ['7', '8', '9']
        ];
        
        let html = '<table style="border-collapse:collapse;margin:0 auto;">';
        for (let row = 0; row < 3; row++) {
            html += '<tr>';
            for (let col = 0; col < 3; col++) {
                const num = grid[row][col];
                const isSelected = pattern.includes(num);
                html += `
                    <td style="
                        width:45px;
                        height:45px;
                        text-align:center;
                        vertical-align:middle;
                        border:2px solid #e2e8f0;
                        border-radius:50%;
                        background:${isSelected ? '#4361ee' : '#f8fafc'};
                        color:${isSelected ? 'white' : '#94a3b8'};
                        font-weight:bold;
                        font-size:16px;
                    ">
                        ${isSelected ? '●' : num}
                    </td>
                `;
            }
            html += '</tr>';
        }
        html += '</table>';
        html += `<p style="text-align:center;font-size:12px;color:var(--gray);margin-top:8px;">Pola: ${pattern}</p>`;
        
        return html;
    },

    // ===== FILTER =====
    filter: function(status) {
        const cards = document.querySelectorAll('.service-card');
        cards.forEach(card => {
            const cardStatus = card.querySelector('.service-status')?.textContent;
            if (status === 'all' || cardStatus === status) {
                card.style.display = '';
            } else {
                card.style.display = 'none';
            }
        });
    },

    // ===== FORMAT RUPIAH =====
    formatRupiah: function(angka) {
        if (!angka) return '';
        const numberString = angka.toString().replace(/[^,\d]/g, '');
        const split = numberString.split(',');
        const sisa = split[0].length % 3;
        let rupiah = split[0].substr(0, sisa);
        const ribuan = split[0].substr(sisa).match(/\d{3}/gi);
        if (ribuan) {
            const separator = sisa ? '.' : '';
            rupiah += separator + ribuan.join('.');
        }
        rupiah = split[1] !== undefined ? rupiah + ',' + split[1] : rupiah;
        return rupiah;
    },

    formatRupiahInput: function(input) {
        let value = input.value.replace(/[^0-9]/g, '');
        if (value === '') {
            input.value = '';
            return;
        }
        const formatted = 'Rp ' + this.formatRupiah(parseInt(value));
        input.value = formatted;
    },

    // ===== OPEN STATUS CHANGE MODAL =====
    openStatusModal: function(id) {
        const service = AppData.getServiceById(id);
        if (!service) {
            Modal.toast('Service tidak ditemukan', 'error');
            return;
        }

        const statusOptions = ['Menunggu', 'Proses', 'Selesai', 'Batal'];
        let optionsHtml = statusOptions.map(status => `
            <option value="${status}" ${service.status === status ? 'selected' : ''}>
                ${status}
            </option>
        `).join('');

        const content = `
            <form id="changeStatusForm">
                <div style="margin-bottom:16px;background:#f8fafc;padding:12px;border-radius:8px;">
                    <p style="margin:4px 0;"><strong>ID Service:</strong> ${service.id}</p>
                    <p style="margin:4px 0;"><strong>HP:</strong> ${service.phone}</p>
                    <p style="margin:4px 0;"><strong>Customer:</strong> ${service.customer}</p>
                    ${service.hpPassword ? `<p style="margin:4px 0;"><strong>Password HP:</strong> <span style="background:#e2e8f0;padding:2px 8px;border-radius:4px;font-family:monospace;">${service.hpPasswordType}: ${service.hpPassword}</span></p>` : ''}
                    <p style="margin:4px 0;"><strong>Status Saat Ini:</strong> <span class="service-status ${service.status === 'Proses' ? 'in-progress' : service.status === 'Selesai' ? 'completed' : 'pending'}">${service.status}</span></p>
                </div>
                <div class="form-group">
                    <label>Ubah Status <span class="required">*</span></label>
                    <select class="form-control" id="changeStatusSelect" required>
                        ${optionsHtml}
                    </select>
                </div>
                <div class="form-group">
                    <label>Progress (%)</label>
                    <input type="range" class="form-control" id="changeProgressRange" 
                           min="0" max="100" value="${service.progress}" 
                           style="padding:0;height:8px;"
                           oninput="document.getElementById('changeProgressValue').textContent = this.value + '%'">
                    <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--gray);margin-top:4px;">
                        <span>0%</span>
                        <span id="changeProgressValue">${service.progress}%</span>
                        <span>100%</span>
                    </div>
                </div>
                <div style="display:flex;gap:12px;margin-top:16px;">
                    <button type="submit" class="btn-primary" style="flex:1;">
                        <i class="fas fa-save"></i> Update Status
                    </button>
                    <button type="button" class="btn-secondary" onclick="Modal.close('changeStatusModal')">
                        Batal
                    </button>
                </div>
            </form>
        `;

        Modal.setContent('changeStatusModal', content);
        Modal.setTitle('changeStatusModal', 'Ubah Status Service');
        Modal.open('changeStatusModal');

        const form = document.getElementById('changeStatusForm');
        if (form) {
            const newForm = form.cloneNode(true);
            form.parentNode.replaceChild(newForm, form);
            
            newForm.addEventListener('submit', function(e) {
                e.preventDefault();

                const newStatus = document.getElementById('changeStatusSelect').value;
                const newProgress = parseInt(document.getElementById('changeProgressRange').value);

                service.status = newStatus;
                service.progress = newProgress;

                if (typeof saveData === 'function') {
                    saveData(AppData);
                }

                Modal.toast(`Status berhasil diubah menjadi "${newStatus}" dengan progress ${newProgress}%`, 'success');
                Modal.close('changeStatusModal');
                App.loadPage('service');
            });
        }
    },

    // ===== VIEW SERVICE =====
    view: function(id) {
        const service = AppData.getServiceById(id);
        if (!service) {
            Modal.toast('Service tidak ditemukan', 'error');
            return;
        }

        const statusMap = {
            'Proses': 'in-progress',
            'Selesai': 'completed',
            'Menunggu': 'pending',
            'Batal': 'cancelled'
        };

        let patternHtml = '';
        if (service.hpPasswordType === 'Pola' && service.hpPassword) {
            patternHtml = `
                <div style="margin-top:8px;">
                    <div style="display:inline-block;background:#f8fafc;padding:12px;border-radius:8px;border:1px solid #e2e8f0;">
                        ${ServicePage.drawPatternHtml(service.hpPassword)}
                    </div>
                </div>
            `;
        }

        const content = `
            <div class="service-detail-item">
                <span class="label">ID Service</span>
                <span><strong>${service.id}</strong></span>
            </div>
            <div class="service-detail-item">
                <span class="label">Customer</span>
                <span><strong>${service.customer}</strong></span>
            </div>
            <div class="service-detail-item">
                <span class="label">HP</span>
                <span><strong>${service.phone}</strong></span>
            </div>
            <div class="service-detail-item">
                <span class="label">Keluhan</span>
                <span>${service.issue}</span>
            </div>
            <div class="service-detail-item">
                <span class="label">Tanggal Masuk</span>
                <span>${AppData.formatDate(service.date)}</span>
            </div>
            <div class="service-detail-item">
                <span class="label">Estimasi Selesai</span>
                <span>${service.estimate} hari</span>
            </div>
            <div class="service-detail-item">
                <span class="label">Biaya</span>
                <span><strong>Rp ${AppData.formatRupiah(service.cost)}</strong></span>
            </div>
            <div class="service-detail-item">
                <span class="label">Status</span>
                <span><span class="service-status ${statusMap[service.status]}">${service.status}</span></span>
            </div>
            <div class="service-detail-item">
                <span class="label">Progress</span>
                <span>
                    <div class="progress-bar" style="width:120px;display:inline-block;vertical-align:middle;">
                        <div class="progress-fill" style="width:${service.progress}%;"></div>
                    </div>
                    ${service.progress}%
                </span>
            </div>
            ${service.hpPassword ? `
                <div class="service-detail-item">
                    <span class="label">Password / PIN / Pola HP</span>
                    <span>
                        <span style="background:#e2e8f0;padding:4px 12px;border-radius:4px;font-family:monospace;font-weight:bold;font-size:14px;">
                            ${service.hpPasswordType}: ${service.hpPassword}
                        </span>
                    </span>
                </div>
                ${patternHtml}
            ` : `
                <div class="service-detail-item">
                    <span class="label">Password / PIN / Pola HP</span>
                    <span style="color:var(--gray);">Tidak ada</span>
                </div>
            `}
            ${service.notes ? `
                <div class="service-detail-item">
                    <span class="label">Catatan</span>
                    <span>${service.notes}</span>
                </div>
            ` : ''}
            <div style="margin-top:20px;display:flex;gap:12px;flex-wrap:wrap;">
                <button class="btn-primary" onclick="ServicePage.print('${service.id}')">
                    <i class="fas fa-print"></i> Cetak (Browser)
                </button>
                <button class="btn-success" onclick="ServicePage.printBluetooth('${service.id}')">
                    <i class="fas fa-bluetooth-b"></i> Cetak Bluetooth
                </button>
                <button class="btn-warning" onclick="ServicePage.openStatusModal('${service.id}')">
                    <i class="fas fa-edit"></i> Ubah Status
                </button>
                <button class="btn-info" onclick="ServicePage.showEditModal('${service.id}')">
                    <i class="fas fa-pencil-alt"></i> Edit Service
                </button>
                <button class="btn-danger" onclick="ServicePage.delete('${service.id}')">
                    <i class="fas fa-trash"></i> Hapus Service
                </button>
                <button class="btn-secondary" onclick="Modal.close('serviceDetailModal')">Tutup</button>
            </div>
        `;

        Modal.setContent('serviceDetailModal', content);
        Modal.setTitle('serviceDetailModal', 'Detail Service');
        Modal.open('serviceDetailModal');
    },

    // ===== DELETE SERVICE =====
    delete: async function(id) {
        const service = AppData.getServiceById(id);
        if (!service) {
            Modal.toast('Service tidak ditemukan', 'error');
            return;
        }

        const confirmed = await Modal.confirm({
            title: 'Hapus Service',
            message: `Yakin ingin menghapus service "${service.phone}" untuk customer "${service.customer}"?`,
            confirmText: 'Ya, Hapus',
            cancelText: 'Batal',
            confirmClass: 'btn-danger'
        });

        if (confirmed) {
            AppData.services = AppData.services.filter(s => s.id !== id);
            
            if (typeof saveData === 'function') {
                saveData(AppData);
            }
            
            Modal.toast('Service berhasil dihapus!', 'success');
            Modal.close('serviceDetailModal');
            App.loadPage('service');
        }
    },

    // ===== PRINT (BROWSER) =====
    print: function(id) {
        const service = AppData.getServiceById(id);
        if (!service) return;

        let notesText = '';
        if (service.hpPassword) {
            notesText += `Password HP: ${service.hpPasswordType}: ${service.hpPassword}\n`;
            if (service.hpPasswordType === 'Pola' && service.hpPassword) {
                notesText += `\n${ServicePage.drawPatternAscii(service.hpPassword)}\n`;
            }
        }
        if (service.notes) notesText += service.notes;

        const content = Printer.createServiceDetail({
            id: service.id,
            customer: service.customer,
            phone: service.phone,
            issue: service.issue,
            date: AppData.formatDate(service.date),
            estimate: service.estimate,
            cost: service.cost,
            status: service.status,
            progress: service.progress,
            notes: notesText,
            password: service.hpPassword || '',
            passwordType: service.hpPasswordType || ''
        });

        Printer.print(content, { title: 'Detail Service' });
    },

    // =============================================
    // ===== SHOW EDIT MODAL =====
    // =============================================
    showEditModal: function(id) {
        const service = AppData.getServiceById(id);
        if (!service) {
            Modal.toast('Service tidak ditemukan', 'error');
            return;
        }

        const customerOptions = AppData.customers.map(c => 
            `<option value="${c.name}" ${service.customer === c.name ? 'selected' : ''}>${c.name}</option>`
        ).join('');

        const statusOptions = ['Menunggu', 'Proses', 'Selesai', 'Batal'];
        let statusHtml = statusOptions.map(status => `
            <option value="${status}" ${service.status === status ? 'selected' : ''}>
                ${status}
            </option>
        `).join('');

        const passwordTypes = ['', 'Pola', 'PIN', 'Password'];
        let passwordTypeHtml = passwordTypes.map(type => `
            <option value="${type}" ${service.hpPasswordType === type ? 'selected' : ''}>
                ${type || 'Tidak Ada'}
            </option>
        `).join('');

        let patternDrawerHtml = '';
        if (service.hpPasswordType === 'Pola' && service.hpPassword) {
            patternDrawerHtml = `
                <div id="editPatternDrawer" style="margin-top:12px;padding:16px;background:#f8fafc;border-radius:8px;border:1px solid #e2e8f0;">
                    <label style="display:block;margin-bottom:8px;font-weight:500;font-size:14px;">
                        Pola 3x3 Saat Ini
                    </label>
                    <div style="text-align:center;">
                        ${ServicePage.drawPatternHtml(service.hpPassword)}
                    </div>
                    <p style="text-align:center;font-size:12px;color:var(--gray);margin-top:8px;">Pola: ${service.hpPassword}</p>
                </div>
            `;
        }

        const content = `
            <form id="editServiceForm">
                <input type="hidden" id="editSvcId" value="${service.id}">
                
                <div class="form-row">
                    <div class="form-group">
                        <label>Customer <span class="required">*</span></label>
                        <select class="form-control" id="editSvcCustomer" required>
                            <option value="">Pilih Customer</option>
                            ${customerOptions}
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Tanggal Masuk <span class="required">*</span></label>
                        <input type="date" class="form-control" id="editSvcDate" value="${service.date}" required>
                    </div>
                </div>
                <div class="form-group">
                    <label>Merk & Tipe HP <span class="required">*</span></label>
                    <input type="text" class="form-control" id="editSvcPhone" value="${service.phone}" required>
                </div>
                <div class="form-group">
                    <label>Keluhan / Kerusakan <span class="required">*</span></label>
                    <textarea class="form-control" id="editSvcIssue" rows="3" required>${service.issue}</textarea>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Estimasi Biaya</label>
                        <input type="text" class="form-control" id="editSvcCost" value="Rp ${AppData.formatRupiah(service.cost)}" 
                               placeholder="Masukkan estimasi biaya" 
                               oninput="ServicePage.formatRupiahInput(this)">
                    </div>
                    <div class="form-group">
                        <label>Estimasi Selesai (hari)</label>
                        <input type="number" class="form-control" id="editSvcEstimate" value="${service.estimate}" min="1">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Jenis Password HP (Opsional)</label>
                        <select class="form-control" id="editSvcPasswordType" onchange="ServicePage.toggleEditPatternDrawer(this.value, '${service.id}')">
                            ${passwordTypeHtml}
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Password / PIN / Pola (Opsional)</label>
                        <input type="text" class="form-control" id="editSvcPassword" value="${service.hpPassword || ''}" 
                               placeholder="Kosongkan jika tidak ada" style="font-family:monospace;letter-spacing:1px;">
                    </div>
                </div>
                
                ${patternDrawerHtml}

                <div class="form-group">
                    <label>Status</label>
                    <select class="form-control" id="editSvcStatus">
                        ${statusHtml}
                    </select>
                </div>
                <div class="form-group">
                    <label>Catatan</label>
                    <textarea class="form-control" id="editSvcNotes" rows="2">${service.notes || ''}</textarea>
                </div>
                <div style="display:flex;gap:12px;margin-top:16px;">
                    <button type="submit" class="btn-primary" style="flex:1;">
                        <i class="fas fa-save"></i> Update Service
                    </button>
                    <button type="button" class="btn-secondary" onclick="Modal.close('editServiceModal')">
                        Batal
                    </button>
                </div>
            </form>
        `;

        Modal.setContent('editServiceModal', content);
        Modal.setTitle('editServiceModal', 'Edit Service');
        Modal.open('editServiceModal');

        const form = document.getElementById('editServiceForm');
        if (form) {
            const newForm = form.cloneNode(true);
            form.parentNode.replaceChild(newForm, form);
            
            newForm.addEventListener('submit', function(e) {
                e.preventDefault();

                const id = document.getElementById('editSvcId').value;
                const customer = document.getElementById('editSvcCustomer').value;
                const date = document.getElementById('editSvcDate').value;
                const phone = document.getElementById('editSvcPhone').value;
                const issue = document.getElementById('editSvcIssue').value;
                const costRaw = document.getElementById('editSvcCost').value;
                const cost = parseInt(costRaw.replace(/[^0-9]/g, '')) || 0;
                const estimate = parseInt(document.getElementById('editSvcEstimate').value) || 1;
                const passwordType = document.getElementById('editSvcPasswordType').value;
                const password = document.getElementById('editSvcPassword').value.trim();
                const status = document.getElementById('editSvcStatus').value;
                const notes = document.getElementById('editSvcNotes').value;

                if (!customer || !phone || !issue) {
                    Modal.toast('Mohon lengkapi data yang wajib diisi', 'warning');
                    return;
                }

                const index = AppData.services.findIndex(s => s.id === id);
                if (index === -1) {
                    Modal.toast('Service tidak ditemukan!', 'error');
                    return;
                }

                const progressMap = {
                    'Menunggu': 10,
                    'Proses': 50,
                    'Selesai': 100,
                    'Batal': 0
                };

                AppData.services[index] = {
                    ...AppData.services[index],
                    customer,
                    date,
                    phone,
                    issue,
                    cost,
                    estimate,
                    hpPasswordType: passwordType || '',
                    hpPassword: password || '',
                    status,
                    progress: progressMap[status] || 10,
                    notes
                };

                if (typeof saveData === 'function') {
                    saveData(AppData);
                }

                Modal.toast('Service berhasil diupdate!', 'success');
                Modal.close('editServiceModal');
                App.loadPage('service');
            });
        }
    },

    // ===== TOGGLE EDIT PATTERN DRAWER =====
    toggleEditPatternDrawer: function(type, id) {
        const container = document.getElementById('editPatternDrawer');
        const passwordInput = document.getElementById('editSvcPassword');
        
        if (type === 'Pola') {
            const service = AppData.getServiceById(id);
            if (service && service.hpPassword) {
                if (!container) {
                    const parent = passwordInput?.closest('.form-group')?.parentNode;
                    if (parent) {
                        const drawer = document.createElement('div');
                        drawer.id = 'editPatternDrawer';
                        drawer.style.cssText = 'margin-top:12px;padding:16px;background:#f8fafc;border-radius:8px;border:1px solid #e2e8f0;';
                        drawer.innerHTML = `
                            <label style="display:block;margin-bottom:8px;font-weight:500;font-size:14px;">
                                Pola 3x3 Saat Ini
                            </label>
                            <div style="text-align:center;">
                                ${ServicePage.drawPatternHtml(service.hpPassword)}
                            </div>
                            <p style="text-align:center;font-size:12px;color:var(--gray);margin-top:8px;">Pola: ${service.hpPassword}</p>
                        `;
                        parent.appendChild(drawer);
                    }
                }
                if (container) container.style.display = 'block';
                if (passwordInput) passwordInput.style.display = 'none';
            }
        } else {
            if (container) container.style.display = 'none';
            if (passwordInput) {
                passwordInput.style.display = '';
                passwordInput.placeholder = type ? `Masukkan ${type} (Opsional)` : 'Kosongkan jika tidak ada';
            }
        }
    },

    // =============================================
    // ===== SHOW ADD MODAL =====
    // =============================================
    showAddModal: function() {
        const customerOptions = AppData.customers.map(c => 
            `<option value="${c.name}">${c.name}</option>`
        ).join('');

        const content = `
            <form id="addServiceForm">
                <div class="form-row">
                    <div class="form-group">
                        <label>Customer <span class="required">*</span></label>
                        <select class="form-control" id="addSvcCustomer" required>
                            <option value="">Pilih Customer</option>
                            ${customerOptions}
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Tanggal Masuk <span class="required">*</span></label>
                        <input type="date" class="form-control" id="addSvcDate" value="${AppData.getToday()}" required>
                    </div>
                </div>
                <div class="form-group">
                    <label>Merk & Tipe HP <span class="required">*</span></label>
                    <input type="text" class="form-control" id="addSvcPhone" placeholder="Contoh: iPhone 15 Pro Max" required>
                </div>
                <div class="form-group">
                    <label>Keluhan / Kerusakan <span class="required">*</span></label>
                    <textarea class="form-control" id="addSvcIssue" rows="3" placeholder="Jelaskan kerusakan HP" required></textarea>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Estimasi Biaya</label>
                        <input type="text" class="form-control" id="addSvcCost" placeholder="Masukkan estimasi biaya" 
                               oninput="ServicePage.formatRupiahInput(this)">
                    </div>
                    <div class="form-group">
                        <label>Estimasi Selesai (hari)</label>
                        <input type="number" class="form-control" id="addSvcEstimate" placeholder="Jumlah hari" min="1" value="3">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Jenis Password HP (Opsional)</label>
                        <select class="form-control" id="addSvcPasswordType" onchange="ServicePage.togglePatternDrawer(this.value)">
                            <option value="">Tidak Ada</option>
                            <option value="Pola">Pola (Pattern 3x3)</option>
                            <option value="PIN">PIN (4-6 digit)</option>
                            <option value="Password">Password</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Password / PIN / Pola (Opsional)</label>
                        <input type="text" class="form-control" id="addSvcPassword" placeholder="Kosongkan jika tidak ada" style="font-family:monospace;letter-spacing:1px;">
                        <small style="color:var(--gray);display:block;margin-top:4px;">
                            Untuk Pola, klik titik-titik di bawah (bisa dikosongkan)
                        </small>
                    </div>
                </div>
                
                <div id="patternDrawerContainer" style="display:none;margin-bottom:16px;padding:16px;background:#f8fafc;border-radius:8px;border:1px solid #e2e8f0;">
                    <label style="display:block;margin-bottom:8px;font-weight:500;font-size:14px;">
                        Gambar Pola 3x3 (Opsional)
                    </label>
                    <div style="text-align:center;">
                        <div id="patternGrid" style="display:inline-block;background:white;padding:12px;border-radius:8px;border:1px solid #e2e8f0;">
                            <table style="border-collapse:collapse;margin:0 auto;">
                                ${[
                                    ['1', '2', '3'],
                                    ['4', '5', '6'],
                                    ['7', '8', '9']
                                ].map((row) => `
                                    <tr>
                                        ${row.map((num) => `
                                            <td id="pattern-${num}" 
                                                onclick="ServicePage.togglePatternPoint('${num}')"
                                                style="
                                                    width:55px;
                                                    height:55px;
                                                    text-align:center;
                                                    vertical-align:middle;
                                                    border:2px solid #e2e8f0;
                                                    border-radius:50%;
                                                    cursor:pointer;
                                                    background:#f8fafc;
                                                    color:#94a3b8;
                                                    font-weight:bold;
                                                    font-size:18px;
                                                    transition:all 0.2s ease;
                                                    user-select:none;
                                                "
                                                onmouseover="this.style.borderColor='#4361ee'"
                                                onmouseout="this.style.borderColor='#e2e8f0'"
                                            >
                                                ${num}
                                            </td>
                                        `).join('')}
                                    </tr>
                                `).join('')}
                            </table>
                        </div>
                    </div>
                    <div style="display:flex;gap:12px;margin-top:12px;justify-content:center;">
                        <button type="button" class="btn-secondary btn-sm" onclick="ServicePage.clearPattern()">
                            <i class="fas fa-eraser"></i> Hapus Pola
                        </button>
                        <button type="button" class="btn-primary btn-sm" onclick="ServicePage.savePattern()">
                            <i class="fas fa-save"></i> Simpan Pola
                        </button>
                    </div>
                    <div style="margin-top:8px;text-align:center;font-size:12px;color:var(--gray);">
                        <span id="patternPreview">Belum ada pola</span>
                    </div>
                    <div style="margin-top:8px;text-align:center;font-size:11px;color:var(--gray);">
                        <span>● = Terpilih &nbsp;|&nbsp; ○ = Kosong</span>
                    </div>
                </div>

                <div class="form-group">
                    <label>Status</label>
                    <select class="form-control" id="addSvcStatus">
                        <option value="Menunggu">Menunggu</option>
                        <option value="Proses" selected>Proses</option>
                        <option value="Selesai">Selesai</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Catatan</label>
                    <textarea class="form-control" id="addSvcNotes" rows="2" placeholder="Catatan tambahan..."></textarea>
                </div>
                <button type="submit" class="btn-primary" style="width:100%;margin-top:16px;">
                    <i class="fas fa-save"></i> Simpan Service
                </button>
            </form>
        `;

        Modal.setContent('serviceModal', content);
        Modal.setTitle('serviceModal', 'Service HP Baru');
        Modal.open('serviceModal');

        window._patternSelected = [];

        const form = document.getElementById('addServiceForm');
        if (form) {
            const newForm = form.cloneNode(true);
            form.parentNode.replaceChild(newForm, form);
            
            newForm.addEventListener('submit', function(e) {
                e.preventDefault();

                const customer = document.getElementById('addSvcCustomer').value;
                const date = document.getElementById('addSvcDate').value;
                const phone = document.getElementById('addSvcPhone').value;
                const issue = document.getElementById('addSvcIssue').value;
                const costRaw = document.getElementById('addSvcCost').value;
                const cost = parseInt(costRaw.replace(/[^0-9]/g, '')) || 0;
                const estimate = parseInt(document.getElementById('addSvcEstimate').value) || 1;
                const passwordType = document.getElementById('addSvcPasswordType').value;
                let password = document.getElementById('addSvcPassword').value.trim();

                if (passwordType === 'Pola' && !password) {
                    password = window._patternSelected ? window._patternSelected.join('') : '';
                }

                const status = document.getElementById('addSvcStatus').value;
                const notes = document.getElementById('addSvcNotes').value;

                if (!customer || !phone || !issue) {
                    Modal.toast('Mohon lengkapi data yang wajib diisi', 'warning');
                    return;
                }

                const progressMap = {
                    'Menunggu': 10,
                    'Proses': 50,
                    'Selesai': 100
                };

                const newService = {
                    id: AppData.getNextId('SVC', AppData.services),
                    customer,
                    date,
                    phone,
                    issue,
                    cost,
                    estimate,
                    hpPasswordType: passwordType || '',
                    hpPassword: password || '',
                    status,
                    progress: progressMap[status] || 10,
                    notes
                };

                AppData.services.push(newService);
                
                if (typeof saveData === 'function') {
                    saveData(AppData);
                }
                
                let msg = 'Service berhasil ditambahkan!';
                if (passwordType && password) {
                    msg += ` Password HP: ${passwordType}: ${password}`;
                }
                Modal.toast(msg, 'success');
                Modal.close('serviceModal');
                App.loadPage('service');
            });
        }
    },

    // ===== TOGGLE PATTERN DRAWER =====
    togglePatternDrawer: function(type) {
        const container = document.getElementById('patternDrawerContainer');
        const passwordInput = document.getElementById('addSvcPassword');
        
        if (type === 'Pola') {
            container.style.display = 'block';
            passwordInput.style.display = 'none';
            window._patternSelected = [];
            document.querySelectorAll('#patternGrid td').forEach(td => {
                td.style.background = '#f8fafc';
                td.style.color = '#94a3b8';
                td.textContent = td.id.replace('pattern-', '');
            });
            document.getElementById('patternPreview').textContent = 'Belum ada pola';
            document.getElementById('patternPreview').style.color = 'var(--gray)';
        } else {
            container.style.display = 'none';
            passwordInput.style.display = '';
            if (type === '') {
                passwordInput.placeholder = 'Kosongkan jika tidak ada';
            } else {
                passwordInput.placeholder = `Masukkan ${type} (Opsional)`;
            }
        }
    },

    // ===== TOGGLE PATTERN POINT =====
    togglePatternPoint: function(num) {
        const td = document.getElementById(`pattern-${num}`);
        if (!td) return;

        const index = window._patternSelected.indexOf(num);
        if (index > -1) {
            window._patternSelected.splice(index, 1);
            td.style.background = '#f8fafc';
            td.style.color = '#94a3b8';
            td.textContent = num;
        } else {
            window._patternSelected.push(num);
            td.style.background = '#4361ee';
            td.style.color = 'white';
            td.textContent = '●';
        }

        const preview = document.getElementById('patternPreview');
        if (window._patternSelected.length > 0) {
            preview.textContent = `Pola: ${window._patternSelected.join(' → ')}`;
            preview.style.color = '#4361ee';
            preview.style.fontWeight = 'bold';
        } else {
            preview.textContent = 'Belum ada pola (kosongkan jika tidak perlu)';
            preview.style.color = 'var(--gray)';
            preview.style.fontWeight = 'normal';
        }

        const passwordInput = document.getElementById('addSvcPassword');
        if (passwordInput) {
            passwordInput.value = window._patternSelected.join('');
        }
    },

    // ===== SAVE PATTERN =====
    savePattern: function() {
        if (window._patternSelected.length === 0) {
            Modal.toast('Pola kosong, tidak ada yang disimpan', 'info', 1500);
            return;
        }
        const passwordInput = document.getElementById('addSvcPassword');
        if (passwordInput) {
            passwordInput.value = window._patternSelected.join('');
        }
        Modal.toast(`Pola tersimpan: ${window._patternSelected.join(' → ')}`, 'success', 1500);
    },

    // ===== CLEAR PATTERN =====
    clearPattern: function() {
        window._patternSelected = [];
        document.querySelectorAll('#patternGrid td').forEach(td => {
            td.style.background = '#f8fafc';
            td.style.color = '#94a3b8';
            td.textContent = td.id.replace('pattern-', '');
        });
        document.getElementById('patternPreview').textContent = 'Belum ada pola (kosongkan jika tidak perlu)';
        document.getElementById('patternPreview').style.color = 'var(--gray)';
        document.getElementById('patternPreview').style.fontWeight = 'normal';
        const passwordInput = document.getElementById('addSvcPassword');
        if (passwordInput) {
            passwordInput.value = '';
        }
        Modal.toast('Pola dihapus', 'info', 1500);
    }
};