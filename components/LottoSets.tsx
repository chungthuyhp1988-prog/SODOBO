import React, { useState, useMemo } from 'react';
import { Search, Copy, Check, BookOpen, LayoutGrid, List, Eye, X, Share2 } from 'lucide-react';

interface LottoSet {
  code: string;
  syntax: string;
  meaning: string;
  numbers: string;
}

const LOTTO_SETS_DATA: LottoSet[] = [
  { code: '29', syntax: 'g 29 = 50k', meaning: 'Dàn 64 số (Đầu/Đuôi 2-9, bỏ 0,1)', numbers: '22,23,24,25,26,27,28,29,32,33,34,35,36,37,38,39,42,43,44,45,46,47,48,49,52,53,54,55,56,57,58,59,62,63,64,65,66,67,68,69,72,73,74,75,76,77,78,79,82,83,84,85,86,87,88,89,92,93,94,95,96,97,98,99' },
  { code: '30', syntax: 'g 30 = 20k', meaning: 'Dàn 30 số (Cặp chọn lọc 3-8)', numbers: '34,35,36,37,38,43,45,46,47,48,53,54,56,57,58,63,64,65,67,68,73,74,75,76,78,83,84,85,86,87' },
  { code: '36', syntax: 'g 36 = 100k', meaning: 'Dàn 36 số (Chạm 3-8 bỏ trùng)', numbers: '33,34,35,36,37,38,43,44,45,46,47,48,53,54,55,56,57,58,63,64,65,66,67,68,73,74,75,76,77,78,83,84,85,86,87,88' },
  { code: '42', syntax: 'g 42 = 50k', meaning: 'Dàn 42 số (Đầu 2-8, Đuôi 2-8, bỏ một số)', numbers: '23,24,25,26,27,28,32,34,35,36,37,38,42,43,45,46,47,48,52,53,54,56,57,58,62,63,64,65,67,68,72,73,74,75,76,78,82,83,84,85,86,87' },
  { code: '44', syntax: 'g 44 = 20k', meaning: 'Dàn 44 số (Tổng hợp)', numbers: '00,01,02,03,04,05,06,07,08,09,10,11,19,20,22,29,30,33,39,40,44,49,50,55,59,60,66,69,70,77,79,80,88,89,90,91,92,93,94,95,96,97,98,99' },
  { code: '56', syntax: 'g 56 = 50k', meaning: 'Dàn 56 số (Bỏ chạm 0, 9)', numbers: '12,13,14,15,16,17,18,21,23,24,25,26,27,28,31,32,34,35,36,37,38,41,42,43,45,46,47,48,51,52,53,54,56,57,58,61,62,63,64,65,67,68,71,72,73,74,75,76,78,81,82,83,84,85,86,87' },
  { code: '49', syntax: 'g 49 = 30k', meaning: 'Dàn 49 số (Đầu 2-8, Đuôi 2-8)', numbers: '22,23,24,25,26,27,28,32,33,34,35,36,37,38,42,43,44,45,46,47,48,52,53,54,55,56,57,58,62,63,64,65,66,67,68,72,73,74,75,76,77,78,82,83,84,85,86,87,88' },
  { code: '51', syntax: 'g 51 = 100k', meaning: 'Dàn 51 số (Đầu 0-1, 9 và các số khác)', numbers: '00,01,02,03,04,05,06,07,08,09,10,11,12,13,14,15,16,17,18,19,20,21,29,30,31,39,40,41,49,50,51,59,60,61,69,70,71,79,80,81,89,90,91,92,93,94,95,96,97,98,99' },
  { code: '67', syntax: 'g 67 = 20k', meaning: 'Dàn 67 số (Tổng hợp lớn)', numbers: '00,01,02,04,05,07,08,10,11,13,14,16,17,19,20,22,23,25,26,28,29,31,32,34,35,37,38,40,41,43,44,46,47,49,50,52,53,55,56,58,59,61,62,64,65,67,68,70,71,73,74,76,77,79,80,82,83,85,86,88,89,91,92,94,95,97,98' },
  { code: '45', syntax: 'g 45 = 50k', meaning: 'Dàn 45 số (Tổng hợp)', numbers: '06,07,08,13,14,15,16,17,18,27,28,29,35,36,37,40,41,46,47,48,49,57,58,59,60,61,63,64,68,69,70,71,72,73,74,75,80,81,82,84,85,86,94,95,96' },
  { code: '48', syntax: 'g 48 = 50k', meaning: 'Dàn 48 số (Tổng hợp)', numbers: '11,12,13,16,17,18,21,22,24,26,27,29,31,33,34,36,38,39,42,43,44,47,48,49,61,62,63,66,67,68,71,72,74,76,77,79,81,83,84,86,88,89,92,93,94,97,98,99' },
  { code: 'c1', syntax: 'g c1 = 10k', meaning: 'Chạm 1 (chia 3 dư 1)', numbers: '01,04,07,10,13,16,19,22,25,28,31,34,37,40,43,46,49,52,55,58,61,64,67,70,73,76,79,82,85,88,91,94,97' },
  { code: 'c2', syntax: 'g c2 = 10k', meaning: 'Chạm 2 (chia 3 dư 2)', numbers: '02,05,08,11,14,17,20,23,26,29,32,35,38,41,44,47,50,53,56,59,62,65,68,71,74,77,80,83,86,89,92,95,98' },
  { code: 'c3', syntax: 'g c3 = 10k', meaning: 'Chạm 3 (chia hết cho 3)', numbers: '00,03,06,09,12,15,18,21,24,27,30,33,36,39,42,45,48,51,54,57,60,63,66,69,72,75,78,81,84,87,90,93,96,99' },
  { code: 't10', syntax: 'g t10 = 50k', meaning: 'Tổng 10 số đặc biệt', numbers: '29,38,39,47,48,49,56,57,58,59,65,66,67,68,69,74,75,76,77,78,79,83,84,85,86,87,88,89,92,93,94,95,96,97,98,99' },
  { code: 'tc', syntax: 'g tc = 20k', meaning: 'Tổng Chẵn', numbers: '00,02,04,06,08,11,13,15,17,19,20,22,24,26,28,31,33,35,37,39,40,42,44,46,48,51,53,55,57,59,60,62,64,66,68,71,73,75,77,79,80,82,84,86,88,91,93,95,97,99' },
  { code: 'tt', syntax: 'g tt = 20k', meaning: 'Tổng Thấp', numbers: '00,01,02,03,04,10,11,12,13,19,20,21,22,28,29,30,31,37,38,39,40,46,47,48,49,55,56,57,58,59,64,65,66,67,68,73,74,75,76,77,82,83,84,85,86,91,92,93,94,95' },
  { code: 'dld', syntax: 'g dld = 10k', meaning: 'Dàn Lẻ-Dưới', numbers: '10,20,21,30,31,32,40,41,42,43,50,51,52,53,54,60,61,62,63,64,65,70,71,72,73,74,75,76,80,81,82,83,84,85,86,87,90,91,92,93,94,95,96,97,98' },
  { code: 'dnd', syntax: 'g dnd = 10k', meaning: 'Dàn Nhỏ-Dưới', numbers: '01,02,03,04,05,06,07,08,09,12,13,14,15,16,17,18,19,23,24,25,26,27,28,29,34,35,36,37,38,39,45,46,47,48,49,56,57,58,59,67,68,69,78,79,89' },
  { code: '52', syntax: 'g 52 = 50k', meaning: 'Dàn 52 số', numbers: '00,01,02,03,04,05,06,07,08,09,10,14,15,19,20,23,25,28,30,32,35,37,40,41,45,46,50,51,52,53,54,55,56,57,58,59,60,64,65,69,70,73,75,78,80,82,85,87,90,91,95,96' },
  { code: '55', syntax: 'g 55 = 50k', meaning: 'Dàn 55 số', numbers: '00,01,02,03,04,05,09,10,11,12,19,20,21,22,23,24,25,26,30,31,32,33,34,38,39,42,43,44,45,50,51,52,53,54,55,56,62,65,66,67,76,77,78,79,83,87,88,89,90,91,92,93,97,98,99' },
  { code: 'x', syntax: 'g x = 20k', meaning: 'Dàn X (Ngẫu nhiên/Tổng hợp)', numbers: '01,02,03,05,06,07,08,10,13,15,17,18,20,23,25,26,28,30,31,32,35,36,37,46,50,51,52,53,56,57,58,60,62,63,64,65,67,68,70,71,73,75,76,78,80,81,82,85,86,87' },
  { code: 'n', syntax: 'g n = 20k', meaning: 'Dàn N (Ngẫu nhiên/Tổng hợp)', numbers: '00,04,09,11,12,14,16,19,21,22,24,27,29,33,34,38,39,40,41,42,43,44,45,47,48,49,54,55,59,61,66,69,72,74,77,79,83,84,88,89,90,91,92,93,94,95,96,97,98,99' },
  { code: 'dac', syntax: 'g dac = 20k', meaning: 'Đầu chẵn (Hàng chục chẵn)', numbers: '00,01,02,03,04,05,06,07,08,09,20,21,22,23,24,25,26,27,28,29,40,41,42,43,44,45,46,47,48,49,60,61,62,63,64,65,66,67,68,69,80,81,82,83,84,85,86,87,88,89' },
  { code: 'dal', syntax: 'g dal = 20k', meaning: 'Đầu lẻ (Hàng chục lẻ)', numbers: '10,11,12,13,14,15,16,17,18,19,30,31,32,33,34,35,36,37,38,39,50,51,52,53,54,55,56,57,58,59,70,71,72,73,74,75,76,77,78,79,90,91,92,93,94,95,96,97,98,99' },
  { code: 'duc', syntax: 'g duc = 20k', meaning: 'Đuôi chẵn (Hàng đơn vị chẵn)', numbers: '00,02,04,06,08,10,12,14,16,18,20,22,24,26,28,30,32,34,36,38,40,42,44,46,48,50,52,54,56,58,60,62,64,66,68,70,72,74,76,78,80,82,84,86,88,90,92,94,96,98' },
  { code: 'dacao', syntax: 'g dacao = 10k', meaning: 'Đầu cao (Hàng chục 5-9)', numbers: '50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99' },
  { code: 'ducao', syntax: 'g ducao = 10k', meaning: 'Đuôi cao (Hàng đơn vị 5-9)', numbers: '05,06,07,08,09,15,16,17,18,19,25,26,27,28,29,35,36,37,38,39,45,46,47,48,49,55,56,57,58,59,65,66,67,68,69,75,76,77,78,79,85,86,87,88,89,95,96,97,98,99' },
  { code: 'duth', syntax: 'g duth = 10k', meaning: 'Đuôi thấp (Hàng đơn vị 0-4)', numbers: '00,01,02,03,04,10,11,12,13,14,20,21,22,23,24,30,31,32,33,34,40,41,42,43,44,50,51,52,53,54,60,61,62,63,64,70,71,72,73,74,80,81,82,83,84,90,91,92,93,94' },
  { code: 'll', syntax: 'g ll = 10k', meaning: 'Lẻ Lẻ (2 số đều lẻ)', numbers: '11,13,15,17,19,31,33,35,37,39,51,53,55,57,59,71,73,75,77,79,91,93,95,97,99' },
  { code: 'lb', syntax: 'g lb = 10k', meaning: 'Lẻ Bé (Đầu lẻ, Đuôi bé 0-4)', numbers: '10,11,12,13,14,30,31,32,33,34,50,51,52,53,54,70,71,72,73,74,90,91,92,93,94' },
  { code: 'cc', syntax: 'g cc = 10k', meaning: 'Chẵn Chẵn (2 số đều chẵn)', numbers: '00,02,04,06,08,20,22,24,26,28,40,42,44,46,48,60,62,64,66,68,80,82,84,86,88' },
  { code: 'cb', syntax: 'g cb = 10k', meaning: 'Chẵn Bé (Đầu chẵn, Đuôi bé 0-4)', numbers: '00,01,02,03,04,20,21,22,23,24,40,41,42,43,44,60,61,62,63,64,80,81,82,83,84' },
  { code: 'bc', syntax: 'g bc = 10k', meaning: 'Bé Chẵn (Đầu bé 0-4, Đuôi chẵn)', numbers: '00,02,04,06,08,10,12,14,16,18,20,22,24,26,28,30,32,34,36,38,40,42,44,46,48' },
  { code: 'cl', syntax: 'g cl = 10k', meaning: 'Chẵn Lẻ (Đầu chẵn, Đuôi lẻ)', numbers: '01,03,05,07,09,21,23,25,27,29,41,43,45,47,49,61,63,65,67,69,81,83,85,87,89' },
  { code: 'lc', syntax: 'g lc = 10k', meaning: 'Lẻ Chẵn (Đầu lẻ, Đuôi chẵn)', numbers: '10,12,14,16,18,30,32,34,36,38,50,52,54,56,58,70,72,74,76,78,90,92,94,96,98' },
  { code: 'dul', syntax: 'g dul = 10k', meaning: 'Đuôi Lẻ (Hàng đơn vị lẻ)', numbers: '01,03,05,07,09,11,13,15,17,19,21,23,25,27,29,31,33,35,37,39,41,43,45,47,49,51,53,55,57,59,61,63,65,67,69,71,73,75,77,79,81,83,85,87,89,91,93,95,97,99' },
  { code: 'bb', syntax: 'g bb = 10k', meaning: 'Bé Bé (Đầu bé, Đuôi bé)', numbers: '00,01,02,03,04,10,11,12,13,14,20,21,22,23,24,30,31,32,33,34,40,41,42,43,44' },
  { code: 'bl', syntax: 'g bl = 10k', meaning: 'Bé Lớn (Đầu bé, Đuôi lớn)', numbers: '05,06,07,08,09,15,16,17,18,19,25,26,27,28,29,35,36,37,38,39,45,46,47,48,49' },
  { code: 's4', syntax: 'g s4 = 10k', meaning: 'Dàn S4 (18 số)', numbers: '04,07,15,18,26,29,37,40,48,51,59,62,70,73,81,84,92,95' },
  { code: 'kl', syntax: 'g kl = 10k', meaning: 'Kép Lệch (Hiệu 2 số = 5)', numbers: '05,16,27,38,49,50,61,72,83,94' },
  { code: 'bt', syntax: 'g bt = 10k', meaning: 'Bé To (Đầu bé 0-4, Đuôi to 5-9)', numbers: '05,06,07,08,09,15,16,17,18,19,25,26,27,28,29,35,36,37,38,39,45,46,47,48,49' },
  { code: 's3', syntax: 'g s3 = 10k', meaning: 'Dàn S3 (18 số)', numbers: '03,08,14,19,25,30,36,41,47,52,58,63,69,74,80,85,91,96' },
  { code: 's1', syntax: 'g s1 = 10k', meaning: 'Dàn S1 (18 số)', numbers: '01,10,12,21,23,32,34,43,45,54,56,65,67,76,78,87,89,98' },
  { code: 'toto', syntax: 'g toto = 10k', meaning: 'To To (Đầu to 5-9, Đuôi to 5-9)', numbers: '55,56,57,58,59,65,66,67,68,69,75,76,77,78,79,85,86,87,88,89,95,96,97,98,99' },
  { code: 'tb', syntax: 'g tb = 10k', meaning: 'To Bé (Đầu to 5-9, Đuôi bé 0-4)', numbers: '50,51,52,53,54,60,61,62,63,64,70,71,72,73,74,80,81,82,83,84,90,91,92,93,94' },
];

