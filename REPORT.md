# BÁO CÁO HỆ THỐNG PHF UI WEB

---

## 1️⃣ QUẢN LÝ CƠ CẤU TỔ CHỨC

### 1.1. Quản lý Chức danh (Position Management)
**Route**: `/personnel/organization-management/position-management`

**Chức năng**:
- ✅ CRUD chức danh (Tạo, Xem, Sửa, Xóa)
- ✅ Phân cấp chức danh
- ✅ Tìm kiếm và lọc theo trạng thái
- ✅ Phân trang danh sách

**Thông tin chức danh**:
- Mã chức danh
- Tên chức danh
- Cấp độ (Level)
- Mô tả
- Trạng thái

**API chính**: `/position/*`

---

### 1.2. Quản lý Phòng ban (Department Management)
**Route**: `/personnel/organization-management/department-management`

**Chức năng**:
- ✅ CRUD phòng ban
- ✅ Cấu trúc cây phòng ban (Parent-Child)
- ✅ Phân cấp: Công ty → Phòng/Ban → Bộ phận
- ✅ Gán trưởng phòng/ban (Leader)
- ✅ Xem danh sách chính (Main departments)
- ✅ Xem cấu trúc toàn bộ (Tree view)

**Thông tin phòng ban**:
- Mã phòng ban
- Tên phòng ban
- Phòng ban cha (Parent)
- Cấp độ (Level: 1, 2, 3)
- Loại phòng ban (Department Type)
- Địa điểm (Location)
- Trưởng phòng (Leader ID)
- Mô tả

**API chính**: 
- `/departments` - Danh sách phân trang
- `/departments/all` - Cấu trúc cây
- `/departments/main` - Phòng ban cấp 1

---

### 1.3. Phân công Vị trí (Employee Position)
**Route**: `/personnel/organization-management/employee-position`

**Chức năng**:
- ✅ Gán nhân viên vào chức danh
- ✅ Gán nhân viên vào phòng ban
- ✅ Quản lý vị trí làm việc
- ✅ Lịch sử phân công
- ✅ Thay đổi vị trí

**Thông tin**:
- Nhân viên
- Chức danh hiện tại
- Phòng ban hiện tại
- Ngày bắt đầu
- Ngày kết thúc
- Trạng thái

**API**: `/employee-position/*`

---

### 1.4. Quản lý Nhân viên (Employee Management)
**Route**: `/personnel/employee-management/employee-list`

**Chức năng chính**:
- ✅ CRUD nhân viên
- ✅ Thông tin cá nhân đầy đủ
- ✅ Import/Export Excel
- ✅ Tìm kiếm đa tiêu chí
- ✅ Lọc theo phòng ban, chức danh, trạng thái
- ✅ Xem chi tiết hồ sơ

**Thông tin nhân viên**:
- Mã nhân viên (Employee Code)
- Họ tên đầy đủ
- Số điện thoại
- Email
- Ngày sinh
- Giới tính
- CCCD/CMND
- Địa chỉ
- Ngày vào làm
- Phòng ban
- Chức danh
- Trạng thái (Đang làm việc, Nghỉ việc, v.v.)

**Hợp đồng lao động**:
- Loại hợp đồng
- Ngày ký
- Ngày hết hạn
- Lương cơ bản
- File đính kèm

**API chính**:
- `/employees` - CRUD
- `/employees/search` - Tìm kiếm
- `/employees/{id}` - Chi tiết

---

### 1.5. Sơ đồ Tổ chức (Organization Chart)

**Tính năng**:
- 🌳 Hiển thị cây tổ chức
- 📊 Visualize cấu trúc công ty
- 👥 Hiển thị người đứng đầu từng bộ phận
- 🔍 Tìm kiếm và lọc

**Cấu trúc**:
```
Công ty
├── Phòng Kinh doanh
│   ├── Nhóm Bán hàng A
│   └── Nhóm Bán hàng B
├── Phòng Kỹ thuật
│   ├── Nhóm Phát triển
│   └── Nhóm QA
└── Phòng Hành chính
```

