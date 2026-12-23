# Khảo sát vi nhựa trong mỹ phẩm

Trang web nhập phiếu khảo sát nhãn mỹ phẩm: chụp hoặc dán ảnh nhãn, đọc danh sách thành phần INCI ngay trên máy (Tesseract.js), sàng lọc vi nhựa theo danh mục ba tầng (A: mặc định là vi nhựa; B: cần xác minh dạng tồn tại; C: ngoài phạm vi), rồi gửi phiếu kèm ảnh về Google Sheet và Google Drive của nhóm.

- `index.html`: trang web
- `config.js`: địa chỉ máy chủ và tên dự án
- `ocr/`: bộ nhận dạng chữ chạy trong trình duyệt (Tesseract.js 7.0.0, dữ liệu tiếng Anh `4.0.0_best_int`)
- `apps-script/Code.gs`: máy chủ nhận phiếu trên Google Apps Script
- `HUONG-DAN.md`: hướng dẫn triển khai từng bước
- `HUONG-DAN-CH-PLAY.md`: hướng dẫn đưa ứng dụng lên CH Play, nội dung trang giới thiệu soạn sẵn
- `sw.js`, `manifest.webmanifest`, `icons/`: phần giúp trang chạy như ứng dụng, mở được khi mất mạng
- `chinh-sach-bao-mat.html`: chính sách bảo mật (CH Play yêu cầu)
- `cua-hang/`, `screenshots/`: hình ảnh cho trang CH Play
- `LICENSE-tesseract.txt`: giấy phép Apache 2.0 của Tesseract.js

Kết luận của trang là sàng lọc theo tên INCI trên nhãn; để khẳng định cần phân lập hạt và nhận dạng bằng FTIR/Raman.

Thành phần mã nguồn mở: Tesseract.js và tesseract.js-core (Apache License 2.0).