export const LottoSets: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [selectedSet, setSelectedSet] = useState<LottoSet | null>(null);

  const filteredSets = useMemo(() => {
    return LOTTO_SETS_DATA.filter(set => 
      set.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      set.meaning.toLowerCase().includes(searchTerm.toLowerCase()) ||
      set.numbers.includes(searchTerm)
    );
  }, [searchTerm]);

  const handleCopy = (text: string, code: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-[calc(100vh-140px)]">
      <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row gap-4 justify-between items-center bg-white sticky top-0 z-10 rounded-t-xl">
        <div className="flex items-center gap-3">
            <BookOpen className="w-5 h-5 text-emerald-600" />
            <h3 className="text-lg font-semibold text-slate-800">Tra cứu Giàn Đề</h3>
            <span className="text-xs px-2 py-1 bg-slate-100 rounded-full text-slate-500 font-medium">{filteredSets.length} giàn</span>
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
          {/* View Toggle */}
          <div className="flex items-center bg-slate-100 rounded-lg p-1 border border-slate-200">
             <button 
               onClick={() => setViewMode('list')}
               className={`p-1.5 rounded-md transition-all ${viewMode === 'list' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
               title="Xem danh sách"
             >
                <List className="w-4 h-4" />
             </button>
             <button 
               onClick={() => setViewMode('grid')}
               className={`p-1.5 rounded-md transition-all ${viewMode === 'grid' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
               title="Xem lưới (Thẻ)"
             >
                <LayoutGrid className="w-4 h-4" />
             </button>
          </div>

          <div className="relative w-full sm:w-72">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-slate-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg leading-5 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm transition-shadow"
              placeholder="Tìm theo mã, ý nghĩa hoặc số..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto custom-scrollbar p-0 bg-slate-50/50">
        {viewMode === 'list' ? (
            <table className="w-full text-left border-collapse relative bg-white">
            <thead className="bg-slate-50 text-slate-600 text-xs font-bold uppercase tracking-wider sticky top-0 z-10 shadow-sm">
                <tr>
                <th className="px-4 py-3 w-16 text-center">Mã</th>
                <th className="px-4 py-3 w-40 hidden md:table-cell">Cú Pháp</th>
                <th className="px-4 py-3 w-1/4">Ý Nghĩa</th>
                <th className="px-4 py-3">Danh Sách Số</th>
                <th className="px-4 py-3 w-20 text-center">Tác vụ</th>
                </tr>
            </thead>
            <tbody className="text-sm divide-y divide-slate-100">
                {filteredSets.map((set) => (
                <tr key={set.code} className="hover:bg-slate-50 transition-colors group cursor-pointer" onClick={() => setSelectedSet(set)}>
                    <td className="px-4 py-3 text-center align-top">
                        <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-slate-100 font-bold text-slate-700 border border-slate-200 text-xs">
                            {set.code}
                        </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500 align-top hidden md:table-cell">
                        {set.syntax}
                    </td>
                    <td className="px-4 py-3 align-top">
                        <div className="font-semibold text-slate-800 text-sm">
                            {set.meaning}
                        </div>
                        <div className="mt-1 text-xs text-slate-400 font-medium bg-slate-50 inline-block px-1.5 py-0.5 rounded border border-slate-100">
                            {set.numbers.split(',').length} số
                        </div>
                    </td>
                    <td className="px-4 py-3 align-top">
                        <div className="font-mono text-xs text-slate-700 leading-relaxed break-words line-clamp-2">
                            {set.numbers}
                        </div>
                    </td>
                    <td className="px-4 py-3 text-center align-top">
                         <div className="flex items-center justify-center gap-2">
                            <button
                                onClick={(e) => { e.stopPropagation(); setSelectedSet(set); }}
                                className="p-1.5 rounded text-slate-400 hover:bg-emerald-50 hover:text-emerald-600 transition-colors"
                                title="Xem chi tiết (Chụp ảnh)"
                            >
                                <Eye className="w-4 h-4" />
                            </button>
                            <button
                                onClick={(e) => { e.stopPropagation(); handleCopy(set.numbers, set.code); }}
                                className={`p-1.5 rounded transition-all ${
                                    copiedCode === set.code 
                                    ? 'bg-emerald-100 text-emerald-600' 
                                    : 'text-slate-400 hover:bg-slate-100 hover:text-emerald-600'
                                }`}
                                title="Sao chép số"
                            >
                                {copiedCode === set.code ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                            </button>
                         </div>
                    </td>
                </tr>
                ))}
                {filteredSets.length === 0 && (
                    <tr>
                        <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                            Không tìm thấy giàn đề phù hợp
                        </td>
                    </tr>
                )}
            </tbody>
            </table>
        ) : (
            <div className="p-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredSets.map((set) => (
                    <div 
                        key={set.code} 
                        className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow flex flex-col cursor-pointer"
                        onClick={() => setSelectedSet(set)}
                    >
                        <div className="flex justify-between items-start mb-3">
                            <div className="flex items-center gap-2">
                                <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-slate-800 text-white font-bold text-xs">
                                    {set.code}
                                </span>
                                <div>
                                    <h4 className="font-bold text-slate-800 text-sm line-clamp-1" title={set.meaning}>{set.meaning}</h4>
                                    <span className="text-xs text-slate-500">{set.numbers.split(',').length} số</span>
                                </div>
                            </div>
                            <button
                                onClick={(e) => { e.stopPropagation(); handleCopy(set.numbers, set.code); }}
                                className={`p-1.5 rounded transition-all ${
                                    copiedCode === set.code 
                                    ? 'bg-emerald-100 text-emerald-600' 
                                    : 'text-slate-400 hover:bg-slate-100 hover:text-emerald-600'
                                }`}
                            >
                                {copiedCode === set.code ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                            </button>
                        </div>
                        <div className="flex-1 bg-slate-50 rounded border border-slate-100 p-2 font-mono text-xs text-slate-600 leading-relaxed break-all line-clamp-3">
                             {set.numbers}
                        </div>
                    </div>
                ))}
                {filteredSets.length === 0 && (
                     <div className="col-span-full py-12 text-center text-slate-400">
                        Không tìm thấy giàn đề phù hợp
                    </div>
                )}
            </div>
        )}
      </div>

      {/* DETAIL MODAL (Card View for Screenshots) */}
      {selectedSet && (
        <div 
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={() => setSelectedSet(null)}
        >
            <div 
                className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200 transform transition-all scale-100"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Card Header */}
                <div className="bg-emerald-600 p-6 text-white relative">
                    <div className="flex items-start justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 bg-white rounded-xl shadow-lg flex items-center justify-center text-3xl font-black text-emerald-700">
                                {selectedSet.code}
                            </div>
                            <div>
                                <h3 className="text-xl font-bold leading-tight">{selectedSet.meaning}</h3>
                                <p className="text-emerald-100 mt-1 flex items-center gap-1.5 text-sm">
                                    <span className="bg-emerald-500/50 px-2 py-0.5 rounded text-white font-medium border border-emerald-400/30">
                                        {selectedSet.numbers.split(',').length} số
                                    </span>
                                </p>
                            </div>
                        </div>
                        <button 
                            onClick={() => setSelectedSet(null)}
                            className="text-emerald-100 hover:text-white p-1 rounded-full hover:bg-emerald-500/50 transition-colors"
                        >
                            <X className="w-6 h-6" />
                        </button>
                    </div>
                </div>

                {/* Card Content */}
                <div className="p-6 bg-white space-y-6">
                    {/* Syntax Section */}
                    <div>
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">Cú pháp nhắn tin</label>
                        <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-lg p-3">
                            <code className="text-sm md:text-base font-mono font-bold text-slate-700">{selectedSet.syntax}</code>
                            <button 
                                onClick={() => handleCopy(selectedSet.syntax, 'syntax')}
                                className="text-slate-400 hover:text-emerald-600 transition-colors"
                                title="Copy cú pháp"
                            >
                                {copiedCode === 'syntax' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                            </button>
                        </div>
                    </div>

                    {/* Numbers Section */}
                    <div>
                         <div className="flex items-center justify-between mb-2">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Danh sách số ({selectedSet.numbers.split(',').length})</label>
                            <button 
                                onClick={() => handleCopy(selectedSet.numbers, 'numbers')}
                                className="flex items-center gap-1 text-xs font-medium text-emerald-600 hover:text-emerald-700 transition-colors"
                            >
                                {copiedCode === 'numbers' ? (
                                    <><Check className="w-3 h-3" /> Đã chép</>
                                ) : (
                                    <><Copy className="w-3 h-3" /> Chép toàn bộ</>
                                )}
                            </button>
                         </div>
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 text-slate-800 font-mono text-lg leading-relaxed shadow-inner break-words text-justify">
                            {selectedSet.numbers.split(',').join(', ')}
                        </div>
                    </div>
                </div>
                
                {/* Footer for Screenshot Branding */}
                <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex justify-between items-center text-xs text-slate-400">
                    <span className="font-medium">Sodobo AI</span>
                    <span className="flex items-center gap-1">
                        <Share2 className="w-3 h-3" />
                        Chụp màn hình để chia sẻ
                    </span>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};