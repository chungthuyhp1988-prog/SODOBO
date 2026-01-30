import React, { useState, useEffect } from 'react';
import { UserAccount, UserRole } from '../types';
import { authUtils } from '../utils/authUtils';
import { UserPlus, Trash2, X, Shield, User, Key, RefreshCcw } from 'lucide-react';

interface UserManagementProps {
  onClose: () => void;
}

export const UserManagement: React.FC<UserManagementProps> = ({ onClose }) => {
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  
  // New User Form State
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newFullName, setNewFullName] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('USER');
  const [error, setError] = useState('');

  useEffect(() => {
      loadUsers();
  }, []);

  const loadUsers = () => {
      setUsers(authUtils.getUsers());
  };

  const handleAddUser = (e: React.FormEvent) => {
      e.preventDefault();
      setError('');

      if (newUsername.length < 3) {
          setError('Tên đăng nhập phải ít nhất 3 ký tự');
          return;
      }
      if (newPassword.length < 3) {
          setError('Mật khẩu phải ít nhất 3 ký tự');
          return;
      }

      const newUser: UserAccount = {
          username: newUsername,
          password: newPassword,
          fullName: newFullName || newUsername,
          role: newRole,
          createdAt: new Date().toISOString(),
          isBlocked: false
      };

      const success = authUtils.createUser(newUser);
      if (success) {
          loadUsers();
          setShowAddForm(false);
          // Reset form
          setNewUsername('');
          setNewPassword('');
          setNewFullName('');
          setNewRole('USER');
      } else {
          setError('Tên đăng nhập đã tồn tại!');
      }
  };

  const handleDelete = (username: string) => {
      if (window.confirm(`Bạn có chắc muốn xóa user "${username}"?`)) {
          authUtils.deleteUser(username);
          loadUsers();
      }
  };
  
  const handleResetPass = (username: string) => {
      const newPass = prompt(`Nhập mật khẩu mới cho ${username}:`);
      if (newPass) {
          authUtils.resetPassword(username, newPass);
          loadUsers();
          alert('Đã đổi mật khẩu thành công.');
      }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[85vh] flex flex-col border border-slate-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50 rounded-t-xl">
            <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-100 rounded-lg">
                    <Shield className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                    <h3 className="text-lg font-bold text-slate-800">Quản lý Tài khoản</h3>
                    <p className="text-xs text-slate-500">Thêm hoặc xóa quyền truy cập hệ thống</p>
                </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-500">
                <X className="w-5 h-5" />
            </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-6 bg-slate-50/50">
            
            {/* Add User Toggle */}
            {!showAddForm ? (
                <button 
                    onClick={() => setShowAddForm(true)}
                    className="w-full py-3 border-2 border-dashed border-slate-300 rounded-xl text-slate-500 font-medium hover:border-emerald-400 hover:text-emerald-600 hover:bg-emerald-50 transition-all flex items-center justify-center gap-2 mb-6"
                >
                    <UserPlus className="w-5 h-5" />
                    Thêm Tài khoản mới
                </button>
            ) : (
                <div className="bg-white p-6 rounded-xl border border-emerald-100 shadow-sm mb-6 animate-in slide-in-from-top-2">
                    <h4 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <UserPlus className="w-4 h-4 text-emerald-600" />
                        Thông tin tài khoản mới
                    </h4>
                    
                    <form onSubmit={handleAddUser} className="space-y-4">
                        {error && <div className="text-red-500 text-sm font-medium">{error}</div>}
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-medium text-slate-700 mb-1">Tên đăng nhập *</label>
                                <input 
                                    type="text" 
                                    value={newUsername}
                                    onChange={e => setNewUsername(e.target.value)}
                                    className="w-full p-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                                    placeholder="VD: nv_ketoan"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-700 mb-1">Mật khẩu *</label>
                                <input 
                                    type="text" 
                                    value={newPassword}
                                    onChange={e => setNewPassword(e.target.value)}
                                    className="w-full p-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                                    placeholder="Mật khẩu"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-700 mb-1">Họ và tên</label>
                                <input 
                                    type="text" 
                                    value={newFullName}
                                    onChange={e => setNewFullName(e.target.value)}
                                    className="w-full p-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                                    placeholder="VD: Nguyễn Văn A"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-700 mb-1">Phân quyền</label>
                                <select 
                                    value={newRole}
                                    onChange={(e) => setNewRole(e.target.value as UserRole)}
                                    className="w-full p-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
                                >
                                    <option value="USER">User (Chỉ xem)</option>
                                    <option value="ADMIN">Admin (Toàn quyền)</option>
                                </select>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-4">
                            <button 
                                type="button"
                                onClick={() => setShowAddForm(false)}
                                className="px-4 py-2 text-sm text-slate-500 hover:bg-slate-100 rounded-lg"
                            >
                                Hủy
                            </button>
                            <button 
                                type="submit"
                                className="px-4 py-2 text-sm bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-medium shadow-sm"
                            >
                                Tạo tài khoản
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* User List */}
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium">
                        <tr>
                            <th className="px-4 py-3">User</th>
                            <th className="px-4 py-3">Họ tên</th>
                            <th className="px-4 py-3">Quyền</th>
                            <th className="px-4 py-3 text-right">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {users.map((user) => (
                            <tr key={user.username} className="hover:bg-slate-50">
                                <td className="px-4 py-3 font-medium text-slate-800 flex items-center gap-2">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${user.role === 'ADMIN' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'}`}>
                                        {user.username.charAt(0).toUpperCase()}
                                    </div>
                                    {user.username}
                                </td>
                                <td className="px-4 py-3 text-slate-600">{user.fullName}</td>
                                <td className="px-4 py-3">
                                    <span className={`inline-flex px-2 py-0.5 rounded text-xs font-bold ${user.role === 'ADMIN' ? 'bg-indigo-100 text-indigo-700 border border-indigo-200' : 'bg-slate-100 text-slate-600 border border-slate-200'}`}>
                                        {user.role}
                                    </span>
                                </td>
                                <td className="px-4 py-3 text-right">
                                    <div className="flex items-center justify-end gap-2">
                                         <button 
                                            onClick={() => handleResetPass(user.username)}
                                            className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                                            title="Đổi mật khẩu"
                                        >
                                            <Key className="w-4 h-4" />
                                        </button>
                                        
                                        {user.username !== 'admin' && (
                                            <button 
                                                onClick={() => handleDelete(user.username)}
                                                className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                                                title="Xóa tài khoản"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>

      </div>
    </div>
  );
};