---

## 2️⃣ QUẢN LÝ BÁN HÀNG

### 2.1. Quản lý Sản phẩm (Product Management)
**Route**: `/sale/product-management`

**Chức năng**:
- ✅ CRUD sản phẩm
- ✅ Quản lý biến thể (Variants) - Size, Màu sắc, v.v.
- ✅ Danh mục sản phẩm (Categories)
- ✅ Mã vạch (Barcode)
- ✅ Hình ảnh sản phẩm
- ✅ Tồn kho theo sản phẩm
- ✅ Import/Export
- ✅ Lọc theo loại, danh mục, trạng thái

**Thông tin sản phẩm**:
- Mã sản phẩm (SKU)
- Tên sản phẩm
- Loại sản phẩm (Product Type)
  - Sản phẩm đơn
  - Sản phẩm combo
  - Dịch vụ
- Danh mục
- Đơn vị tính
- Giá bán
- Giá nhập
- Barcode
- Mô tả
- Hình ảnh
- Trạng thái (Đang bán, Ngưng bán, Hết hàng)

**Biến thể sản phẩm**:
- Thuộc tính (Size, Color, v.v.)
- SKU riêng
- Giá riêng
- Barcode riêng
- Tồn kho riêng

**API**:
- `/products` - CRUD
- `/products/for-select` - Lấy danh sách cho dropdown
- `/product-variants` - Quản lý biến thể

---

### 2.2. Bảng giá và Chiết khấu (Price & Discount Management)
**Route**: `/sale/price-and-discount-management`

**2.2.1. Bảng giá (Price List)**

**Chức năng**:
- ✅ Tạo nhiều bảng giá
- ✅ Giá theo nhóm khách hàng
- ✅ Giá theo thời gian
- ✅ Giá theo kênh bán (Online, Offline, POS)
- ✅ Áp dụng linh hoạt

**Thông tin**:
- Tên bảng giá
- Sản phẩm/Biến thể
- Giá bán
- Thời gian áp dụng (Từ - Đến)
- Kênh áp dụng
- Nhóm khách hàng
- Trạng thái

**2.2.2. Chiết khấu (Discount)**

**Loại chiết khấu**:
- Giảm giá theo % (Percentage)
- Giảm giá cố định (Fixed Amount)
- Giảm giá theo số lượng (Quantity Discount)
- Mua X tặng Y (Buy X Get Y)

**Điều kiện**:
- Giá trị đơn hàng tối thiểu
- Số lượng sản phẩm
- Sản phẩm cụ thể
- Nhóm khách hàng
- Thời gian áp dụng

**API**:
- `/product-price` - Bảng giá
- `/discount` - Chiết khấu

---

### 2.3. Quản lý Đơn hàng (Order Management)
**Route**: `/sale/order-management`

**Chức năng**:
- ✅ Tạo đơn hàng mới
- ✅ Xem danh sách đơn hàng
- ✅ Chi tiết đơn hàng
- ✅ Cập nhật trạng thái
- ✅ Xuất hóa đơn
- ✅ Tìm kiếm và lọc
- ✅ Thống kê tổng quan

**Thông tin đơn hàng**:
- Mã đơn hàng
- Khách hàng
- Ngày đặt hàng
- Tổng tiền
- Giảm giá
- Thành tiền
- Phương thức thanh toán
- Trạng thái đơn hàng
- Nhân viên xử lý

**Trạng thái đơn hàng**:
1. **Chờ xác nhận** (Pending)
2. **Đã xác nhận** (Confirmed)
3. **Đang xử lý** (Processing)
4. **Đang giao** (Shipping)
5. **Hoàn thành** (Completed)
6. **Đã hủy** (Cancelled)
7. **Hoàn trả** (Returned)

