# 🚀 Hướng dẫn Deploy lên GitHub Pages

## Bước 1: Tạo Repository trên GitHub

1. Đăng nhập vào GitHub
2. Click **New repository** (nút xanh lá)
3. Đặt tên repository (ví dụ: `hockey-game`)
4. Chọn **Public** (để dùng GitHub Pages miễn phí)
5. Click **Create repository**

## Bước 2: Push code lên GitHub

Mở terminal/PowerShell trong thư mục project và chạy:

```bash
# Khởi tạo git (nếu chưa có)
git init

# Thêm tất cả files
git add .

# Commit
git commit -m "Initial commit: 3D Hockey Game"

# Thêm remote repository (thay YOUR_USERNAME và YOUR_REPO_NAME)
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git

# Push lên GitHub
git branch -M main
git push -u origin main
```

## Bước 3: Bật GitHub Pages

1. Vào repository trên GitHub
2. Click **Settings** (tab trên cùng)
3. Scroll xuống phần **Pages** (bên trái)
4. Ở **Source**, chọn **main** branch
5. Click **Save**
6. Đợi vài phút, GitHub sẽ tạo link cho bạn

## Bước 4: Lấy link và cập nhật README

Sau khi GitHub Pages được bật, bạn sẽ có link dạng:
```
https://YOUR_USERNAME.github.io/YOUR_REPO_NAME/
```

Mở file `README.md` và thay thế:
- `YOUR_USERNAME` → tên GitHub của bạn
- `YOUR_REPO_NAME` → tên repository của bạn

## Bước 5: Thêm badge vào README (Tùy chọn)

Badge sẽ hiển thị trong README để người dùng click vào chơi game ngay.

## ✅ Xong!

Bây giờ bạn có thể:
- Share link game với mọi người
- Thêm link vào CV/Portfolio
- Badge trong README sẽ tự động link đến game

## 🔗 Ví dụ link

Nếu username là `john` và repo là `hockey-game`:
```
https://john.github.io/hockey-game/
```

---

**Lưu ý**: GitHub Pages có thể mất 1-2 phút để deploy. Nếu không thấy, đợi một chút và refresh lại!

