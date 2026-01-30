import { BetRecord, LotteryResult, CustomRateConfig } from './types';

const SHEET_ID = '1zHCCmubLLf2o2-gHALMLu2gOFuKB9On1ZBSWL2ITE8c';
const SHEET_GID = '1333979729'; 

const RESULTS_CACHE_KEY = 'lotto_analytics_results_cache_v3';

export const SHEET_CSV_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&gid=${SHEET_GID}`;

export const saveResultsToStorage = (resultsMap: Map<string, LotteryResult>) => {
  try {
    const arrayData = Array.from(resultsMap.entries());
    localStorage.setItem(RESULTS_CACHE_KEY, JSON.stringify(arrayData));
  } catch (e) {
    console.error("Error saving cache:", e);
  }
};

export const loadResultsFromStorage = (): Map<string, LotteryResult> => {
  try {
    const json = localStorage.getItem(RESULTS_CACHE_KEY);
    if (json) {
      return new Map(JSON.parse(json));
    }
  } catch (e) {}
  return new Map();
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0
  }).format(amount).replace('₫', 'đ');
};

export const parseAmount = (amountStr: any): number => {
  if (!amountStr) return 0;
  const cleanStr = amountStr.toString().replace(/\./g, '').replace(/,/g, '').replace(/\D/g, '');
  return parseInt(cleanStr, 10) || 0;
};

// Hàm chuẩn hóa ngày tháng về dạng DD/MM/YYYY chuẩn xác
const normalizeDateStr = (raw: string): string => {
  if (!raw) return '';
  let clean = raw.trim();

  // Tìm mẫu YYYY-MM-DD (ví dụ 2025-12-21 17:25:50)
  const ymdMatch = clean.match(/^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})/);
  if (ymdMatch) {
    return `${ymdMatch[3].padStart(2, '0')}/${ymdMatch[2].padStart(2, '0')}/${ymdMatch[1]}`;
  }
  
  // Tìm mẫu DD/MM/YYYY (ví dụ 21/12/2025 10:00)
  const dmyMatch = clean.match(/^(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})/);
  if (dmyMatch) {
    return `${dmyMatch[1].padStart(2, '0')}/${dmyMatch[2].padStart(2, '0')}/${dmyMatch[3]}`;
  }

  // Tìm mẫu DD/MM/YY (ví dụ 21/12/25) -> chuyển thành 2025
  const dmyShortMatch = clean.match(/^(\d{1,2})[-\/](\d{1,2})[-\/](\d{2})\b/);
  if (dmyShortMatch) {
    return `${dmyShortMatch[1].padStart(2, '0')}/${dmyShortMatch[2].padStart(2, '0')}/20${dmyShortMatch[3]}`;
  }

  // Fallback: cắt bỏ phần giờ nếu cách nhau bởi khoảng trắng hoặc T
  return clean.split(/[\sT]/)[0];
};

export const parseDateString = (dateStr: string): Date | null => {
  if (!dateStr) return null;
  // Chỉ lấy phần ngày
  const cleanStr = dateStr.trim().split(/[\sT]/)[0]; 
  const parts = cleanStr.split(/[/.-]/);
  
  if (parts.length === 3) {
    let day, month, year;

    // Kiểm tra định dạng YYYY-MM-DD hay DD/MM/YYYY
    if (parts[0].length === 4) {
        year = parseInt(parts[0], 10);
        month = parseInt(parts[1], 10) - 1;
        day = parseInt(parts[2], 10);
    } else {
        day = parseInt(parts[0], 10);
        month = parseInt(parts[1], 10) - 1;
        year = parseInt(parts[2], 10);
    }

    if (year < 100) year += 2000;
    
    const date = new Date(year, month, day);
    return isNaN(date.getTime()) ? null : date;
  }
  return null;
};

export const getWinMultiplier = (type: string, groupName?: string, customRates?: CustomRateConfig): number => {
  const t = type.toUpperCase();
  const getRate = (key: string, def: number) => {
    if (groupName && customRates?.[groupName]?.[key] !== undefined) return customRates[groupName][key];
    return def;
  };

  // Logic mã ngắn từ cột Nhóm cược (Cột C)
  // B = Bao Lô, D = Đề
  if (t === 'B' || t.includes('LO')) return getRate('LO', 3.5);
  if (t === 'D' || t.includes('DE') || t.includes('DAU') || t.includes('DUOI')) return getRate('DE', 90);
  
  // Xử lý Xiên (X, X2, X3...)
  if (t === 'X' || t.includes('XIEN') || t.startsWith('X')) {
      if (t.includes('3')) return getRate('XIEN3', 40);
      if (t.includes('4')) return getRate('XIEN4', 100);
      return getRate('XIEN', 10);
  }
  
  if (t === '3C' || t.includes('3C') || t.includes('BC')) return getRate('BC', 400);
  
  return 0;
};

export const checkWinStatus = (record: BetRecord, result: LotteryResult | null): 'WIN' | 'LOSE' | 'PENDING' => {
  if (!result) return 'PENDING';
  const type = record.type.toUpperCase();
  const betNumbers = record.number.split(/[;, ]+/).map(n => n.trim()).filter(n => n.length >= 2);
  
  const last2Special = result.specialPrize.slice(-2);
  const last3Special = result.specialPrize.slice(-3);

  // 3 Càng / BC
  if (type === 'BC' || type.includes('3C')) {
     return betNumbers.some(n => n === last3Special) ? 'WIN' : 'LOSE';
  }

  // Hỗ trợ mã ngắn D (Đề)
  if (type === 'D' || type.includes('DE') || type === 'DUOI') {
    return betNumbers.includes(last2Special) ? 'WIN' : 'LOSE';
  }
  // Hỗ trợ mã ngắn B (Bao Lô)
  if (type === 'B' || type.includes('LO')) {
    return betNumbers.some(n => result.loto.includes(n)) ? 'WIN' : 'LOSE';
  }
  return 'PENDING';
};

export const parseCSV = (csvText: string): BetRecord[] => {
  const lines = csvText.split(/\r?\n/);
  const records: BetRecord[] = [];
  
  let lastZaloName = 'Unknown';
  let lastGroupName = 'Unknown';
  let lastTimestamp = '';
  
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    // Split CSV respecting quotes
    const parts = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(p => p.replace(/^"|"$/g, '').trim());

    if (parts.length < 5) continue;

    // --- XỬ LÝ LỖI LỆCH CỘT (SHIFTED ROWS) VÀ CẤU TRÚC ĐỘNG ---

    let rawName = parts[0] || '';
    let rawMsg = parts[1] || '';
    
    // Hàm phát hiện chuỗi tin nhắn cược (thay vì tên người)
    const isLikelyMessage = (text: string) => {
        if (!text) return false;
        // Chứa từ khóa cược phổ biến ở đầu hoặc kèm dấu =
        if (/^(bao|da|lo|de|xien|dau|duoi|g\s*\d|t\s*\d|dit|dau)/i.test(text)) return true;
        if (/[=]\s*\d/.test(text)) return true;
        // Chuỗi dài chứa nhiều số và dấu phân cách (VD: 01-02-03-04...)
        if (text.length > 15 && (text.match(/\d/g) || []).length >= 6 && /[-;,]/.test(text)) return true;
        return false;
    };

    // Hàm phát hiện loại cược ngắn (VD: D, B, DE, LO, XIEN)
    const isLikelyType = (s: string) => /^[a-zA-Z0-9]{1,5}$/.test(s) && !/\d{3,}/.test(s);

    let isShifted = false;
    // Nếu cột 0 giống tin nhắn VÀ cột 1 giống loại cược -> Dữ liệu bị dịch trái 1 cột (Mất cột Tên)
    if (isLikelyMessage(rawName) && isLikelyType(parts[1])) {
        isShifted = true;
    }

    if (isShifted) {
         rawMsg = rawName;       // Chuyển nội dung sang cột Tin nhắn
         rawName = lastZaloName; // Lấy tên người chơi từ dòng trước đó
    } else {
        if (rawName) lastZaloName = rawName;
        else rawName = lastZaloName;
    }

    // --- XÁC ĐỊNH CẤU TRÚC (DÀI vs NGẮN) DỰA TRÊN VỊ TRÍ CỘT NGÀY ---
    // Tìm cột chứa Ngày
    const findDateIdx = () => {
        for(let j=5; j<9; j++) {
             if (/^\d{1,2}[/-]\d{1,2}/.test(parts[j]||'')) return j;
        }
        return -1;
    };
    const dateColIdx = findDateIdx();
    
    let isLong = false;
    // Logic xác định Long/Short dựa trên vị trí cột Date và trạng thái Shifted
    if (isShifted) {
        // Shifted Short: Date=5. Shifted Long: Date=6
        if (dateColIdx === 6) isLong = true;
    } else {
        // Standard Short: Date=6. Standard Long: Date=7
        if (dateColIdx === 7) isLong = true;
    }
    
    // Thiết lập chỉ số mặc định (Standard Short)
    let typeIdx = 2;
    let numberIdx = 3; 
    let amountIdx = 4;
    let groupIdx = 5;
    let dateIdx = 6;
    let timeIdx = 7;

    // Điều chỉnh nếu là cấu trúc Dài (Thêm cột Loại Dài ở index 3)
    if (isLong) {
        numberIdx = 4; amountIdx = 5; groupIdx = 6; dateIdx = 7; timeIdx = 8;
    }

    // Điều chỉnh nếu bị Shifted (Giảm tất cả index đi 1)
    if (isShifted) {
        typeIdx = 1;
        numberIdx = isLong ? 3 : 2; 
        amountIdx = isLong ? 4 : 3; 
        groupIdx = isLong ? 5 : 4;  
        dateIdx = isLong ? 6 : 5;   
        timeIdx = isLong ? 7 : 6;   
    }

    const type = parts[typeIdx] || 'DE';
    const group = parts[2] || ''; // Cột Group thô (thường ko dùng mấy)
    
    if (parts[groupIdx]) lastGroupName = parts[groupIdx];
    if (parts[timeIdx]) lastTimestamp = parts[timeIdx];

    records.push({
        id: `r-${i}-${Date.now()}`,
        zaloName: rawName,
        originalMessage: rawMsg,
        group: group, 
        type: type, 
        number: parts[numberIdx] || '', 
        amount: parseAmount(parts[amountIdx]), 
        groupName: parts[groupIdx] || lastGroupName,
        date: normalizeDateStr(parts[dateIdx] || ''), 
        timestamp: parts[timeIdx] || lastTimestamp, 
        status: 'PENDING'
    });
  }
  return records;
};

export const fetchSheetData = async (): Promise<BetRecord[]> => {
  const response = await fetch(`${SHEET_CSV_URL}&t=${Date.now()}`);
  if (!response.ok) throw new Error("Failed to fetch");
  const text = await response.text();
  return parseCSV(text);
}