**Chi tiết đơn hàng**:
- Danh sách sản phẩm
- Số lượng
- Đơn giá
- Giảm giá từng sản phẩm
- Thành tiền

**Thống kê**:
- Tổng đơn hàng tháng
- Doanh thu tháng
- Đơn hàng theo trạng thái

**API**:
- `/orders` - CRUD
- `/orders/{customerId}` - Đơn hàng của khách
- `/orders/order-detail/{orderId}` - Chi tiết
- `/orders/summary/current-month` - Thống kê

---

### 2.4. Quản lý Khuyến mãi (Promotion Management)
**Route**: `/sale/promotion-management`

**Chức năng**:
- ✅ CRUD chương trình khuyến mãi
- ✅ Nhiều loại khuyến mãi
- ✅ Áp dụng linh hoạt
- ✅ Lọc theo loại, kênh, trạng thái

**Loại khuyến mãi** (Promotion Type):
1. **Giảm giá sản phẩm** (Product Discount)
2. **Giảm giá đơn hàng** (Order Discount)
3. **Tặng quà** (Gift)
4. **Mua X tặng Y** (Buy X Get Y)
5. **Giảm giá combo** (Bundle Discount)
6. **Flash Sale**
7. **Voucher**

**Kênh áp dụng** (Sales Channel):
- Online
- Offline (Cửa hàng)
- POS
- Tất cả

**Điều kiện**:
- Sản phẩm cụ thể
- Danh mục sản phẩm
- Giá trị đơn hàng tối thiểu
- Số lượng tối thiểu
- Nhóm khách hàng
- Thời gian: Từ ngày - Đến ngày
- Giới hạn số lần sử dụng

**Thông tin khuyến mãi**:
- Tên chương trình
- Mã khuyến mãi (Code)
- Loại khuyến mãi
- Giá trị giảm (% hoặc số tiền)
- Ngày bắt đầu
- Ngày kết thúc
- Kênh áp dụng
- Mô tả
- Trạng thái (Sắp diễn ra, Đang diễn ra, Đã kết thúc)

**API**:
- `/promotion` - CRUD
- `/promotion/product/{productId}` - Khuyến mãi của sản phẩm
- `/promotion/{id}` - Update status (PATCH)

---

### 2.5. Quản lý Khách hàng (Customer Management)
**Route**: `/sale/customer-management`

**Chức năng**:
- ✅ CRUD khách hàng
- ✅ Nhóm khách hàng (Customer Group)
- ✅ Lịch sử mua hàng
- ✅ Công nợ
- ✅ Điểm tích lũy

**Thông tin khách hàng**:
- Mã khách hàng
- Tên khách hàng
- Số điện thoại
- Email
- Địa chỉ
- Nhóm khách hàng
- Điểm tích lũy
- Tổng mua hàng
- Công nợ

---

## 3️⃣ QUẢN LÝ KHO

### 3.1. Quản lý Kho (Warehouse Management)
**Route**: `/inventory/warehouse-management`

**Chức năng**:
- ✅ CRUD kho
- ✅ Quản lý vị trí kho
- ✅ Theo dõi tồn kho
- ✅ Báo cáo tồn kho

**Thông tin kho**:
- Mã kho
- Tên kho
- Địa điểm
- Người quản lý
- Loại kho
- Trạng thái

---

### 3.2. Nhập kho (Warehouse Import)
**Route**: `/inventory/warehouse-import-export-management`

**Chức năng nhập kho**:
- ✅ Tạo phiếu nhập kho
- ✅ Nhập từ nhà cung cấp
- ✅ Quản lý chi tiết sản phẩm nhập
- ✅ Theo dõi thanh toán
- ✅ Lọc theo nhà cung cấp, trạng thái, thời gian

**Thông tin phiếu nhập**:
- Mã phiếu nhập
- Ngày nhập
- Nhà cung cấp
- Kho đích
- Nhân viên nhập
- Tổng tiền
- Trạng thái phiếu (Draft, Confirmed, Completed, Cancelled)
- Trạng thái thanh toán (Unpaid, Partial, Paid)

