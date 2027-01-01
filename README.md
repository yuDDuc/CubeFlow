# CubeFlow 1.2

CubeFlow là đồng hồ Rubik tiếng Việt chạy ngoại tuyến. Giao diện dùng Preact. Các bản Windows và Android dùng chung giao diện với web và tận dụng WebView trên thiết bị.

## Chạy ngay

| Nền tảng | Tệp trong thư mục dự án | Cách mở |
| --- | --- | --- |
| Windows x64 | `dist/CubeFlow.exe` | Mở trực tiếp. Bản một tệp tự mở từ bộ nhớ đệm theo phiên bản. Nếu dùng bản ZIP, giải nén toàn bộ `dist/CubeFlow-Windows-x64.zip` trước khi chạy. Cần .NET Framework 4.6.2 trở lên và [WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/). |
| Android | `dist/CubeFlow-Android.apk` | Bản cài thử cá nhân cho Android 8 trở lên. Cần Android System WebView hiện đại, khuyến nghị bản mới nhất. APK dùng chứng chỉ debug cục bộ. |
| Web offline | `dist/CubeFlow.html` | Mở bằng trình duyệt hiện đại có DecompressionStream. Không cần chạy server. |
| PWA | `dist/web/` | Phục vụ nguyên thư mục qua HTTPS. Mở đường dẫn trong Safari trên iPhone và chọn Chia sẻ → Thêm vào Màn hình chính. Trên Android hoặc PC, chọn cài ứng dụng trong trình duyệt. Đợi lần đầu tải xong để lưu ngoại tuyến. |

Tệp ZIP của PWA là bộ tệp triển khai web. Bản Windows chưa ký mã. APK dùng bộ chọn tệp hệ thống khi nhập dữ liệu, chọn ảnh nền hoặc xuất tệp và không xin quyền Internet. Lịch sử lưu riêng theo từng ứng dụng và hồ sơ trình duyệt. Xuất CSV từ menu Lịch sử giải trước khi gỡ hoặc xóa dữ liệu ứng dụng.

## Tập luyện

