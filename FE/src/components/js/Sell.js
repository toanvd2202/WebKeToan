import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {FaBell, FaUserCircle, FaSearch, FaEye, FaEdit, FaTrash, FaTimes, FaPlus} from "react-icons/fa";
import "../css/Sell.css";
import { WiNightAltCloudyHigh } from "react-icons/wi";

function Sell() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [cashAccounts, setCashAccounts] = useState([]);
    const [contraAccounts, setContraAccounts] = useState([]);
    const [rows, setRows] = useState([]);
    const [selectedJournal, setSelectedJournal] = useState(null);
    const [journal, setJournal] = useState([]);
    const [paymentMethod, setPaymentMethod] = useState([]);
    const [status, setStatus] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [isViewing, setIsViewing] = useState(false);
    const [detailRows, setDetailRows] = useState([]);
    const [customers, setCustomers] = useState([]); 
    const [formData, setFormData] = useState({
        id: "",
        customer_id: "",
        entry_date: "",
        invoice_date: "",
        entry_number: "",
        total_amount: "",
        ngayHachToan: "",
        reference_no: "",
        invoice_number: "",
        description: "",
        payment_method: "",
        status: "",
    });
    
    //Lay danh sach bang invoice
    useEffect(() => {
        const fetchInvoice = async () => {
            try {
                const res = await fetch("http://localhost:5000/api/sell");
                const data = await res.json();
                // setRows(data);
                console.log("Data tu API:", data);
                if(Array.isArray(data.data)) {
                    setRows(data.data);
                }
                else if (Array.isArray(data)) {
                    setRows(data);
                }
                else {
                    setRows([]);
                    console.error("Dữ liệu không đúng định dạng", data);
                }
            } catch (err){
                console.error("Lỗi khi tải invoices", err);
                setRows([]);
            }
        };
        fetchInvoice();
    }, []);

    //Xem chi tiet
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

    //Tai thong tin khach hang
    useEffect(() => {
        fetch("http://localhost:5000/api/customers")
            .then(res => res.json())
            .then(data => setCustomers(data))
            .catch(err => console.error("Lỗi khi tải thông tin", err));
    }, []);

    //Thong tin tai khoan ke toan
    useEffect(() => {
        setCashAccounts([
            {code: "1111", name: "Tiền mặt VND"},
            {code: "1112", name: "Ngoại tệ"}
        ]);

        setContraAccounts([
            {code: "131", name:"Phải thu khách hàng"},
            {code: "511", name:"Doanh thu bán hàng"},
            {code: "33311", name: "Thuế GTGT phải nộp"},
            {code: "1111", name:"Tiền Việt Nam"},
            {code: "1112", name:"Ngoại tệ"},
            {code: "121", name:"Chứng khoán kinh doanh"},
            {code: "1331", name:"Thuế GTGT được khấu trừ của hàng hóa, dịch vụ"},
            {code: "141", name:"Tạm ứng"},
            {code: "155", name:"Thành phẩm"},
            {code: "156", name:"Hàng hóa"}
        ]);
    }, []);

    //Thong tin phuong thuc thanh toan
    useEffect(() => {
        setPaymentMethod([
            {name: "Tiền mặt"},
            {name: "Chuyển khoản"}
        ])

        setStatus([
            {name: "DRAFT"},
            {name: "SENT"},
            {name: "PAID"},
            {name: "PARTIAL"},
            {name: "OVERDUE"},
            {name: "CANCELED"}
        ])
    })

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

    const handleAddNew = () => {
        setShowForm(true);
        setIsEditing(false);
        setFormData({
            id: "", 
            customer_id: "",
            entry_date: "",
            entry_number: "",
            total_amount: "",
            ngayHachToan: "",
            reference_no: "",
            description: "",
            payment_method: "",
            status: ""
        });
    };

    const handleChange = (e) => {
        const {name, value} = e.target;
        setFormData({ ...formData, [name]: value});
    };

    const handleDetailChange = (id, field, value) => {
        setDetailRows(prev => {
            const updatedRows = prev.map(row => {
                if (row.id === id) {
                    const updatedRow = { ...row, [field]: value };
                    
                    // Tự động tính tổng tiền khi thay đổi số lượng, đơn giá hoặc thuế
                    if (field === 'quantity' || field === 'unit_price' || field === 'tax_code') {
                        const quantity = parseFloat(field === 'quantity' ? value : updatedRow.quantity) || 0;
                        const unitPrice = parseFloat(field === 'unit_price' ? value : updatedRow.unit_price) || 0;
                        const taxRate = parseFloat(field === 'tax_code' ? value : updatedRow.tax_code) || 0;
                        
                        // Công thức: Tổng tiền = Số lượng × Đơn giá × (1 + Thuế/100)
                        updatedRow.total_amount = quantity * unitPrice * (1 + taxRate / 100);
                    }
                    
                    return updatedRow;
                }
                return row;
            });
            
            // Cập nhật tổng tiền trong formData
            const grandTotal = updatedRows.reduce((sum, row) => sum + (parseFloat(row.total_amount) || 0), 0);
            setFormData(prev => ({ ...prev, total_amount: grandTotal.toFixed(0) }));
            
            return updatedRows;
        });
    };

    const handleAddDetailRow = () => {
        const newId = detailRows.length > 0 ? Math.max(...detailRows.map(r => r.id)) + 1 : 1;
        setDetailRows([...detailRows, {
            name: "",
            quantity: "",
            unit_price: "",
            taiKhoanQuy: "",
            taiKhoanDoiUng: "",
            total_amount: 0,
            tax_code: "",
        }]);
    };

    const handleDeleteDetailRow = (id) => {
        setDetailRows(prev => {
            const updatedRows = prev.filter(row => row.id !== id);
            
            // Cập nhật lại tổng tiền
            const grandTotal = updatedRows.reduce((sum, row) => sum + (parseFloat(row.total_amount) || 0), 0);
            setFormData(prevForm => ({ ...prevForm, total_amount: grandTotal.toFixed(0) }));
            
            return updatedRows;
        });
    }

    const handleSave = async () => {
        if (!formData.customer_id) {
            alert("Vui lòng chọn khách hàng");
            return;
        }

        const purchaseData = {
            customer_id: formData.customer_id,
            entry_number: formData.entry_number,
            entry_date: formData.entry_date,
            invoice_date: formData.invoice_date,
            reference_no: formData.reference_no,
            description: formData.description,
            total_amount: formData.total_amount,
            invoice_number: formData.invoice_number,
            payment_method: formData.payment_method,
            status: formData.status,
            details: detailRows
        };

        try {
            const res = await fetch("http://localhost:5000/api/sell", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(purchaseData)
            });

            const data = await res.json();

            if (!res.ok) throw new Error(data.error || "Không thể lưu chứng từ");

            alert("Thêm chứng từ thành công");
            setShowForm(false);

            // reload list
            const refresh = await fetch("http://localhost:5000/api/sell");
            const refreshData = await refresh.json();

            if (Array.isArray(refreshData.data)) setRows(refreshData.data);
            else setRows(refreshData);

        } catch (err) {
            console.error(err);
            alert("Lỗi: " + err.message);
        }
    };

    return (
        <div className="sell-container">
            {!showForm && !isViewing ? (
                <>
                    <div className="purchase-header">
                        <h4>Danh sách chứng từ mua hàng</h4>
                        <button className="add-btn" onClick={handleAddNew}>Thêm chứng từ bán hàng</button>
                    </div>
                    <table className="purchase-table">
                        <thead>
                            <tr>
                                <th>STT</th>
                                <th>Ngày hạch toán</th>
                                <th>Số chứng từ</th>
                                <th>Số hóa đơn</th>
                                <th>Khách hàng</th>
                                <th>Tổng thanh toán</th>
                                <th>Hành động</th>
                            </tr>
                        </thead>
                        <tbody>
                            {Array.isArray(rows) && rows.length > 0 ? (
                                rows.map((r, index) => (
                                    <tr key={r.id}>
                                        <td>{index + 1}</td>
                                        <td>{new Date(r.entry_date).toLocaleDateString("vi-VN")}</td>
                                        <td>{r.reference_no}</td>
                                        <td>{r.invoice_number}</td>
                                        <td>{r.name}</td>
                                        <td>{Number(r.total_amount).toLocaleString("vi-VN")}đ</td>
                                        <td className="action-cell">
                                            <button className="action-btn view" title="Xem chi tiết" onClick={() => handleView(r.id)}><FaEye/></button>
                                            <button className="action-btn edit" title="Chỉnh sửa" onClick={() => handleEdit(r.id)}><FaEdit/></button>
                                            <button className="action-btn delete" title="Xóa" onClick={() => handleDelete(r.id)}><FaTrash/></button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="7" style={{ textAlign: "center" }}>
                                        Không có dữ liệu
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </>
            ) : (
                <div className="purchase-form">
                    <div className="form-header">
                        {/* <h4>Thêm chứng từ mua hàng</h4> */}
                        <h4>{isEditing ? "Chỉnh sửa chứng từ bán hàng" : "Thêm chứng từ bán hàng"}</h4>
                        <button className="close-btn" onClick={() => setShowForm(false)}>
                            <FaTimes />
                        </button>
                    </div>
            
                    <div className="form-content">
                    {/* Row 1 */}
                        <div className="form-row-3">
                            <div className="form-field">
                                <label>Khách hàng</label>
                                <select name="customer_id" value={formData.customer_id} onChange={handleChange}>
                                    <option value="">--Chọn khách hàng--</option>
                                    {customers.map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-field">
                                <label>Ngày lập chứng từ</label>
                                <input 
                                    type="date"
                                    name="entry_date" 
                                    value={formData.entry_date} 
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="form-field">
                                <label>Ngày hạch toán</label>
                                <input 
                                    type="date"
                                    name="invoice_date" 
                                    value={formData.invoice_date} 
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
            
                    {/* Row 2 */}
                        <div className="form-row-3">
                            <div className="form-field">
                                <label>Số chứng từ</label>
                                <input 
                                    name="reference_no" 
                                    value={formData.reference_no} 
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="form-field">
                                <label>Số hóa đơn</label>
                                <input
                                    name="entry_number"
                                    value={formData.entry_number}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="form-field">
                                <label>Tổng tiền</label>
                                <input
                                    type="number"
                                    name="total_amount" 
                                    value={formData.total_amount} 
                                    onChange={handleChange}
                                    placeholder="0"
                                    readOnly
                                />
                            </div>
                        </div>
            
                        <div className="form-row-3">
                            <div className="form-field form-field-wide">
                                <label>Diễn giải</label>
                                <input 
                                    name="description" 
                                    value={formData.description} 
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
            
                        {/* Detail Table */}
                        <div className="detail-table-wrapper">
                            <table className="detail-table">
                                <thead>
                                    <tr>
                                        <th>STT</th>
                                        <th>Tên mặt hàng</th>
                                        <th>Số lượng</th>
                                        <th>Đơn giá</th>
                                        <th>Tài khoản nợ</th>
                                        <th>Tài khoản đối ứng</th>
                                        <th>Tổng tiền</th>
                                        <th>Thuế</th>
                                        <th>
                                            <button className="add-row-btn" onClick={handleAddDetailRow}>
                                                <FaPlus />
                                            </button>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {detailRows.map((row, index) => (
                                        <tr key={row.id}>
                                            <td className="text-center">{index + 1}</td>
                                            <td>
                                                <input 
                                                    value={row.name || ""}
                                                    onChange={(e) => handleDetailChange(row.id, 'name', e.target.value)}
                                                    className="detail-input"
                                                    placeholder="Tên mặt hàng"
                                                />
                                            </td>
                                            <td>
                                                <input 
                                                    type="number"
                                                    value={row.quantity || ""}
                                                    onChange={(e) => handleDetailChange(row.id, 'quantity', e.target.value)}
                                                    className="detail-input"
                                                    placeholder="Số lượng"
                                                />
                                            </td>
                                            <td>
                                                <input
                                                    type="number"
                                                    value={row.unit_price || ""}
                                                    onChange={(e) => handleDetailChange(row.id, 'unit_price', e.target.value)}
                                                    className="detail-input"
                                                    placeholder="Đơn giá"
                                                />
                                            </td>
                                            <td>
                                                <select 
                                                    value={row.taiKhoanQuy || ""}
                                                    onChange={(e) => handleDetailChange(row.id, 'taiKhoanQuy', e.target.value)}
                                                    className="detail-select"
                                                >
                                                    <option value="">--Chọn tài khoản--</option>
                                                    {cashAccounts.map(a => (
                                                        <option key={a.code} value={a.code}>
                                                            {a.code} - {a.name}
                                                        </option>
                                                    ))}
                                                </select>
                                            </td>
                                            <td>
                                                <select
                                                    value={row.taiKhoanDoiUng || ""}
                                                    onChange={(e) => handleDetailChange(row.id, 'taiKhoanDoiUng', e.target.value)}
                                                    className="detail-select"
                                                >
                                                    <option value="">--Chọn tài khoản--</option>
                                                    {contraAccounts.map(acc => (
                                                        <option key={acc.code} value={acc.code}>
                                                            {acc.code} - {acc.name}
                                                        </option>
                                                    ))}
                                                </select>
                                            </td>
                                            <td>
                                                <input 
                                                    type="number"
                                                    value={row.total_amount || ""}
                                                    onChange={(e) => handleDetailChange(row.id, 'total_amount', e.target.value)}
                                                    className="detail-input"
                                                    placeholder="Tổng tiền"
                                                />
                                            </td>
                                            <td>
                                                <input 
                                                    value={row.tax_code || ""}
                                                    onChange={(e) => handleDetailChange(row.id, 'tax_code', e.target.value)}
                                                    className="detail-input"
                                                    placeholder="Thuế"
                                                />
                                            </td>
                                            <td className="text-center">
                                                <button className="delete-row-btn" onClick={() => handleDeleteDetailRow(row.id)}>
                                                    <FaTrash />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
            
                        {/* Payment Section */}
                            <div className="payment-row">
                                <div className="form-field">
                                    <label>Phương thức thanh toán</label>
                                    <select name="payment_method" value={formData.payment_method} onChange={handleChange}>
                                        <option value="">--Chọn loại hình thanh toán--</option>
                                        {paymentMethod.map(p => (
                                            <option key={p.name} value={p.name}>{p.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="form-field">
                                    <label>Trạng thái thanh toán</label>
                                    <select name="status" value={formData.status} onChange={handleChange}>
                                        <option value="">--Chọn trạng thái--</option>
                                        {status.map(s => (
                                            <option key={s.name} value={s.name}>{s.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>
            
                        <div className="form-actions">
                            <button onClick={handleSave} className="save-btn">Lưu</button>
                            <button onClick={() => setShowForm(false)} className="cancel-btn">Hủy</button>
                        </div>
                </div>
            )}   
        </div>        
    );
}

export default Sell;