**Chi tiết nhập kho**:
- Sản phẩm
- Số lượng
- Đơn giá nhập
- Thành tiền
- Ghi chú

**API**: `/warehouse-import-vouchers/*`

---

### 3.3. Xuất kho (Warehouse Export)
**Route**: `/inventory/warehouse-import-export-management`

**Chức năng xuất kho**:
- ✅ Tạo phiếu xuất kho
- ✅ Xuất cho đơn hàng
- ✅ Xuất chuyển kho
- ✅ Xuất hủy/mất hàng
- ✅ Quản lý chi tiết sản phẩm xuất

**Thông tin phiếu xuất**:
- Mã phiếu xuất
- Ngày xuất
- Kho xuất
- Loại xuất (Bán hàng, Chuyển kho, Hủy)
- Nhân viên xuất
- Ghi chú
- Trạng thái

**API**: `/warehouse-export-vouchers/*`

---

### 3.4. Quản lý Nhà cung cấp (Supplier Management)
**Route**: `/inventory/supplier-management`

**Chức năng**:
- ✅ CRUD nhà cung cấp
- ✅ Lịch sử nhập hàng
- ✅ Công nợ
- ✅ Đánh giá nhà cung cấp

**Thông tin**:
- Mã NCC
- Tên NCC
- Địa chỉ
- Số điện thoại
- Email
- Mã số thuế
- Người liên hệ
- Công nợ
- Trạng thái

---

### 3.5. Kiểm kê kho (Inventory Check)

**Chức năng**:
- ✅ Tạo phiếu kiểm kê
- ✅ So sánh số liệu thực tế vs hệ thống
- ✅ Điều chỉnh chênh lệch
- ✅ Báo cáo kiểm kê

**Quy trình**:
1. Tạo phiếu kiểm kê
2. Nhập số liệu thực tế
3. Hệ thống tính chênh lệch
4. Phê duyệt
5. Điều chỉnh tồn kho

---

## 4️⃣ MÁY POS (POINT OF SALE)

### 4.1. Tổng quan POS
**Route**: `/pos`

**Mục đích**: Hệ thống bán hàng tại quầy (điểm bán lẻ)

**Đặc điểm**:
- ⚡ Giao diện tối ưu cho bán hàng nhanh
- 📱 Responsive (Tablet, Desktop)
- 🔌 Offline mode support
- 🖨️ In hóa đơn tự động
- 💰 Quản lý ca làm việc

---

### 4.2. Quản lý Ca làm việc (POS Session)

**Chức năng**:
- ✅ Mở ca (Open Shift)
- ✅ Đóng ca (Close Shift)
- ✅ Rút tiền giữa ca (Cash Drop)
- ✅ Quản lý tiền đầu ca/cuối ca
- ✅ Đối soát tiền mặt

**Thông tin ca**:
- Mã ca
- Máy POS
- Nhân viên
- Thời gian mở ca
- Thời gian đóng ca
- Tiền đầu ca (Opening Balance)
- Tiền cuối ca (Closing Balance)
- Tổng doanh thu
- Chênh lệch (nếu có)

**Quy trình**:
1. **Mở ca**: Nhân viên mở ca, nhập tiền đầu ca
2. **Bán hàng**: Thực hiện các đơn hàng trong ca
3. **Rút tiền**: Nếu cần, rút tiền giữa ca (Cash Drop)
4. **Đóng ca**: Kết thúc ca, đối soát tiền, nhập tiền cuối ca
5. **Báo cáo**: Hệ thống tạo báo cáo ca

**API**: `/pos-session/*`

---

### 4.3. Bán hàng tại quầy (POS Orders)

