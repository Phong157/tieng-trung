# Giới hạn số người và trang quản trị

## Bật lần đầu, làm đúng thứ tự

1. Trong Firebase Console, mục Authentication > Users, chép **User UID** của tài khoản bạn dùng để quản trị.
2. Trong Firestore > Data, tạo hai bản ghi:
   - Collection `quan-tri`, Document ID là UID vừa chép, thêm trường `ten` (string) là tên bạn.
   - Collection `quan-ly`, Document ID `cau-hinh`, thêm trường `max` (number) là `50` (số người tối đa, sau này đổi trong trang quản trị) và `so` (number) là `0`.
3. Đưa mã mới lên nhánh `main`, chờ GitHub Pages cập nhật. Khi chưa có quy tắc mới, app vẫn chạy như cũ và chưa giới hạn ai.
4. Chép lại quy tắc đang dùng để phòng khi cần quay lui. Sau đó trong Firestore > Rules, dán toàn bộ `quy-tac-firestore.rules` rồi bấm Publish. Giới hạn có hiệu lực từ lúc này.
5. Mở app bằng tài khoản quản trị, vào Tài khoản và cài đặt > Quản lý người học.

Ai đang mở bản cũ của app thì tiến độ tạm giữ trên máy, tải lại trang là gửi lên tiếp.

Quay lui: dán lại quy tắc cũ. Tiến độ không bị ảnh hưởng.

## Cách hoạt động

- Còn chỗ: người đăng ký vào học ngay. Đủ người: vào danh sách chờ, quản trị bấm Duyệt thì app của họ tự mở. Duyệt được cả khi đã đủ số.
- Người đã có tiến độ từ trước được vào thẳng ở lần mở app đầu tiên, nên tổng số có thể vượt mức tối đa.
- Khóa một người thì trả lại một chỗ. Tiến độ của họ được giữ, mở lại là học tiếp.
- Giới hạn được kiểm tra trên Firestore. File bài học trên GitHub Pages vẫn là file công khai.

## Sửa mã

- `may-chu.js` được tạo ra từ `may-chu.src.js`: chạy `npm install`, rồi `npm run build` trong thư mục này.
- `npm test` thử quy tắc trên máy chủ giả lập, cần Java.
