import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {FaBell, FaUserCircle, FaSearch, FaEye, FaEdit, FaTrash } from "react-icons/fa"
import "../css/Dashboard.css";
import Debt from "./Debt"; // ✅ import giao diện Công nợ
import UserInfo from "./UserInfo";
import AccessManagement from "./AccessManagement";
import CustomerList from "./CustomerList";
import CompanyList from "./CompanyList";
import AccountList from "./AccountList";
import Purchase from "./Purchase";
import Sell from "./Sell";
import BalanceSheet from "../reports/BalanceSheet";


const METABASE_PUBLIC_URLS = {
    1: "http://localhost:3001/public/dashboard/3f2a4190-4fae-4e69-adea-ccc6fa8fec1d",
    2: "http://localhost:3001/public/dashboard/7dde374c-9fd4-4aeb-9f7c-fe471a460dfe",
    3: "http://localhost:3001/public/dashboard/881f9681-92c1-48da-9c00-a9a0e3c8f62f",
    4: "http://localhost:3001/public/dashboard/093a6033-a0f0-474f-a585-8f5668196cd9",
};

function Dashboard() {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState("chungtu"); // ✅ tab mặc định là "chứng từ"
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [rows, setRows] = useState([]);
    const [selectedJournal, setSelectedJournal] = useState(null);
    const [journal, setJournal] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [url, setUrl] = useState("");
    const [reportView, setReportView] = useState("bieudo");

    const [selectedReport, setSelectedReport] = useState(null);


    //Lay danh sach trong bang invoice
    useEffect(() => {
        const fetchInvoice = async () => {
            try {
                const res = await fetch("http://localhost:5000/api/journal_entries");
                const data = await res.json();
                setRows(data);
            } catch (err){
                console.error("Lỗi khi tải invoices", err);
            }
        };
        fetchInvoice();
    }, []);

    //Click vao 1 dong trong bang invoice
    const handleRowClick = async (journal_entry_id) => {
        try {
            const res = await fetch(`http://localhost:5000/api/journal_entries/${journal_entry_id}/details`);
            if (!res.ok) throw new Error("Không tìm thấy chi tiết chứng từ");
            const data = await res.json();
            setSelectedJournal(data);
        } catch (err){
            console.error("Lỗi khi tải chi tiết chứng từ", err);
            setSelectedJournal(null);
        }
    };

    // 👉 Thêm 3 hàm xử lý vào trong component Dashboard
    const handleView = async (journal_entry_id) => {
        try {
            const res = await fetch(`http://localhost:5000/api/journal_entries/${journal_entry_id}/details`);
            if (!res.ok) throw new Error("Không tìm thấy chi tiết chứng từ");
            const data = await res.json();
            setSelectedJournal(data);
        } catch (err) {
            console.error("Lỗi khi xem chi tiết chứng từ:", err);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/");
    }

    const handleEdit = (journal_entry_id) => {
        // 👉 Có thể mở modal hoặc chuyển sang trang sửa
        navigate(`/edit-journal/${journal_entry_id}`);
    };

    const handleDelete = async (id) => {
        if (window.confirm("Bạn có chắc chắn muốn xóa chứng từ này không?")) {
            try {
                const res = await fetch(`http://localhost:5000/api/journal_entries/${id}`, {
                    method: "DELETE",
                });
                if (!res.ok) throw new Error("Xóa thất bại");

                // Cập nhật lại danh sách
                // setRows(rows.filter((r) => r.id !== journal_entry_id));
                setJournal((prev) => prev.filter((jor) => jor.id !== id));
                alert("Đã xóa chứng từ thành công!");
                // setSelectedJournal(null);
            } catch (err) {
                console.error("Lỗi khi xóa chứng từ:", err);
                alert("Không thể xóa chứng từ.");
            }
        }
    };

    //Ham loc du lieu
    const filteredRows = rows.filter((r) => {
        const searchLower = searchTerm.toLowerCase();
    
        // Tìm kiếm theo các trường
        const matchEntryNumber = r.entry_number?.toLowerCase().includes(searchLower);
        const matchDate = new Date(r.entry_date).toLocaleDateString("vi-VN").includes(searchLower);
        const matchReferenceNo = r.reference_no?.toLowerCase().includes(searchLower);
        const matchDescription = r.description?.toLowerCase().includes(searchLower);
        const matchReferenceType = r.reference_type?.toLowerCase().includes(searchLower);
        const matchStatus = r.status?.toLowerCase().includes(searchLower);
        const matchAmount = Number(r.total_amount).toLocaleString("vi-VN").includes(searchLower);
    
        return matchEntryNumber || matchDate || matchReferenceNo || 
            matchDescription || matchReferenceType || matchStatus || matchAmount;
    });


    // 👉 Giao diện CHỨNG TỪ tách ra thành hàm riêng cho gọn
    const renderChungTu = () => (
        <div className="content">
            <section className="detail-section">
                <div className="detail-header">
                    <h4>Danh sách chứng từ</h4>
                    <div className="search-container">
                        <div className="search-wrapper">
                            <FaSearch className="search-icon" style={{color: "#555", fontSize: "16px"}}/>
                            <input className="search-bar" type="text" placeholder="Tìm kiếm theo mã, ngày, số chứng từ, diễn giải, trạng thái,..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                        </div>
                    </div>
                    <div className="button-group">
                        <button className="add-row-btn" onClick={() => navigate("/add-receipt")}>Thêm phiếu thu</button>
                        <button className="add-row-btn" onClick={() => navigate("/add-voucher")}>Thêm phiếu chi</button>
                        <button className="list-btn" onClick={() => navigate("/list")}>Sổ nhật kí thu tiền</button>
                        <button className="list-btn" onClick={() => navigate("/list-payment")}>Sổ nhật kí chi tiền</button>
                    </div>
                </div>

                <table className="invoice-table">
                    <thead>
                        <tr>
                            <th>STT</th>
                            <th>ID</th>
                            <th>Mã chứng từ</th>
                            <th>Ngày lập chứng từ</th>
                            <th>Số chứng từ</th>
                            <th>Diễn giải</th>
                            <th>Tên chứng từ</th>
                            <th>Trạng thái</th>
                            <th>Số tiền</th>
                            <th>Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredRows.length > 0 ? (
                            filteredRows.map((r, index) => (
                                <tr key={r.id}>
                                    <td>{index + 1}</td>
                                    <td>{r.id}</td>
                                    <td>{r.entry_number}</td>
                                    <td>{new Date(r.entry_date).toLocaleDateString("vi-VN")}</td>
                                    <td>{r.reference_no}</td>
                                    <td>{r.description}</td>
                                    <td>{r.reference_type}</td>
                                    <td>{r.status}</td>
                                    <td>{Number(r.total_amount).toLocaleString("vi-VN")}đ</td>
                                    <td>
                                        <button
                                            className="action-btn view"
                                            title="Xem chi tiết"
                                            onClick={() => handleView(r.id)}
                                        >
                                            <FaEye />
                                        </button>
                                        <button
                                            className="action-btn edit"
                                            title="Chỉnh sửa"
                                            onClick={() => handleEdit(r.id)}
                                        >
                                            <FaEdit />
                                        </button>
                                        <button
                                            className="action-btn delete"
                                            title="Xóa chứng từ"
                                            onClick={() => handleDelete(r.id)}
                                        >
                                            <FaTrash />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="10" style={{textAlign: "center", padding: "20px"}}>
                                    Không tìm thấy kết quả phù hợp
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>

                {selectedJournal && (
                <div className="journal-details">
                    <h4>Chi tiết bút toán #{selectedJournal.journal_entry_id}</h4>

                    <div className="journal-meta">
                        <p><strong>Số bút toán:</strong> {selectedJournal.so_but_toan}</p>
                        <p><strong>Ngày chứng từ:</strong> {new Date(selectedJournal.ngay_chung_tu).toLocaleDateString()}</p>
                        <p><strong>Số chứng từ gốc:</strong> {selectedJournal.so_ct_goc}</p>
                        <p><strong>Loại nghiệp vụ:</strong> {selectedJournal.loai_nghiep_vu}</p>
                        <p><strong>Diễn giải:</strong> {selectedJournal.dien_giai}</p>
                        <p><strong>Trạng thái:</strong> {selectedJournal.trang_thai}</p>
                    </div>

                    <h5>➡ Thông tin chứng từ gốc (Invoice)</h5>
                    {selectedJournal.invoice_info ? (
                        <table className="sub-table">
                            <thead>
                                <tr>
                                    <th>Mã khách hàng</th>
                                    <th>Hạn thanh toán</th>
                                    <th>Tiền hàng</th>
                                    <th>Thuế</th>
                                    <th>Tổng cộng</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td>{selectedJournal.invoice_info.customer_id}</td>
                                    <td>{new Date(selectedJournal.invoice_info.due_date).toLocaleDateString()}</td>
                                    <td>{Number(selectedJournal.invoice_info.subtotal).toLocaleString()}đ</td>
                                    <td>{Number(selectedJournal.invoice_info.tax_amount).toLocaleString()}đ</td>
                                    <td>{Number(selectedJournal.invoice_info.total_amount).toLocaleString()}đ</td>
                                </tr>
                            </tbody>
                        </table>
                    ) : (
                        <p>Không có dữ liệu chứng từ gốc</p>
                    )}

                    <h5>➡ Chi tiết định khoản (Nợ/Có)</h5>
                    <table className="sub-table">
                        <thead>
                            <tr>
                                <th>Tài khoản</th>
                                <th>Diễn giải dòng</th>
                                <th>Nợ</th>
                                <th>Có</th>
                            </tr>
                        </thead>
                        <tbody>
                            {selectedJournal.lines.map((line, index) => (
                                <tr key={index}>
                                    <td>{line.account_id}</td>
                                    <td>{line.description}</td>
                                    <td>{Number(line.debit).toLocaleString()}đ</td>
                                    <td>{Number(line.credit).toLocaleString()}đ</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <h5>➡ Thông tin kiểm soát (Audit)</h5>
                    <div className="audit-info">
                        <p><strong>Người tạo:</strong> {selectedJournal.created_by?.name}</p>
                        <p><strong>Ngày tạo:</strong> {new Date(selectedJournal.created_at).toLocaleString()}</p>
                        <p><strong>Người ghi sổ:</strong> {selectedJournal.posted_by?.name}</p>
                        <p><strong>Ngày ghi sổ:</strong> {new Date(selectedJournal.posted_at).toLocaleString()}</p>
                    </div>
                </div>
                )}


            </section>
        </div>
    );

    const handleNotificationClick = () => {
        alert("Bạn có thông báo mới");
    };

    const [showUserMenu, setShowUserMenu] = useState(false);
    const [showUserInfo, setShowUserInfo] = useState(false);
    const [showAccessManagement, setShowAccessManagement] = useState(false);

    const handleAvatarClick = () => {
        setShowUserMenu((prev) => !prev);
    };

    const [dashboardId, setDashboardId] = useState(1);

    const loadMetabaseDashboard = async (id) => {
        setLoading(true);
        setError(null);
        const dashboardUrl = METABASE_PUBLIC_URLS[id];
        if (dashboardUrl) {
            setUrl(dashboardUrl);
        } else {
            setError("URL dashboard không hợp lệ");
        }
        setLoading(false);
    };

    //Chuyen tab bao cao
    useEffect(() => {
        if (activeTab === "baocao" && reportView === "bieudo"){
            loadMetabaseDashboard(dashboardId);
        } else {
            setUrl(" ");
        }
    }, [dashboardId, activeTab, reportView]);


    return (
        <div className="dashboard">
            <header className="header">
                <h3 className="title">Kế toán</h3>
                <div className="icons">
                    <button className="icon-button notify" onClick={handleNotificationClick} title="Thông báo"><FaBell/></button>
                    <button className="icon-button avatar" onClick={handleAvatarClick} title="Tài khoản"><FaUserCircle/></button>
                    {showUserMenu && (
                        <div className="user-menu">
                            <div className="user-menu-item" onClick={() => {
                                setShowUserInfo(true);
                                setShowUserMenu(false);
                            }}>Thông tin cá nhân</div>
                            <div className="user-menu-item" onClick={() => {
                                setShowAccessManagement(true);
                                setShowUserMenu(false);
                            }}>Quản lý truy cập</div>
                            <div className="user-menu-item" onClick={handleLogout}>Đăng xuất</div>
                        </div>
                    )}
                </div>
            </header>

            <div className="main">
                {/* === SIDEBAR MENU === */}
                {showUserInfo ? (
                    <UserInfo /> // ✅ Hiển thị giao diện thông tin cá nhân
                ) : showAccessManagement ? (
                    <AccessManagement/>
                ) : (
                    <>
                    <aside className="sidebar">
                        <button
                            className={activeTab === "muahang" ? "active" : ""}
                            onClick={() => setActiveTab("muahang")}
                        >
                            Mua hàng
                        </button>
                        <button
                            className={activeTab === "banhang" ? "active" : ""}
                            onClick={() => setActiveTab("banhang")}
                        >
                            Bán hàng
                        </button>
                        <button
                            className={activeTab === "chungtu" ? "active" : ""}
                            onClick={() => setActiveTab("chungtu")}
                        >
                            Phiếu thu/Phiếu chi
                        </button>

                        <button
                            className={activeTab === "congno" ? "active" : ""}
                            onClick={() => setActiveTab("congno")}
                        >
                            Công nợ
                        </button>

                        <button
                            className={activeTab === "baocao" ? "active" : ""}
                            onClick={() => setActiveTab("baocao")}
                        >
                            Báo cáo
                        </button>

                        <button
                            className={activeTab === "khachhang" ? "active" : ""}
                            onClick={() => setActiveTab("khachhang")}
                        >
                            Khách hàng
                        </button>
                        <button
                            className={activeTab === "nhacungcap" ? "active" : ""}
                            onClick={() => setActiveTab("nhacungcap")}
                        >
                            Nhà cung cấp
                        </button>
                        <button 
                            className={activeTab === "taikhoan" ? "active" : ""}
                            onClick={() => setActiveTab("taikhoan")}
                        >Tài khoản</button>
                    </aside>

                    {/* === NỘI DUNG CHÍNH === */}
                    {activeTab === "muahang" && (
                        <div className="content">
                            <Purchase/>
                        </div>
                    )}
                    {activeTab === "banhang" && (
                        <div className="content">
                            <Sell/>
                        </div>
                    )}
                    {activeTab === "chungtu" && renderChungTu()}
                    {activeTab === "congno" && <Debt />}
                    {activeTab === "baocao" && (
                        <div className="content">
                            <div className="report-tab-container">
                                <button
                                    className={reportView === "bieudo" ? "report-tab active" : "report-tab"}
                                    onClick={() => setReportView("bieudo")}
                                >
                                    Biểu đồ
                                </button>
                                <button
                                    className={reportView === "baocao" ? "report-tab active" : "report-tab"}
                                    onClick={() => setReportView("baocao")}
                                >
                                    Báo cáo
                                </button>
                            </div>

                            {reportView === "bieudo" ? (
                                <>
                                    <h3>Biểu đồ</h3>
                                    <div className="dashboard-selector">
                                        <label>Chọn dashboard:&nbsp;</label>
                                        <select value={dashboardId} onChange={(e) => setDashboardId(e.target.value)}>
                                            <option value="1">Dashboard 1 - Báo cáo doanh thu chi phí</option>
                                            <option value="2">Dashboard 2 - Báo cáo công nợ phải thu</option>
                                            <option value="3">Dashboard 3 - Báo cáo công nợ phải trả</option>
                                            <option value="4">Dashboard 4 - Báo cáo dòng tiền</option>
                                        </select>
                                    </div>

                                    {loading && <p>Đang tải Dashboard từ Metabase...</p>}
                                    {error && <p className="error-message">{error}</p>}

                                    {url && !loading && !error && (
                                        <iframe
                                            src={url}
                                            frameBorder="0"
                                            width="100%"
                                            height="700"
                                            allowTransparency
                                            title="Metabase Dashboard"
                                        />
                                    )}
                                </>
                            ) : (
                                <>
                                    {!selectedReport ? (
                                    <>
                                        <h3>Báo cáo</h3>
                                        <div className="report-list">
                                        <div className="report-item" onClick={() => setSelectedReport("balancesheet")}>
                                            Bảng cân đối kế toán
                                        </div>
                                        <div className="report-item" onClick={() => setSelectedReport("income")}>
                                            Báo cáo kết quả kinh doanh
                                        </div>
                                        <div className="report-item" onClick={() => setSelectedReport("cashflow")}>
                                            Lưu chuyển tiền tệ
                                        </div>
                                        </div>
                                    </>
                                    ) : (
                                    <div className="report-detail">
                                        <button className="back-btn" onClick={() => setSelectedReport(null)}>
                                        ⬅ Quay lại danh sách báo cáo
                                        </button>

                                        {selectedReport === "balancesheet" && <BalanceSheet />}
                                        {/* {selectedReport === "income" && <IncomeStatement />}
                                        {selectedReport === "cashflow" && <CashFlow />} */}
                                    </div>
                                    )}
                                </>
                            )}
                        </div>
                    )}
                    {activeTab === "khachhang" && (
                        <div className="content">
                            <CustomerList/>
                        </div>
                    )}
                    {activeTab === "nhacungcap" && (
                        <div className="content">
                            <CompanyList/>
                        </div>
                    )}
                    {activeTab === "taikhoan" && (
                        <div className="content">
                            <AccountList/>
                        </div>
                    )}
                </>
            )}
            </div>
        </div>
    )
}

export default Dashboard;
