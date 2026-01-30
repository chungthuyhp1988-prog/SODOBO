import { UserAccount } from '../types';

const USERS_STORAGE_KEY = 'lotto_app_users_v1';
const CURRENT_USER_KEY = 'lotto_app_current_session';

// Tài khoản mặc định nếu chưa có gì
const DEFAULT_ADMIN: UserAccount = {
  username: 'admin',
  password: '123', // Mật khẩu mặc định
  role: 'ADMIN',
  fullName: 'Quản trị viên',
  createdAt: new Date().toISOString()
};

export const authUtils = {
  // Khởi tạo danh sách user nếu chưa có
  initialize: () => {
    const users = localStorage.getItem(USERS_STORAGE_KEY);
    if (!users) {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify([DEFAULT_ADMIN]));
    }
  },

  // Lấy danh sách users
  getUsers: (): UserAccount[] => {
    const usersJson = localStorage.getItem(USERS_STORAGE_KEY);
    if (!usersJson) return [DEFAULT_ADMIN];
    return JSON.parse(usersJson);
  },

  // Đăng nhập
  login: (username: string, pass: string): UserAccount | null => {
    const users = authUtils.getUsers();
    const user = users.find(u => u.username === username && u.password === pass);
    
    if (user && !user.isBlocked) {
      // Lưu session (đơn giản lưu object user vào sessionStorage)
      sessionStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
      return user;
    }
    return null;
  },

  // Lấy user hiện tại từ session
  getCurrentUser: (): UserAccount | null => {
    const session = sessionStorage.getItem(CURRENT_USER_KEY);
    return session ? JSON.parse(session) : null;
  },

  // Đăng xuất
  logout: () => {
    sessionStorage.removeItem(CURRENT_USER_KEY);
  },

  // Tạo user mới (Chỉ Admin dùng)
  createUser: (newUser: UserAccount): boolean => {
    const users = authUtils.getUsers();
    if (users.some(u => u.username === newUser.username)) {
      return false; // User đã tồn tại
    }
    const updatedUsers = [...users, newUser];
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(updatedUsers));
    return true;
  },

  // Xóa user
  deleteUser: (username: string) => {
    let users = authUtils.getUsers();
    // Không cho xóa admin mặc định
    if (username === 'admin') return;
    
    users = users.filter(u => u.username !== username);
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  },
  
  // Reset password (Admin action)
  resetPassword: (username: string, newPass: string) => {
      const users = authUtils.getUsers();
      const idx = users.findIndex(u => u.username === username);
      if (idx !== -1) {
          users[idx].password = newPass;
          localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
      }
  }
};

// Auto init on load
authUtils.initialize();