**Giao diện POS**:
```
┌─────────────────────────────────────────┐
│  DANH SÁCH SẢN PHẨM    │   GIỎ HÀNG    │
│  [Tìm kiếm sản phẩm]   │               │
│                         │  Product 1    │
│  [Product A] [+]        │  x2  100,000₫ │
│  [Product B] [+]        │               │
│  [Product C] [+]        │  Product 2    │
│                         │  x1   50,000₫ │
│  [Barcode Scanner]      │               │
│                         │  ----------- │
│                         │  Tổng: 150k   │
│                         │  [Thanh toán] │
└─────────────────────────────────────────┘
```

**Chức năng bán hàng**:
- ✅ Tìm kiếm sản phẩm (tên, SKU)
- ✅ Quét mã vạch (Barcode Scanner)
- ✅ Thêm sản phẩm vào giỏ
- ✅ Điều chỉnh số lượng
- ✅ Áp dụng giảm giá/khuyến mãi
- ✅ Tính tổng tiền
- ✅ Thanh toán đa phương thức
- ✅ In hóa đơn

**Phương thức thanh toán**:
- 💵 Tiền mặt (Cash)
- 💳 Thẻ (Card)
- 📱 Chuyển khoản (Transfer)
- 🪙 Kết hợp (Mixed)

**Quy trình bán hàng**:
1. Tìm/Quét sản phẩm
2. Thêm vào giỏ
3. Điều chỉnh số lượng (nếu cần)
4. Áp dụng khuyến mãi (nếu có)
5. Chọn khách hàng (tùy chọn)
6. Chọn phương thức thanh toán
7. Thanh toán
8. In hóa đơn
9. Giao hàng cho khách

**API**: `/pos-orders/*`

---

### 4.4. Tính năng nâng cao

**4.4.1. Giữ đơn hàng (Hold Order)**
- Tạm giữ đơn hàng chưa hoàn tất
- Tiếp tục xử lý sau
- Quản lý nhiều đơn cùng lúc

**4.4.2. Trả hàng (Return)**
- Trả hàng từ hóa đơn cũ
- Hoàn tiền
- Điều chỉnh tồn kho

**4.4.3. In hóa đơn**
- In tự động sau thanh toán
- In lại hóa đơn
- Định dạng hóa đơn tùy chỉnh

**4.4.4. Offline Mode**
- Hoạt động khi mất mạng
- Đồng bộ khi có kết nối
- Lưu dữ liệu local

**4.4.5. Báo cáo POS**
- Doanh thu theo ca
- Doanh thu theo nhân viên
- Doanh thu theo sản phẩm
- Top sản phẩm bán chạy

---

### 4.5. Cấu hình POS

**Cài đặt máy POS**:
- Tên máy POS
- Kho mặc định
- Máy in
- Màn hình khách hàng (Customer Display)
- Ngăn kéo tiền (Cash Drawer)

**Cấu hình nghiệp vụ**:
- Cho phép giảm giá
- Cho phép trả hàng
- Tự động in hóa đơn
- Bắt buộc chọn khách hàng
- Kiểm tra tồn kho

---

## 📊 TỔNG KẾT

### Công nghệ sử dụng
- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **State Management**: Redux Toolkit + RTK Query
- **UI**: Shadcn/ui + Tailwind CSS
- **Form**: React Hook Form + Zod
- **Table**: TanStack Table
- **Icons**: Tabler Icons, Lucide Icons

### Kiến trúc
- **Frontend**: React Server Components + Client Components
- **API**: RESTful API
- **Caching**: RTK Query Cache
- **Validation**: Client-side (Zod) + Server-side

### Tính năng chung
- ✅ Authentication & Authorization (RBAC)
- ✅ Import/Export Excel
- ✅ Tìm kiếm và lọc nâng cao
- ✅ Phân trang
- ✅ Sắp xếp
- ✅ Responsive design
- ✅ Dark/Light mode
- ✅ Toast notifications
- ✅ Loading states
- ✅ Error handling

---

**Ngày tạo báo cáo**: 11/03/2026  
**Phiên bản**: 1.0.0  
**Dự án**: PHF UI Web
