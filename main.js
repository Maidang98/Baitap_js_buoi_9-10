// Thu gọn SIDEBAR =====
const toggleBtn = document.getElementById("toggleSidebar");
const sidebar = document.getElementById("sidebar");

toggleBtn.onclick = function () {
  sidebar.classList.toggle("collapsed");
};

// ===== DOM - Lấy dữ liệu người dùng nhập=====
const tknv = document.getElementById("tbTKNV");
const hoTen = document.getElementById("tbTen");
const email = document.getElementById("tbEmail");
const password = document.getElementById("tbMatKhau");
const datepicker = document.getElementById("tbNgay");
const luongCB = document.getElementById("tbLuongCB");
const chucvu = document.getElementById("tbChucVu");
const gioLam = document.getElementById("tbGiolam");

const btnThemNV = document.getElementById("btnThemNV");
const btnCapNhat = document.getElementById("btnCapNhat");
const tableDanhSach = document.getElementById("tableDanhSach");

// ===== DATEPICKER - Chọn ngày làm =====
const fp = flatpickr("#tbNgay", {
  dateFormat: "d/m/Y"
});

// ===== DATA - Lưu danh sách nhân viên=====
let danhSachNhanVien = [];
let indexEdit = -1;

// ===== CLASS - Tạo đối tượng nhân viên=====

// Truyền dữ liệu vào
class NhanVien {
  constructor(tk, ten, email, mk, ngay, luong, chucvu, gio) {
    this.taiKhoan = tk;
    this.hoTen = ten;
    this.email = email;
    this.matKhau = mk;
    this.ngayLam = ngay;
    this.luongCB = luong;
    this.chucVu = chucvu;
    this.gioLam = gio;
  }
// Tính tổng lương theo chức vụ
  tinhLuong() {
    if (this.chucVu === "Sếp") return this.luongCB * 3;
    if (this.chucVu === "Trưởng phòng") return this.luongCB * 2;
    return this.luongCB;
  }
// Xếp loại theo giờ làm
  xepLoai() {
    if (this.gioLam >= 192) return "Xuất sắc";
    if (this.gioLam >= 176) return "Giỏi";
    if (this.gioLam >= 160) return "Khá";
    return "Trung bình";
  }
}

// ===== RESET - Reset form sau khi thêm / đóng modal=====
function resetForm() {
  tknv.value = "";
  hoTen.value = "";
  email.value = "";
  password.value = "";
  luongCB.value = "";
  chucvu.value = "Chọn chức vụ";
  gioLam.value = "";
  fp.clear();

  tknv.disabled = false;

  document.querySelectorAll(".text-danger").forEach(e => e.innerText = "");
}

// ===== Pop-up MODAL =====
//Khi mở modal → hiện form điền
// Khi đóng modal → reset lại toàn bộ form
const myModal = document.getElementById("myModal");

myModal.addEventListener("show.bs.modal", () => {
  if (indexEdit === -1) {
    resetForm();
    btnThemNV.style.display = "inline-block";
    btnCapNhat.style.display = "none";
  }
});

myModal.addEventListener("hidden.bs.modal", () => {
  resetForm();
  indexEdit = -1;
});

