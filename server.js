import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 8080;

// Phục vụ các file tĩnh từ thư mục build (dist)
app.use(express.static(path.join(__dirname, 'dist')));

// Xử lý routing cho Single Page App (SPA) - luôn trả về index.html cho mọi request
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(port, () => {
  console.log(`Server đang chạy tại port ${port}`);
});