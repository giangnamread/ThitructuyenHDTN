/**
 * SERVER KHẢO THÍ TRỰC TUYẾN MÔN HOẠT ĐỘNG TRẢI NGHIỆM, HƯỚNG NGHIỆP
 * Đơn vị: Sở GD-ĐT Quảng Trị - Trung Tâm GDNN-GDTX Gio Linh
 * Giáo viên bộ môn: Nguyễn Giang Nam
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const DEFAULT_PORT = 3080;
const PORT = Number(process.env.PORT) || DEFAULT_PORT;

const DATA_DIR = path.join(__dirname, 'du_lieu_server');
const SUBMISSIONS_DIR = path.join(DATA_DIR, 'phieu_cham_ss');
const BANK_FILE = path.join(DATA_DIR, 'ngan_hang_cau_hoi.json');
const RECORDS_FILE = path.join(DATA_DIR, 'danh_sach_phieu_cham.json');
const ALERTS_FILE = path.join(DATA_DIR, 'canh_bao_gian_lan.json');
const DEVICES_FILE = path.join(DATA_DIR, 'thiet_bi_da_vao_thi.json');
const DEVICE_LOCKS_FILE = path.join(DATA_DIR, 'thiet_bi_bi_khoa.json');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(SUBMISSIONS_DIR)) fs.mkdirSync(SUBMISSIONS_DIR, { recursive: true });
if (!fs.existsSync(BANK_FILE)) fs.writeFileSync(BANK_FILE, JSON.stringify({}, null, 2), 'utf8');
if (!fs.existsSync(RECORDS_FILE)) fs.writeFileSync(RECORDS_FILE, JSON.stringify([], null, 2), 'utf8');
if (!fs.existsSync(ALERTS_FILE)) fs.writeFileSync(ALERTS_FILE, JSON.stringify([], null, 2), 'utf8');
if (!fs.existsSync(DEVICES_FILE)) fs.writeFileSync(DEVICES_FILE, JSON.stringify([], null, 2), 'utf8');
if (!fs.existsSync(DEVICE_LOCKS_FILE)) fs.writeFileSync(DEVICE_LOCKS_FILE, JSON.stringify([], null, 2), 'utf8');
                const alerts = JSON.parse(fs.readFileSync(ALERTS_FILE, 'utf8'));
                return sendJSON(res, 200, { success: true, data: alerts });
            }
            if (req.method === 'POST') {
                const alertObj = await parseRequestBody(req);
                const alerts = JSON.parse(fs.readFileSync(ALERTS_FILE, 'utf8'));
                alerts.unshift(alertObj);
                fs.writeFileSync(ALERTS_FILE, JSON.stringify(alerts.slice(0, 100), null, 2), 'utf8');
                console.log(`[CANH BAO GIAN LAN] ${alertObj.studentName} (${alertObj.studentClass}): ${alertObj.reason}`);
                return sendJSON(res, 200, { success: true });
            }
            if (req.method === 'DELETE') {
                fs.writeFileSync(ALERTS_FILE, JSON.stringify([], null, 2), 'utf8');
                return sendJSON(res, 200, { success: true });
            }
        }

        if (pathname === '/api/devices') {
            if (req.method === 'GET') {
                const devices = JSON.parse(fs.readFileSync(DEVICES_FILE, 'utf8'));
                return sendJSON(res, 200, { success: true, data: devices });
            }
            if (req.method === 'POST') {
                const devObj = await parseRequestBody(req);
                const devices = JSON.parse(fs.readFileSync(DEVICES_FILE, 'utf8'));
                const idx = devices.findIndex(d => d && d.fingerprint === devObj.fingerprint);
                const merged = idx >= 0 ? { ...devices[idx], ...devObj } : devObj;
                if (idx >= 0) devices[idx] = merged; else devices.unshift(merged);
                fs.writeFileSync(DEVICES_FILE, JSON.stringify(devices.slice(0, 500), null, 2), 'utf8');
                return sendJSON(res, 200, { success: true });
            }
        }

        if (pathname === '/api/device-locks') {
            if (req.method === 'GET') {
                const locks = JSON.parse(fs.readFileSync(DEVICE_LOCKS_FILE, 'utf8'));
                return sendJSON(res, 200, { success: true, data: locks });
            }
            if (req.method === 'POST') {
                const lockObj = await parseRequestBody(req);
                const locks = JSON.parse(fs.readFileSync(DEVICE_LOCKS_FILE, 'utf8'));
                const idx = locks.findIndex(d => d && d.fingerprint === lockObj.fingerprint);
                if (idx >= 0) locks[idx] = lockObj; else locks.unshift(lockObj);
                fs.writeFileSync(DEVICE_LOCKS_FILE, JSON.stringify(locks.slice(0, 500), null, 2), 'utf8');
                return sendJSON(res, 200, { success: true });
            }
        }

        if (pathname.startsWith('/api/device-locks/') && req.method === 'DELETE') {
            const targetFp = decodeURIComponent(pathname.replace('/api/device-locks/', ''));
            const locks = JSON.parse(fs.readFileSync(DEVICE_LOCKS_FILE, 'utf8'));
            const filtered = locks.filter(d => d && String(d.fingerprint) !== String(targetFp));
            fs.writeFileSync(DEVICE_LOCKS_FILE, JSON.stringify(filtered, null, 2), 'utf8');
            return sendJSON(res, 200, { success: true });
        }

        if (pathname === '/api/bank') {
            return sendJSON(res, 200, { success: true });
        }
    }

    if (pathname === '/api/bank') {
        if (req.method === 'GET') {
            const data = JSON.parse(fs.readFileSync(BANK_FILE, 'utf8'));
            return sendJSON(res, 200, { success: true, data });
        }
        if (req.method === 'POST') {
            const body = await parseRequestBody(req);
            fs.writeFileSync(BANK_FILE, JSON.stringify(body || {}, null, 2), 'utf8');
            return sendJSON(res, 200, { success: true });
        }
    }

    if (pathname === '/api/records') {
        if (req.method === 'GET') {
            const records = JSON.parse(fs.readFileSync(RECORDS_FILE, 'utf8'));
            return sendJSON(res, 200, { success: true, data: records });
        }
        if (req.method === 'POST') {
            const payload = await parseRequestBody(req);
            const record = payload.record || payload;
            const records = JSON.parse(fs.readFileSync(RECORDS_FILE, 'utf8'));
            const idx = records.findIndex(r => r.id === record.id);
            if (idx >= 0) records[idx] = record; else records.unshift(record);
            fs.writeFileSync(RECORDS_FILE, JSON.stringify(records, null, 2), 'utf8');

            const safeName = (record.studentName || 'HocSinh')
                .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]/g, '_');
            const fileName = `ss_${record.studentClass || 'Lop'}_${safeName}_${record.examCode || '0000'}.json`;
            fs.writeFileSync(path.join(SUBMISSIONS_DIR, fileName), JSON.stringify(payload, null, 2), 'utf8');
            return sendJSON(res, 200, { success: true, fileName });
        }
    }

    if (pathname.startsWith('/api/records/') && req.method === 'DELETE') {
        const targetId = decodeURIComponent(pathname.replace('/api/records/', ''));
        const records = JSON.parse(fs.readFileSync(RECORDS_FILE, 'utf8'));
        fs.writeFileSync(RECORDS_FILE, JSON.stringify(records.filter(r => String(r.id) !== String(targetId)), null, 2), 'utf8');
        return sendJSON(res, 200, { success: true });
    }

    if (pathname === '/sw.js') {
        const swPath = path.join(__dirname, 'sw.js');
        if (fs.existsSync(swPath)) {
            res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8' });
            return fs.createReadStream(swPath).pipe(res);
        }
    }

    if (pathname === '/' || pathname === '/index.html') {
        const indexPath = path.join(__dirname, 'index.html');
        if (fs.existsSync(indexPath)) {
            res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
            return fs.createReadStream(indexPath).pipe(res);
        }
    }

    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('404 Not Found');
});

server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server HDTN dang chay tai http://localhost:${PORT}/`);
});