<div align="center">

<img src="assets/icon-192.png" width="72" alt="">

# CubeFlow

[![release](https://img.shields.io/github/v/release/yuDDuc/CubeFlow?style=flat)](https://github.com/yuDDuc/CubeFlow/releases)
[![downloads](https://img.shields.io/github/downloads/yuDDuc/CubeFlow/total?style=flat)](https://github.com/yuDDuc/CubeFlow/releases)
[![stars](https://img.shields.io/github/stars/yuDDuc/CubeFlow?style=flat)](https://github.com/yuDDuc/CubeFlow/stargazers)
[![platforms](https://img.shields.io/badge/platforms-Web%20%7C%20Windows%20%7C%20Android-2577b8?style=flat)](#dev)
[![node](https://img.shields.io/badge/node-24-45952f?style=flat)](https://nodejs.org/)
[![preact](https://img.shields.io/badge/Preact-10-673ab8?style=flat)](https://preactjs.com/)

**Đồng hồ Rubik tiếng Việt, dùng được cả khi ngoại tuyến.**

Trộn theo mô hình 3D, bấm giờ và xem lại từng nước giải trên chính dãy vừa trộn.

[**Tải CubeFlow**](https://github.com/yuDDuc/CubeFlow/releases/latest) · [Bấm giờ](#timer) · [Luyện công thức](#practice) · [Sao lưu](#backup) · [Chạy từ mã nguồn](#dev)

</div>

![Đồng hồ CubeFlow và mô hình 3D đang hướng dẫn nước xoay thứ 7 của dãy trộn](docs/images/timer.png)

## Chọn bản phù hợp

Mở [GitHub Releases](https://github.com/yuDDuc/CubeFlow/releases/latest) và tìm mục **Assets**. Nếu muốn thử ngay trên máy tính, tải `CubeFlow.html` rồi mở bằng trình duyệt.

| Bạn dùng | Chọn tệp | Cách mở |
| --- | --- | --- |
| Windows 64-bit | `CubeFlow.exe` | Chạy trực tiếp. Nếu máy thiếu [WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/), hãy cài trước khi mở. |
| Android 8 trở lên | `CubeFlow-Android.apk` | Cài bản thử nghiệm trên điện thoại. |
| Trình duyệt trên máy tính | `CubeFlow.html` | Mở tệp đã tải. Mọi thứ cần để chạy đều nằm trong tệp. |
| iPhone, iPad hoặc thiết bị dùng PWA | Bản web qua HTTPS | Mở trang đã triển khai bằng Safari, chọn **Chia sẻ → Thêm vào Màn hình chính**. Đợi lần tải đầu tiên hoàn tất trước khi dùng ngoại tuyến. |

Bản Windows chưa ký mã. Nếu chọn `CubeFlow-Windows-x64.zip`, hãy giải nén cả thư mục trước khi chạy. APK dùng chữ ký thử nghiệm. Gói PWA dành cho người [tự triển khai web](#dev).

> **Bạn đang dùng v1.2.0?** Tab **Cách giải** mở thẳng lời giải của dãy hiện tại. Thư viện công thức và nút **Xem setup** trong hình bên dưới được thêm sau v1.2.0. Để dùng ngay, hãy [chạy nhánh `main`](#dev).

<a id="timer"></a>

## Bấm giờ lần đầu

1. **Trộn khối.** Chọn 3×3, cầm mặt trắng ở trên và mặt xanh lá hướng về bạn. Nhấn ▶ để xem từng nước. Nếu bị lỡ một bước, chọn ký hiệu trong dãy để xem lại. Chuyển sang **Ảnh** để đối chiếu cả sáu mặt.
2. **Bắt đầu.** Giữ <kbd>Space</kbd> hoặc chạm giữ các chữ số. Khi đồng hồ chuyển xanh, thả ra và bắt đầu giải.
3. **Dừng.** Nhấn một phím hoặc chạm đồng hồ. CubeFlow lưu kết quả và tạo dãy mới. Chọn một lượt trong **Lịch sử giải** để xem lại dãy cũ.

Số âm màu xanh cho biết bạn nhanh hơn lượt trước trong cùng phiên và cùng loại Rubik. Số dương màu đỏ cho biết bạn chậm hơn. **Ao5** và **Ao12** là trung bình của 5 và 12 lượt gần nhất sau khi bỏ một lượt nhanh nhất và một lượt chậm nhất.

<details>
<summary><strong>Tập quan sát 15 giây</strong></summary>

Bật **15 giây**, nhấn rồi thả <kbd>Space</kbd> hoặc chạm đồng hồ để bắt đầu quan sát. Giữ rồi thả lần nữa để giải. Nhấn <kbd>Esc</kbd> để hủy.

| Thời gian quan sát | CubeFlow xử lý |
| --- | --- |
| 8 và 12 giây | Báo thời gian |
| Từ 15 đến dưới 17 giây | Cộng 2 giây vào kết quả |
| Từ 17 giây | Ghi DNF, tức lượt giải không hoàn thành |

Chế độ này tắt khi tập bịt mắt hoặc thi ít nước nhất. Xem [quy định WCA, phần A3 và A4](https://www.worldcubeassociation.org/regulations/#A3).

</details>

<details>
<summary><strong>18 nội dung luyện tập</strong></summary>

- Khối lập phương từ 2×2 đến 7×7.
- 3×3 một tay, 3×3 ít nước nhất, bịt mắt 3×3, 4×4, 5×5 và bịt mắt nhiều khối 3×3.
- Clock, Megaminx, Pyraminx, Skewb, FTO và Square-1.

Với FM và MBLD, CubeFlow hỗ trợ bấm giờ luyện tập. Ứng dụng chưa chấm điểm riêng cho hai nội dung này.

</details>

<a id="practice"></a>

## Xem lời giải hoặc luyện một trường hợp

**Đang bí ở dãy vừa trộn?** Vào **Cách giải → Giải dãy trộn hiện tại**. Với 3×3, giữ tâm xanh lá ở trước và xoay cả khối để tâm trắng xuống dưới. Chọn **Cơ bản** hoặc **CFOP** để bắt đầu bằng dấu cộng trắng. Bạn cũng có thể thử **Roux**, **ZZ** hoặc **Rút gọn**. Lời giải có thể dài hơn phương án ngắn nhất. Với các khối khác, ứng dụng hướng dẫn đảo ngược dãy trộn.

**Muốn tập đi tập lại một trường hợp?** Mở **Cách giải** và tìm bằng mã, tên tiếng Việt không dấu hoặc dãy xoay. Nhấn **Lưu** để đánh dấu công thức trong hồ sơ của bạn.

| Mục | Nội dung |
| --- | --- |
| CFOP | Bốn ví dụ từ Cross trắng đến hoán vị tầng cuối |
| F2L | 41 trường hợp ghép góc và cạnh |
| OLL | 57 trường hợp làm vàng mặt trên |
| PLL | 21 trường hợp hoán vị tầng cuối |
| ZBLL | 472 trường hợp và 21 PLL |
| COLL và CMLL | 40 COLL và 42 CMLL để luyện giải bốn góc tầng trên |

### Thử OLL 23 · Chữ U (Đèn pha)

1. Tìm `OLL 23` hoặc `den pha`. Cầm khối đã giải với mặt vàng ở trên và mặt xanh lá hướng về bạn.
2. Nhấn **Xem setup** và làm theo từng nước để tạo đúng trường hợp.
3. Giữ nguyên hướng cầm. Hai ô vàng ở hai góc trên của mặt trước chính là cặp đèn pha. Bỏ qua các ô màu xám.
4. Nhấn **Xem giải**. Nước đầu tiên là **R2**, tức xoay mặt phải 180°.

<p align="center">
  <img src="docs/images/oll-23.png" width="620" alt="OLL 23 với hai góc vàng hướng ra trước, công thức giải và dãy setup">
</p>

<a id="backup"></a>

## Giữ lịch sử khi đổi máy

Chọn tên người chơi ở góc trên để tạo hoặc đổi hồ sơ. CubeFlow tự lưu trên thiết bị và mở lại hồ sơ gần nhất. Các hồ sơ dùng chung máy không có mật khẩu. Khi mở cùng địa chỉ web và cùng hồ sơ trong một trình duyệt, các tab tự cập nhật lịch sử và phiên đang chọn. Bấm giờ và Thống kê dùng chung kết quả, kể cả các lượt nhập từ CSV. Để chuyển dữ liệu sang ứng dụng, trình duyệt hoặc địa chỉ web khác, hãy dùng tệp sao lưu.

Trước khi đổi máy, gỡ ứng dụng hoặc xóa dữ liệu trình duyệt, vào **Cài đặt → Nhập / xuất dữ liệu**.

| Mục đích | Chọn | Khi nhập lại |
| --- | --- | --- |
| Chuyển cả hồ sơ, gồm lịch sử, cài đặt và hình nền | **Xuất hồ sơ JSON** | Tạo hồ sơ mới, giữ nguyên hồ sơ cũ |
| Phân tích một phiên bằng bảng tính | **Xuất phiên CSV** | Thêm các lượt từ CSV của CubeFlow vào phiên đang chọn và bỏ qua lượt trùng |

Trên máy mới, chọn **Nhập JSON hoặc CSV** rồi mở tệp đã lưu. Tránh dùng cửa sổ riêng tư nếu muốn giữ kết quả sau khi đóng trình duyệt.

<a id="dev"></a>

## Chạy từ mã nguồn

Cài Node.js 24 và npm. Từ thư mục gốc của repo, chạy lần lượt các lệnh sau.

```sh
npm ci
npm run build
npm run dev
```

Mở [đồng hồ](http://127.0.0.1:4173/), [thư viện](http://127.0.0.1:4173/#cong-thuc) hoặc [OLL 23](http://127.0.0.1:4173/#oll-23). Chạy lại `npm run build` sau khi sửa mã. Bạn cũng có thể mở thẳng `dist/CubeFlow.html` sau khi build.

<details>
<summary><strong>Kiểm thử và đóng gói</strong></summary>

Giao diện Preact nằm trong [src](src/). Mã tích hợp Windows và Android nằm trong [platform](platform/). Các bài kiểm thử giao diện dùng Playwright với Microsoft Edge.

| Lệnh | Kết quả |
| --- | --- |
| `npm test` | Kiểm tra bộ giải, đồng hồ, hồ sơ, sao lưu và giao diện |
| `npm run test:library` | Kiểm tra nhóm công thức, hướng cầm, tìm kiếm và phát lại 698 mục, gồm cả các ví dụ và PLL trong ZBLL |
| `npm run build:windows` | Tạo EXE và ZIP cho Windows x64 |
| `npm run build:android` | Tạo APK thử nghiệm |
| `npm run build:all` | Dựng cả hai bản ứng dụng |

**Windows.** Dùng PowerShell 7, .NET Framework 4.x với `csc.exe`. Script tải WebView2 SDK từ NuGet nếu chưa đặt `WEBVIEW2_SDK`. Kiểm tra khởi động bằng `dist/CubeFlow.exe --smoke`.

**Android.** Dùng JDK 17, [Android SDK](https://developer.android.com/studio) Platform 36 và Build Tools 36.0.0. Đặt `JAVA_HOME` và `ANDROID_HOME`. Giữ riêng khóa thử nghiệm `.local/cubeflow-debug.jks` để cài đè bản cũ. Không đưa khóa vào Git hay gói phát hành.

**Web.** Triển khai thư mục `dist/web/` trên máy chủ tĩnh có HTTPS. Nếu dùng Render, [render.yaml](render.yaml) đã khai báo lệnh build và thư mục xuất bản.

</details>

## Nguồn và giấy phép

- Dữ liệu công thức từ [@moishy/algsets](https://github.com/moishy-r/moishy-cubing/tree/23812ab1b85691ce7599048b0081ab320692ecaf/packages/algsets) theo [giấy phép MIT](assets/algsets-LICENSE.txt).
- Tên và nhóm trường hợp tham khảo [H2 Rubik](https://rubikonline.vn/57-cong-thuc-oll-tao-mat-vang-cfop/), [Anim](https://anim.vn/giai-nhanh/28-cfop-t6-2look-oll/) và [Cubestudy](https://cubestudy.vn/hoc/cong-thuc-pll/). Số thứ tự F2L có thể khác giữa các tài liệu.
- [cubing.js](https://github.com/cubing/cubing.js) dùng MPL 2.0. Thông báo giấy phép nằm trong `licenses.txt` hoặc cuối tệp HTML độc lập. WebView2 đi kèm giấy phép của Microsoft.
