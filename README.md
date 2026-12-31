# CubeFlow 1.1

CubeFlow là đồng hồ Rubik tiếng Việt chạy ngoại tuyến. Giao diện dùng Preact. Các bản Windows và Android dùng chung giao diện với web và tận dụng WebView trên thiết bị.

## Chạy ngay

| Nền tảng | Tệp trong thư mục dự án | Cách mở |
| --- | --- | --- |
| Windows x64 | `dist/Windows/CubeFlow.exe` | Mở trực tiếp. Khi chuyển sang PC khác, giải nén toàn bộ `dist/CubeFlow-Windows-x64.zip` trước khi chạy. Cần .NET Framework 4.6.2 trở lên và [WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/). |
| Android | `dist/CubeFlow-Android.apk` | Bản cài thử cá nhân cho Android 8 trở lên. Cần Android System WebView hiện đại, khuyến nghị bản mới nhất. APK dùng chứng chỉ debug cục bộ. |
| Web offline | `dist/CubeFlow.html` | Mở bằng trình duyệt hiện đại có DecompressionStream. Không cần chạy server. |
| PWA | `dist/web/` | Phục vụ nguyên thư mục qua HTTPS. Mở đường dẫn trong Safari trên iPhone và chọn Chia sẻ → Thêm vào Màn hình chính. Trên Android hoặc PC, chọn cài ứng dụng trong trình duyệt. Đợi lần đầu tải xong để lưu ngoại tuyến. |

Chưa có máy chủ công khai. Tệp ZIP của PWA là bộ tệp triển khai web. Bản Windows chưa ký mã. APK chỉ dùng bộ chọn tệp hệ thống khi xuất ảnh, video hoặc CSV và không xin quyền Internet. Lịch sử lưu riêng theo từng ứng dụng và hồ sơ trình duyệt. Xuất CSV từ menu Lịch sử giải trước khi gỡ hoặc xóa dữ liệu ứng dụng.

## Tập luyện

- Trộn theo dãy với mặt trắng ở trên và mặt xanh lá ở trước. Xem từng nước, thay tốc độ, chuyển video sang ảnh hoặc kéo mô hình để xem góc khác.
- Khi chuyển sang giải 3×3, giữ tâm xanh lá ở trước rồi xoay cả khối nửa vòng để tâm trắng xuống dưới. CFOP và Cơ bản bắt đầu bằng Cross trắng. Roux, ZZ và Rút gọn cũng dùng dãy hiện tại.
- Giữ Space hoặc giữ vào chữ số. Thả khi đồng hồ chuyển xanh và chạm hoặc bấm phím lần nữa để dừng. Esc hủy lượt.
- Bộ giải 3×3 không bảo đảm tối ưu tuyệt đối. Các loại khối khác dùng dãy đảo ngược. Chế độ FM và MBLD phục vụ tập luyện với đồng hồ, chưa có chấm điểm thi đấu chuyên biệt.

## Phát triển

Mã nguồn nằm trong `src/`, phần tích hợp thiết bị nằm trong `platform/`. Dùng Node.js 24, npm và PowerShell 7 trên Windows. Chạy từ thư mục gốc.

```powershell
npm ci
npm run build
npm test
npm run dev
```

`npm run dev` phục vụ bản web đã build trên http://127.0.0.1:4173. Chạy lại build sau khi sửa mã. Kiểm thử giao diện dùng Edge cài trên máy qua Playwright. Tệp `tests/white-check.cjs` đối chiếu trạng thái các mặt, Cross và kết quả cuối của bốn phương pháp với cubejs.

### Windows

Máy build cần .NET Framework 4.x kèm csc.exe. Chạy `npm run build:windows`. Script tự lấy WebView2 SDK 1.0.4402.50 từ NuGet vào `.tools/webview2` nếu chưa đặt biến WEBVIEW2_SDK trỏ đến thư mục SDK đã giải nén. Bản phân phối gồm tệp thực thi, thư viện WebView2 và thư mục app. Chạy `dist/Windows/CubeFlow.exe --smoke` để kiểm tra khởi động trong hồ sơ tạm.

### Android

Dùng JDK 17 và [Android SDK](https://developer.android.com/studio) với Platform 36 và Build Tools 36.0.0. Đặt JAVA_HOME, ANDROID_HOME rồi chạy `npm run build:android`. Script gọi aapt2, javac, D8, zipalign và apksigner. Giữ riêng `.local/cubeflow-debug.jks` để cài bản thử mới lên trên bản hiện tại. Không đưa khóa này vào Git hoặc gói phát hành. Cần khóa phát hành riêng nếu phân phối công khai.

Chạy `npm run build:all` khi cả hai bộ công cụ đã sẵn sàng. Không cần Rust, Android Studio hoặc Node.js để mở bản Windows đã build.

## Cách giảm tải

- Chỉ tải thư viện TwistyPlayer và Three.js khi chọn các khối đặc biệt. Sáu loại khối lập phương dùng Canvas riêng. Bản HTML độc lập mang theo gói mở rộng đã nén. PWA lưu bản sao trong bộ nhớ đệm.
- Bộ giải chạy trong Web Worker và được giải phóng khi ngừng tra cứu. Khi bấm giờ, chỉ chữ số cần cập nhật mỗi nhịp. Danh sách lịch sử hiển thị theo nhóm 50 lượt.
- Các bản build có thông báo giấy phép trong `licenses.txt` hoặc cuối tệp HTML. Nguồn [cubing.js](https://github.com/cubing/cubing.js) sử dụng MPL 2.0. Thư viện WebView2 đi kèm giấy phép của Microsoft.

