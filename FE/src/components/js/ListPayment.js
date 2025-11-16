import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaBell, FaUserCircle, FaSearch, FaEye, FaEdit, FaTrash } from "react-icons/fa";
import "../css/ListPayment.css";

import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

function ListPayment() {
    const navigate = useNavigate();
    const [selectedRow, setSelectedRow] = useState(null);
    const [mode, setMode] = useState(null);
    const [ledger, setLedger] = useState([]);
    const [filteredLedger, setFilteredLedger] = useState([]);
    const [selectedYear, setSelectedYear] = useState("");
    const [selectedMonth, setSelectedMonth] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [rows, setRows] = useState([]);

    useEffect(() => {
        fetch ("http://localhost:5000/api/so-cai")
            .then((res) => res.json())
            .then((data) => {
                const filtered = data.filter((row) =>
                    row.dien_giai?.toLowerCase().includes("chi")
                );
                setLedger(filtered);
                setFilteredLedger(filtered);
            })
            .catch((err) => console.error("Lỗi tải dữ liệu sổ cái", err));
    }, []);

    //Ham tinh tong cot No
    const calculateTotalDebit = () => {
        return filteredLedger.reduce((total, row) => {
            return total + (parseFloat(row.no) || 0);
        }, 0);
    };

    //Ham tinh tong cot Co
    const calculateTotalCredit = () => {
        return filteredLedger.reduce((total, row) => {
            return total + (parseFloat(row.co) || 0);
        }, 0);
    };

    const handleRowClick = (id) => {
        setSelectedRow(selectedRow === id ? null : id);
        setMode(null);
    };

    const handleView = (id) => {
        setSelectedRow(id);
        setMode("view");
    };

    const handleEdit = (id) => {
        setSelectedRow(id);
        setMode("edit");
    };

    const handleDelete = (id) => {
        if (window.confirm("Bạn có chắc muốn xóa chứng từ này không?")){
            alert(`Đã xóa chứng từ ID: ${id}`);
            setSelectedRow(null);
            setMode(null);
        }
    };

    const handleNotificationClick = () => {
        alert("Bạn có thông báo mới");
    };
    
    const handleAvatarClick = () => {
        alert("Xem thông tin người dùng");
    };

    const handleFilter = () => {
        if (!selectedYear && !selectedMonth) {
            setFilteredLedger(ledger);
            return;
        }

        const filtered = ledger.filter((row) => {
            const date = new Date(row.ngay_hach_toan);
            const year = date.getFullYear();
            const month = date.getMonth() + 1;
            const matchYear = selectedYear ? year === parseInt(selectedYear) : true;
            const matchMonth = selectedMonth ? month === parseInt(selectedMonth) : true;

            return matchYear && matchMonth;
        });

        setFilteredLedger(filtered);
    }

    const handleExportExcel = () => {
        if (!ledger || ledger.length === 0) {
            alert("Không có dữ liệu");
            return;
        }

        //chuyen du lieu sang dinh dang excel
        const worksheet = XLSX.utils.json_to_sheet(
            ledger.map((row) => ({
                "Ngày hạch toán": new Date(row.ngay_hach_toan).toLocaleDateString("vi-VN"),
                "Số chứng từ": row.so_chung_tu,
                "Diễn giải": row.dien_giai,
                "Số tham chiếu": row.so_tham_chieu,
                "Trạng thái": row.trang_thai,
                "Số tài khoản": row.so_hieu_tai_khoan,
                "Tên tài khoản": row.ten_tai_khoan,
                "Nợ": row.no,
                "Có": row.co,
            }))
        );

        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "SoCai");

        const excelBuffer = XLSX.write(workbook, {bookType: "xlsx", type: "array"});
        const blob = new Blob([excelBuffer], {type: "application/octet-stream"});
        saveAs(blob, `SoCai_${new Date().toLocaleDateString("vi-VN")}.xlsx`);
    };

    //Ham loc du lieu
    const searchFilteredData = filteredLedger.filter((r) => {
        if (!searchTerm) return true;
        const searchLower = searchTerm.toLowerCase();
    
        // Tìm kiếm theo các trường
        const matchNgayHachToan = new Date(r.ngay_hach_toan).toLocaleDateString("vi-VN").includes(searchLower);
        const matchSoChungTu = r.so_chung_tu?.toLowerCase().includes(searchLower);
        const matchDienGiai = r.dien_giai?.toLowerCase().includes(searchLower);
        const matchSoThamChieu = r.so_tham_chieu?.toLowerCase().includes(searchLower);
        const matchTrangThai = r.trang_thai?.toLowerCase().includes(searchLower);
        const matchSoTaiKhoan = r.so_hieu_tai_khoan?.toLowerCase().includes(searchLower);
        const matchTenTaiKhoan= r.ten_tai_khoan?.toLowerCase().includes(searchLower);
    
        return matchNgayHachToan || matchSoChungTu || 
            matchDienGiai || matchSoThamChieu || matchTrangThai || matchSoTaiKhoan || matchTenTaiKhoan;
    });

    const years = Array.from(
        new Set (ledger.map((row) => new Date(row.ngay_hach_toan).getFullYear()))
    ).sort((a, b) => b - a);

    return (
        <div className="document-list">
            <header className="header">
                <h3 className="title">Sổ nhật kí chi tiền</h3>
                <div className="search-container">
                    <button className="back-btn" onClick={() => navigate("/dashboard")}>Quay lại</button>
                    <div className="search-wrapper">
                        {/* <span className="search-icon">🔍</span> */}
                        <FaSearch className="search-icon" style={{color: "#555", fontSize: "16px"}}/>
                        <input className="search-bar" type="text" placeholder="Tìm kiếm theo ngày, số chứng từ, diễn giải,..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}/>
                    </div>
                    <button className="save-btn" onClick={() => navigate("/dashboard")}>
                        Lưu
                    </button>
                    <button className="export-btn" onClick={handleExportExcel}>Xuất Excel</button>
                </div>
                <div className="icons">
                    {/* <i className="icon">🔔</i>
                    <i className="icon">👤</i> */}
                    <button className="icon-button notify" onClick={handleNotificationClick} title="Thông báo"><FaBell/></button>
                    <button className="icon-button avatar" onClick={handleAvatarClick} title="Tài khoản"><FaUserCircle/></button>
                </div>
            </header>

            <div className="main">
                <div className="content">
                    <section className="list-section">
                        <table>
                            <thead>
                                <tr>
                                    <th>Ngày hạch toán</th>
                                    <th>Số chứng từ</th>
                                    <th>Diễn giải</th>
                                    <th>Số tham chiếu</th>
                                    <th>Trạng thái</th>
                                    <th>Số tài khoản</th>
                                    <th>Tên tài khoản</th>
                                    <th>Nợ</th>
                                    <th>Có</th>
                                </tr>
                            </thead>
                            {/* <tbody>
                                {filteredLedger.length > 0 ? (
                                    <>
                                        {filteredLedger.map((row, index) => (
                                            <tr key={index}>
                                                <td>{new Date(row.ngay_hach_toan).toLocaleDateString("vi-VN")}</td>
                                                <td>{row.so_chung_tu}</td>
                                                <td>{row.dien_giai}</td>
                                                <td>{row.so_tham_chieu}</td>
                                                <td>{row.trang_thai}</td>
                                                <td>{row.so_hieu_tai_khoan}</td>
                                                <td>{row.ten_tai_khoan}</td>
                                                <td>{parseFloat(row.no || 0).toLocaleString("vi-VN")}đ</td>
                                                <td>{parseFloat(row.co || 0).toLocaleString("vi-VN")}đ</td>
                                            </tr>
                                        ))}
                                  
                                        <tr style={{fontWeight: "bold", backgroundColor: "#f0f0f0"}}>
                                            <td colSpan="7" style={{textAlign: "right", paddingRight: "10px"}}>
                                                TỔNG CỘNG:
                                            </td>
                                            <td>{calculateTotalDebit().toLocaleString("vi-VN")}đ</td>
                                            <td>{calculateTotalCredit().toLocaleString("vi-VN")}đ</td>
                                        </tr>
                                    </>
                                ) : (
                                    <tr>
                                        <td colSpan="9">Không có dữ liệu phù hợp</td>
                                    </tr>
                                )}
                            </tbody> */}
                            <tbody>
                                {/* ✅ Hiển thị dữ liệu đã được lọc theo tìm kiếm */}
                                {searchFilteredData.length > 0 ? (
                                    <>
                                        {searchFilteredData.map((row, index) => (
                                            <tr key={index}>
                                                <td>{new Date(row.ngay_hach_toan).toLocaleDateString("vi-VN")}</td>
                                                <td>{row.so_chung_tu}</td>
                                                <td>{row.dien_giai}</td>
                                                <td>{row.so_tham_chieu}</td>
                                                <td>{row.trang_thai}</td>
                                                <td>{row.so_hieu_tai_khoan}</td>
                                                <td>{row.ten_tai_khoan}</td>
                                                <td>{parseFloat(row.no || 0).toLocaleString("vi-VN")}đ</td>
                                                <td>{parseFloat(row.co || 0).toLocaleString("vi-VN")}đ</td>
                                            </tr>
                                        ))}
                                        {/* ✅ Dòng tổng cộng */}
                                        <tr style={{fontWeight: "bold", backgroundColor: "#f0f0f0"}}>
                                            <td colSpan="7" style={{textAlign: "right", paddingRight: "10px"}}>
                                                TỔNG CỘNG:
                                            </td>
                                            <td>{calculateTotalDebit().toLocaleString("vi-VN")}đ</td>
                                            <td>{calculateTotalCredit().toLocaleString("vi-VN")}đ</td>
                                        </tr>
                                    </>
                                ) : (
                                    <tr>
                                        <td colSpan="9" style={{textAlign: "center", padding: "20px"}}>
                                            Không tìm thấy kết quả phù hợp
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </section>
                </div>
            </div>
        </div>
    );
}

export default ListPayment;