import React from 'react';
import { HelpCircle, MessageSquare, Check, AlertTriangle, Hash, DollarSign } from 'lucide-react';

export const BettingGuide: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in pb-12">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl p-8 text-white shadow-lg">
        <div className="flex items-start gap-6">
          <div className="p-4 bg-white/20 rounded-xl backdrop-blur-sm">
             <HelpCircle className="w-10 h-10 text-white" />
          </div>
          <div>
            <h2 className="text-3xl font-bold mb-2">Hướng dẫn Đặt cược & Cú pháp</h2>
            <p className="text-emerald-50 text-lg opacity-90">
              Quy chuẩn tin nhắn và các loại hình xổ số được hỗ trợ trong hệ thống.
            </p>
          </div>
        </div>
      </div>

      {/* Cấu trúc tin nhắn cơ bản */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
         <div className="p-6 border-b border-slate-100">
            <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
               <MessageSquare className="w-5 h-5 text-emerald-600" />
               Cấu trúc tin nhắn cơ bản
            </h3>
         </div>
         <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
               <p className="text-slate-600 mb-4">
                 Hệ thống tự động phân tích tin nhắn dựa trên các từ khóa. Một tin nhắn chuẩn thường bao gồm:
               </p>
               <div className="bg-slate-100 p-4 rounded-lg font-mono text-lg text-slate-800 border border-slate-200 flex items-center gap-2">
                  <span className="text-blue-600 font-bold">[Loại cược]</span>
                  <span className="text-slate-400">+</span>
                  <span className="text-emerald-600 font-bold">[Danh sách số]</span>
                  <span className="text-slate-400">+</span>
                  <span className="text-orange-600 font-bold">[Số tiền]</span>
               </div>
               <div className="mt-4 space-y-2 text-sm text-slate-500">
                  <p><span className="font-bold text-blue-600">Loại cược:</span> de, lo, xien, 3c, dau, duoi...</p>
                  <p><span className="font-bold text-emerald-600">Danh sách số:</span> Các số cách nhau bởi dấu phẩy, dấu chấm hoặc khoảng trắng.</p>
                  <p><span className="font-bold text-orange-600">Số tiền:</span> Có thể dùng k, ng, nghin (Ví dụ: 10k, 50, 100ng).</p>
               </div>
            </div>
            <div className="bg-emerald-50/50 rounded-xl p-5 border border-emerald-100">
               <h4 className="font-bold text-emerald-800 mb-3 text-sm uppercase">Ví dụ mẫu</h4>
               <ul className="space-y-3">
                  <li className="flex items-center gap-3 bg-white p-3 rounded shadow-sm border border-emerald-100">
                     <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                     <code className="text-slate-700 font-bold">de 01,02,03 x 50k</code>
                  </li>
                  <li className="flex items-center gap-3 bg-white p-3 rounded shadow-sm border border-emerald-100">
                     <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                     <code className="text-slate-700 font-bold">lo 68 86 100d</code>
                  </li>
                  <li className="flex items-center gap-3 bg-white p-3 rounded shadow-sm border border-emerald-100">
                     <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                     <code className="text-slate-700 font-bold">xien 12,23 x 500k</code>
                  </li>
               </ul>
            </div>
         </div>
      </div>

      {/* Danh sách các loại cược */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* LÔ & ĐỀ */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                 <Hash className="w-5 h-5 text-purple-600" />
                 Lô & Đề
              </h3>
              <div className="space-y-4">
                  <div className="flex gap-4 p-3 rounded-lg hover:bg-slate-50 transition-colors">
                      <div className="w-12 h-12 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center font-bold text-xl">Đ</div>
                      <div>
                          <h4 className="font-bold text-slate-800">Đề (Đặc biệt)</h4>
                          <p className="text-sm text-slate-500">2 số cuối của giải Đặc Biệt.</p>
                          <p className="text-xs text-slate-400 mt-1">Từ khóa: <code className="bg-slate-100 px-1 rounded">de</code>, <code className="bg-slate-100 px-1 rounded">db</code></p>
                      </div>
                  </div>
                   <div className="flex gap-4 p-3 rounded-lg hover:bg-slate-50 transition-colors">
                      <div className="w-12 h-12 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xl">L</div>
                      <div>
                          <h4 className="font-bold text-slate-800">Lô (Bao lô)</h4>
                          <p className="text-sm text-slate-500">2 số cuối của tất cả 27 giải.</p>
                          <p className="text-xs text-slate-400 mt-1">Từ khóa: <code className="bg-slate-100 px-1 rounded">lo</code>, <code className="bg-slate-100 px-1 rounded">bl</code></p>
                      </div>
                  </div>
                  <div className="flex gap-4 p-3 rounded-lg hover:bg-slate-50 transition-colors">
                      <div className="w-12 h-12 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-xl">N</div>
                      <div>
                          <h4 className="font-bold text-slate-800">Giải Nhất</h4>
                          <p className="text-sm text-slate-500">2 số cuối của giải Nhất.</p>
                          <p className="text-xs text-slate-400 mt-1">Từ khóa: <code className="bg-slate-100 px-1 rounded">gn</code>, <code className="bg-slate-100 px-1 rounded">g1</code></p>
                      </div>
                  </div>
              </div>
          </div>

          {/* XIÊN & 3 CÀNG */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                 <DollarSign className="w-5 h-5 text-amber-500" />
                 Xiên & 3 Càng
              </h3>
              <div className="space-y-4">
                  <div className="flex gap-4 p-3 rounded-lg hover:bg-slate-50 transition-colors">
                      <div className="w-12 h-12 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center font-bold text-xl">X</div>
                      <div>
                          <h4 className="font-bold text-slate-800">Lô Xiên (Xiên 2, 3, 4)</h4>
                          <p className="text-sm text-slate-500">Các cặp số cùng về trong bảng lô.</p>
                          <p className="text-xs text-slate-400 mt-1">
                              Từ khóa: <code className="bg-slate-100 px-1 rounded">xien</code>, 
                              <code className="bg-slate-100 px-1 rounded">x2</code>, 
                              <code className="bg-slate-100 px-1 rounded">x3</code>
                          </p>
                      </div>
                  </div>
                   <div className="flex gap-4 p-3 rounded-lg hover:bg-slate-50 transition-colors">
                      <div className="w-12 h-12 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center font-bold text-xl">3C</div>
                      <div>
                          <h4 className="font-bold text-slate-800">3 Càng (Ba càng)</h4>
                          <p className="text-sm text-slate-500">3 số cuối của giải Đặc Biệt.</p>
                          <p className="text-xs text-slate-400 mt-1">Từ khóa: <code className="bg-slate-100 px-1 rounded">3c</code>, <code className="bg-slate-100 px-1 rounded">bc</code></p>
                      </div>
                  </div>
                  <div className="flex gap-4 p-3 rounded-lg hover:bg-slate-50 transition-colors">
                      <div className="w-12 h-12 rounded-lg bg-teal-100 text-teal-600 flex items-center justify-center font-bold text-xl">ĐĐ</div>
                      <div>
                          <h4 className="font-bold text-slate-800">Đầu / Đuôi</h4>
                          <p className="text-sm text-slate-500">Đầu: Giải 7 (4 giải). Đuôi: Đề (GĐB).</p>
                          <p className="text-xs text-slate-400 mt-1">Từ khóa: <code className="bg-slate-100 px-1 rounded">dau</code>, <code className="bg-slate-100 px-1 rounded">duoi</code></p>
                      </div>
                  </div>
              </div>
          </div>
      </div>

      {/* Lưu ý quan trọng */}
      <div className="bg-orange-50 border border-orange-200 rounded-xl p-6 flex flex-col md:flex-row gap-6">
          <div className="flex-shrink-0">
             <AlertTriangle className="w-8 h-8 text-orange-600" />
          </div>
          <div>
              <h3 className="text-lg font-bold text-orange-800 mb-2">Lưu ý khi nhập liệu</h3>
              <ul className="space-y-2 text-orange-900/80 text-sm list-disc pl-5">
                  <li>Số tiền nếu ghi là <strong>10, 20, 50</strong> (không có k/ng) thường sẽ được hiểu là nghìn đồng tùy theo cài đặt của hệ thống.</li>
                  <li>Nếu nhập từ file Excel/CSV, hãy đảm bảo cột <strong>Loại</strong> và <strong>Số</strong> được tách riêng hoặc tuân thủ đúng định dạng của file mẫu.</li>
                  <li>Đối với <strong>Xiên</strong>, các cặp số phải được ngăn cách rõ ràng (ví dụ: 12-23 hoặc 12 23).</li>
                  <li>Hệ thống bỏ qua các tin nhắn không chứa từ khóa đặt cược hợp lệ.</li>
              </ul>
          </div>
      </div>

    </div>
  );
};