// ===== VALIDATION =====
// Kiểm tra dữ liệu hợp lệ
function kiemTra() {
  let valid = true;

  document.querySelectorAll(".text-danger").forEach(e => e.innerText = "");

  // tài khoản: tối đa 4 - 6 ký số, không để trống
  if (tknv.value.trim() === "") {
    document.getElementById("tbTKNV_error").innerText = "Không được để trống";
    valid = false;
  } else if (!/^\d{4,6}$/.test(tknv.value)) {
    document.getElementById("tbTKNV_error").innerText = "4-6 số";
    valid = false;
  }

  // tên: chỉ chứa chữ cái (kể cả tiếng Việt có dấu) và khoảng trắng, không để trống
  if (hoTen.value.trim() === "") {
    document.getElementById("tbTen_error").innerText = "Không được để trống";
    valid = false;
  } else if (!/^[A-Za-zÀ-ỹ\s]+$/.test(hoTen.value)) {
    document.getElementById("tbTen_error").innerText = "Tên không hợp lệ";
    valid = false;
  }

  // email: đúng định dạng cơ bản (có @ và .), không chứa khoảng trắng
  if (email.value.trim() === "") {
    document.getElementById("tbEmail_error").innerText = "Không được để trống";
    valid = false;
  } else if (!/^\S+@\S+\.\S+$/.test(email.value)) {
    document.getElementById("tbEmail_error").innerText = "Email không hợp lệ";
    valid = false;
  }

  // mật khẩu: 6-10 ký tự, chứa ít nhất 1 số, 1 chữ in hoa, 1 ký tự đặc biệt
  if (password.value.trim() === "") {
    document.getElementById("tbMatKhau_error").innerText = "Không được để trống";
    valid = false;
  } else if (!/^(?=.*\d)(?=.*[A-Z])(?=.*[\W_]).{6,10}$/.test(password.value)) {
    document.getElementById("tbMatKhau_error").innerText =
      "6-10 ký tự, có số, chữ hoa, ký tự đặc biệt";
    valid = false;
  }

  // ngày: không để trống, định dạng dd/mm/yyyy
  if (datepicker.value.trim() === "") {
    document.getElementById("tbNgay_error").innerText = "Chọn ngày";
    valid = false;
  }

  // lương: phải là số từ 1.000.000 đến 20.000.000, không để trống
  const luong = +luongCB.value;
  if (luongCB.value.trim() === "") {
    document.getElementById("tbLuongCB_error").innerText = "Không được để trống";
    valid = false;
  } else if (isNaN(luong) || luong < 1000000 || luong > 20000000) {
    document.getElementById("tbLuongCB_error").innerText = "1tr - 20tr";
    valid = false;
  }

  // chức vụ: phải chọn (Sếp / Trưởng phòng / Nhân viên)
  if (chucvu.value === "Chọn chức vụ") {
    document.getElementById("tbChucVu_error").innerText = "Chọn chức vụ";
    valid = false;
  }

  // giờ làm: 80 - 200 giờ, không để trống
  const gio = +gioLam.value;
  if (gioLam.value.trim() === "") {
    document.getElementById("tbGiolam_error").innerText = "Không được để trống";
    valid = false;
  } else if (isNaN(gio) || gio < 80 || gio > 200) {
    document.getElementById("tbGiolam_error").innerText = "80 - 200 giờ";
    valid = false;
  }

  return valid;
}

// ===== RENDER - Hiển thị danh sách nhân viên ra table=====
function renderTable(arr) {
  let html = "";

  arr.forEach((nv, index) => {
    html += `
      <tr>
        <td>${nv.taiKhoan}</td>
        <td>${nv.hoTen}</td>
        <td>${nv.email}</td>
        <td>${nv.ngayLam}</td>
        <td>${nv.chucVu}</td>
        <td>${nv.tinhLuong().toLocaleString('vi-VN')} đ</td>
        <td>${nv.xepLoai()}</td>
        <td>
          <button class="btn btn-danger btn-sm" onclick="xoaNV(${index})">Xóa</button>
          <button class="btn btn-warning btn-sm" onclick="suaNV(${index})">Sửa</button>
        </td>
      </tr>
    `;
  });

  tableDanhSach.innerHTML = html;
}

// ===== THÊM nhân viên=====
btnThemNV.onclick = () => {
  if (!kiemTra()) return;

  const nv = new NhanVien(
    tknv.value,
    hoTen.value,
    email.value,
    password.value,
    datepicker.value,
    +luongCB.value,
    chucvu.value,
    +gioLam.value
  );

  danhSachNhanVien.push(nv);
  renderTable(danhSachNhanVien);

  bootstrap.Modal.getInstance(myModal).hide();
};

// ===== XOÁ nhân viên=====
function xoaNV(index) {
  if (confirm("Bạn chắc chắn muốn xoá?")) {
    danhSachNhanVien.splice(index, 1);
    renderTable(danhSachNhanVien);
  }
}

// ===== SỬA dữ liệu nhân viên=====
function suaNV(index) {
  const nv = danhSachNhanVien[index];
  indexEdit = index;

  tknv.value = nv.taiKhoan;
  hoTen.value = nv.hoTen;
  email.value = nv.email;
  password.value = nv.matKhau;
  luongCB.value = nv.luongCB;
  chucvu.value = nv.chucVu;
  gioLam.value = nv.gioLam;

  fp.setDate(nv.ngayLam);

  tknv.disabled = true;

  btnThemNV.style.display = "none";
  btnCapNhat.style.display = "inline-block";

  bootstrap.Modal.getOrCreateInstance(myModal).show();
}

// ===== UPDATE nhân viên=====
btnCapNhat.onclick = () => {
  if (!kiemTra()) return;

  const nv = new NhanVien(
    tknv.value,
    hoTen.value,
    email.value,
    password.value,
    datepicker.value,
    +luongCB.value,
    chucvu.value,
    +gioLam.value
  );

  danhSachNhanVien[indexEdit] = nv;
  renderTable(danhSachNhanVien);

  indexEdit = -1;

  bootstrap.Modal.getInstance(myModal).hide();
};

// ===== SEARCH: Tìm kiếm theo xếp loại=====
document.getElementById("searchName").oninput = function () {
  const keyword = this.value.toLowerCase();

  const filtered = danhSachNhanVien.filter(nv =>
    nv.xepLoai().toLowerCase().includes(keyword)
  );

  renderTable(filtered);
};