- Mở **Cách giải** để luyện công thức. Chọn **Giải dãy trộn hiện tại** để xem lời giải riêng cho lần trộn trên đồng hồ.
- Bật “15 giây” trên đồng hồ. Chạm hoặc nhấn rồi thả Space để bắt đầu quan sát. Giữ rồi thả lần nữa để giải. Có tín hiệu ở giây 8 và 12. Từ 15,00 giây tính +2. Đến 17,00 giây tự ghi DNF. Có thể hủy bằng Esc hoặc nút ×. Chế độ này tắt cho bịt mắt và FM. Xem [quy định WCA A3 và A4](https://www.worldcubeassociation.org/regulations/#A3).
- Dưới kết quả, số âm màu xanh là nhanh hơn, số dương màu đỏ là chậm hơn so với lượt liền trước trong cùng phiên và loại Rubik. Đã cộng phạt +2. Bỏ so sánh khi có DNF.
- Trộn theo dãy với mặt trắng ở trên và mặt xanh lá ở trước. Xem từng nước, thay tốc độ, chuyển video sang ảnh hoặc kéo mô hình để xem góc khác.
- Khi chuyển sang giải 3×3, giữ tâm xanh lá ở trước rồi xoay cả khối nửa vòng để tâm trắng xuống dưới. CFOP và Cơ bản bắt đầu bằng Cross trắng. Roux, ZZ và Rút gọn cũng dùng dãy hiện tại.
- Giữ Space hoặc giữ vào chữ số. Thả khi đồng hồ chuyển xanh và chạm hoặc bấm phím lần nữa để dừng. Esc hủy lượt.
- Bộ giải 3×3 không bảo đảm tối ưu tuyệt đối. Các loại khối khác dùng dãy đảo ngược. Chế độ FM và MBLD phục vụ tập luyện với đồng hồ, chưa có chấm điểm thi đấu chuyên biệt.

## Hồ sơ và sao lưu

Nhấn tên hoặc chữ cái góc trên để thêm, đổi tên hay chuyển người chơi. Mỗi hồ sơ dùng localStorage cho lịch sử và cài đặt, IndexedDB cho ảnh. Dữ liệu của bản 1.1 trên cùng địa chỉ thuộc về Người chơi 1. Trình duyệt sẽ nhớ hồ sơ dùng gần nhất. Các hồ sơ trên cùng máy không có mật khẩu và không tự đồng bộ qua mạng. Thay hình nền trong Cài đặt.

Trong Cài đặt hoặc menu Lịch sử, chọn Nhập / xuất dữ liệu. Xuất JSON để sao lưu trước khi xóa dữ liệu, đổi trình duyệt, địa chỉ web hoặc thiết bị. Nhập JSON tạo hồ sơ mới. CSV của CubeFlow lưu một loại Rubik trong một phiên, nhập vào phiên đang chọn và bỏ qua mã thời gian trùng. Chế độ riêng tư có thể xóa dữ liệu khi đóng.

## Triển khai web

[Triển khai từ repo bằng Render Blueprint](https://render.com/deploy?repo=https%3A%2F%2Fgithub.com%2FyuDDuc%2FCubeFlow). Cần tài khoản Render có quyền đọc repo riêng tư. Cấu hình trong `render.yaml` tạo Static Site riêng bằng `npm ci && npm run build` và chỉ phục vụ `dist/web`. Dữ liệu người chơi ở trình duyệt của từng người.

## Thư viện công thức 3×3

Mở `#cong-thuc` để chọn CFOP, F2L, OLL, PLL, ZBLL, COLL hoặc CMLL. Tìm bằng mã, tên không dấu hoặc dãy xoay. Nút **Lưu** đánh dấu công thức cho hồ sơ đang dùng. Mục ZBLL gồm 472 trường hợp và 21 PLL.

1. Chọn một trường hợp, ví dụ `#oll-23` cho chữ U (Đèn pha).
2. Cầm khối đã giải với tâm vàng ở trên, xanh lá ở trước. Làm theo **Xem setup** để tạo tình huống.
3. Giữ nguyên hướng cầm và so hai mặt với hình **Trước** và **Phải**. Các ô xám có thể bỏ qua. Với OLL 23, hai góc vàng của mặt trước hướng về bạn.
4. Chọn **Xem giải** để phát công thức hoặc chọn từng nước để xem chậm.

Dữ liệu được chọn từ [@moishy/algsets](https://github.com/moishy-r/moishy-cubing/tree/23812ab1b85691ce7599048b0081ab320692ecaf/packages/algsets) theo [giấy phép MIT](assets/algsets-LICENSE.txt). Cách gọi và nhóm trường hợp tham khảo [H2 Rubik](https://rubikonline.vn/57-cong-thuc-oll-tao-mat-vang-cfop/), [Anim](https://anim.vn/giai-nhanh/28-cfop-t6-2look-oll/) và [Cubestudy](https://cubestudy.vn/hoc/cong-thuc-pll/). Số thứ tự F2L có thể khác giữa các tài liệu.

## Phát triển

Mã nguồn nằm trong `src/`, phần tích hợp thiết bị nằm trong `platform/`. Dùng Node.js 24, npm và PowerShell 7 trên Windows. Chạy từ thư mục gốc.

```powershell
npm ci
npm run build
npm test
npm run test:library
npm run dev
```

`npm run dev` phục vụ bản web đã build trên http://127.0.0.1:4173. Chạy lại build sau khi sửa mã. Kiểm thử giao diện dùng Edge cài trên máy qua Playwright. `tests/profiles.cjs` kiểm tra thời gian quan sát, lưu hồ sơ, nhập xuất và giao diện. Tệp `tests/white-check.cjs` đối chiếu trạng thái các mặt, Cross và kết quả cuối của bốn phương pháp với cubejs.

`npm run test:library` kiểm tra trạng thái khối, nhóm công thức, tìm kiếm, hướng cầm và việc phát Setup rồi giải trên bản HTML đã build.

### Windows

Máy build cần .NET Framework 4.x kèm csc.exe. Chạy `npm run build:windows`. Script tự lấy WebView2 SDK 1.0.4402.50 từ NuGet vào `.tools/webview2` nếu chưa đặt biến WEBVIEW2_SDK trỏ đến thư mục SDK đã giải nén. Bản phân phối gồm tệp thực thi, thư viện WebView2 và thư mục app. Chạy `dist/CubeFlow.exe --smoke` để kiểm tra khởi động trong hồ sơ tạm.

### Android

Dùng JDK 17 và [Android SDK](https://developer.android.com/studio) với Platform 36 và Build Tools 36.0.0. Đặt JAVA_HOME, ANDROID_HOME rồi chạy `npm run build:android`. Script gọi aapt2, javac, D8, zipalign và apksigner. Giữ riêng `.local/cubeflow-debug.jks` để cài bản thử mới lên trên bản hiện tại. Không đưa khóa này vào Git hoặc gói phát hành. Cần khóa phát hành riêng nếu phân phối công khai.

Chạy `npm run build:all` khi cả hai bộ công cụ đã sẵn sàng. Không cần Rust, Android Studio hoặc Node.js để mở bản Windows đã build.

## Cách giảm tải

- Chỉ tải thư viện TwistyPlayer và Three.js khi chọn các khối đặc biệt. Sáu loại khối lập phương dùng Canvas riêng. Bản HTML độc lập mang theo gói mở rộng đã nén. PWA lưu bản sao trong bộ nhớ đệm.
- Bộ giải chạy trong Web Worker và được giải phóng khi ngừng tra cứu. Khi bấm giờ, chỉ chữ số cần cập nhật mỗi nhịp. Danh sách lịch sử hiển thị theo nhóm 50 lượt.
- Các bản build có thông báo giấy phép trong `licenses.txt` hoặc cuối tệp HTML. Nguồn [cubing.js](https://github.com/cubing/cubing.js) sử dụng MPL 2.0. Thư viện WebView2 đi kèm giấy phép của Microsoft.
