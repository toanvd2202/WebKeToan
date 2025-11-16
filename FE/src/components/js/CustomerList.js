import React, { useEffect, useState } from "react";
import { FaEye, FaEdit, FaTrash } from "react-icons/fa";
import "../css/CustomerList.css";

function CustomerList() {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [accounts, setAccounts] = useState([]);
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [isViewing, setIsViewing] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        id: "",
        company_id: "",
        code: "",
        name: "",
        address: "",
        phone: "",
        email: "",
        credit_limit: "",
        payment_terms: "",
        account_id: "",
        notes: "",
    });

    // === Lấy danh sách khách hàng từ API ===
    useEffect(() => {
        const fetchCustomers = async () => {
            try {
                const res = await fetch("http://localhost:5000/api/customers");
                if (!res.ok) throw new Error("Không thể tải dữ liệu khách hàng");
                const data = await res.json();
                setCustomers(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchCustomers();
    }, []);

    //Lay danh sach tai khoan
    useEffect(() => {
        fetch("http://localhost:5000/api/accounts")
            .then(res => res.json())
            .then(data => setAccounts(data))
            .catch(err => console.error("Lỗi khi tải tài khoản", err));
    }, []);

    const handleView = async (id) => {
        try {
            const res = await fetch(`http://localhost:5000/api/customers/${id}`);
            if (!res.ok) throw new Error("Không thể tải thông tin chi tiết khách hàng");
            const data = await res.json();
            setSelectedCustomer(data);
            setIsViewing(true);
            setIsEditing(false);
        } catch (err) {
            alert("Lỗi sau khi xem chi tiết" + err.message);
        }
    };

    const handleEdit = async (id) => {
        try {
            const res = await fetch(`http://localhost:5000/api/customers/${id}`);
            if (!res.ok) throw new Error("Không thể tải thông tin chi tiết khách hàng");
            const data = await res.json();
            setFormData(data);
            setIsEditing(true);
            setShowForm(true);
            setIsViewing(false);
        } catch (err) {
            alert("Lỗi khi tải dữ liệu chỉnh sửa" + err.message);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Bạn có chắc chắn muốn xóa khách hàng này không?")) {
            try {
                const res = await fetch(`http://localhost:5000/api/customers/${id}`, {
                    method: "DELETE",
                });
                if (!res.ok) throw new Error("Xóa thất bại");
                const deletedCustomer = await res.json();
                setCustomers((prev) => prev.filter((cus) => cus.id !== id));
                alert("Đã xóa khách hàng thành công!");
            } catch (err) {
                alert("Lỗi khi xóa khách hàng: " + err.message);
            }
        }
    };

    const handleAddNew = () => {
        setShowForm(true);
        setIsEditing(false);
        setFormData({
            id: "",
            company_id: "",
            code: "",
            name: "",
            tax_code: "",
            address: "",
            phone: "",
            email: "",
            contact_person: "",
            credit_limit: "",
            payment_terms: "",
            account_id: "",
            is_active: "",
            notes: "",
        })
    };

    const handleChange = (e) => {
        const {name, value} = e.target;
        setFormData({ ...formData, [name]: value});
    };

    const handleSave = async () => {
        if (!formData.name || !formData.company_id) {
            alert("Vui lòng nhập đủ thông tin khách hàng");
            return;
        }

        const newCustomer = {
            company_id: formData.company_id || null,
            code: formData.code || null,
            name: formData.name || null,
            tax_code: null,
            address: formData.address || null,
            phone: formData.phone || null,
            email: formData.email || null,
            contact_person : null,
            credit_limit: formData.credit_limit ? parseFloat(formData.credit_limit) : null,
            payment_terms: formData.payment_terms ? parseInt(formData.payment_terms) : null,
            account_id: formData.account_id,
            is_active: true,
            notes: formData.notes || null,
            // created_at: new Date().toISOString().slice(0, 19).replace("T", " "),
            created_at: formData.id ? formData.created_at : new Date().toISOString().slice(0, 19).replace("T", " "),
            //updated_at: null,
            updated_at: formData.id ? new Date().toISOString().slice(0, 19).replace("T", " ") : null,
            deleted_at: null,
        };

        try {
            const method = formData.id ? "PUT" : "POST";
            const url = formData.id
                ? `http://localhost:5000/api/customers/${formData.id}`
                : "http://localhost:5000/api/customers";
            
                const res = await fetch(url, {
                    method,
                    headers: {
                        "Content-Type": "application/json",
                        "Accept": "application/json",
                    },
                    body: JSON.stringify(newCustomer),
                });

                if (!res.ok) throw new Error("Không thể lưu thông tin khách hàng");
                const data = await res.json();

                if (formData.id) {
                    setCustomers((prev) =>
                        prev.map((cus) =>
                            cus.id === formData.id ? data : cus
                        )
                    );
                    alert("Cập nhật khách hàng thành công")
                } else {
                    setCustomers((prev) => [...prev, data]);
                    alert("Thêm khách hàng thành công");
                }

                setFormData({
                    company_id: "",
                    code: "",
                    name: "",
                    address: "",
                    phone: "",
                    email: "",
                    tax_code: "",
                    contact_person: "",
                    credit_limit: "",
                    payment_terms: "",
                    account_number: "",
                    notes: "",
                    is: null,
                });

                setShowForm(false);
        } catch (err) {
            console.error(err);
            alert(err.message);
        }
    }

    if (loading) return <p>Đang tải dữ liệu...</p>;
    if (error) return <p style={{ color: "red" }}>{error}</p>;

    return (
        <div className="customer-container">
            {!showForm && !isViewing ? (
                <>
                    <div className="customer-header">
                        <h4>Thông tin khách hàng</h4>
                        <button className="add-btn" onClick={handleAddNew}>Thêm mới</button>
                    </div>

                    <table className="customer-table">
                        <thead>
                            <tr>
                                <th>STT</th>
                                <th>Mã KH</th>
                                <th>Tên khách hàng</th>
                                <th>Địa chỉ</th>
                                <th>SĐT</th>
                                <th>Email</th>
                                <th>Hạn mức tín dụng</th>
                                <th>Điều khoản TT (ngày)</th>
                                <th>Tài khoản</th>
                                <th>Ghi chú</th>
                                <th>Hành động</th>
                            </tr>
                        </thead>
                        <tbody>
                            {customers.map((c, index) => (
                                <tr key={c.id}>
                                    <td>{index + 1}</td>
                                    <td>{c.code}</td>
                                    <td>{c.name}</td>
                                    <td>{c.address}</td>
                                    <td>{c.phone}</td>
                                    <td>{c.email}</td>
                                    <td>{Number(c.credit_limit).toLocaleString("vi-VN")}đ</td>
                                    <td>{c.payment_terms}</td>
                                    <td>{accounts.find(a => a.id === c.account_id)?.account_number || "-"}</td>
                                    <td>{c.notes}</td>
                                    <td className="action-cell">
                                        <button
                                            className="action-btn view"
                                            title="Xem chi tiết"
                                            onClick={() => handleView(c.id)}
                                        >
                                            <FaEye />
                                        </button>
                                        <button
                                            className="action-btn edit"
                                            title="Chỉnh sửa"
                                            onClick={() => handleEdit(c.id)}
                                        >
                                            <FaEdit />
                                        </button>
                                        <button
                                            className="action-btn delete"
                                            title="Xóa"
                                            onClick={() => handleDelete(c.id)}
                                        >
                                            <FaTrash />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </>
            ) : isViewing ? (
                <div className="customer-detail">
                    <h4>Chi tiết thông tin</h4>
                    {selectedCustomer ? (
                        <div className="detail-grid">
                            <p><strong>ID:</strong> {selectedCustomer.id}</p>
                            <p><strong>Mã công ty:</strong> {selectedCustomer.company_id}</p>
                            <p><strong>Mã số khách hàng:</strong> {selectedCustomer.code}</p>
                            <p><strong>Họ và tên:</strong>{selectedCustomer.name}</p>
                            <p><strong>Mã số thuế:</strong> {selectedCustomer.tax_code}</p>
                            <p><strong>Địa chỉ</strong> {selectedCustomer.address}</p>
                            <p><strong>Số điện thoại</strong> {selectedCustomer.phone}</p>
                            <p><strong>Email</strong> {selectedCustomer.email}</p>
                            <p><strong>Người liên hệ</strong> {selectedCustomer.contact_person}</p>
                            <p><strong>Hạn mức tín dụng</strong> {selectedCustomer.credit_limit}</p>
                            <p><strong>Hoạt động</strong> {selectedCustomer.is_active ? "True" : "False"}</p>
                            <p><strong>Thời hạn thanh toán</strong> {selectedCustomer.payment_terms}</p>
                            <p><strong>Ghi chú:</strong> {selectedCustomer.notes}</p>
                            <p><strong>Ngày cập nhật:</strong> {selectedCustomer.updated_at}</p>
                            <p><strong>Số tài khoản:</strong>{selectedCustomer.account_number}</p>
                        </div>
                    ) : (
                        <p>Đang tải dữ liệu...</p>
                    )}
                    <div className="form-actions">
                        <button className="cancel-btn" onClick={() => setIsViewing(false)}>Quay lại</button>
                    </div>
                </div>
            ) : (
                <div className="customer-form">
                    <h4>Thông tin khách hàng</h4>
                    <div className="form-grid">
                        <div class="row">
                            <div class="field">
                                <label>ID</label>
                                <input name="id" value={formData.id} onChange={handleChange} />
                            </div>
                            <div class="field">
                                <label>Mã công ty</label>
                                <input name="company_id" value={formData.company_id} onChange={handleChange} />
                            </div>
                            <div class="field">
                                <label>Mã khách hàng</label>
                                <input name="code" value={formData.code} onChange={handleChange} />
                            </div>
                            </div>

                            <div class="row">
                            <div class="field">
                                <label>Tên khách hàng</label>
                                <input name="name" value={formData.name} onChange={handleChange} />
                            </div>
                            <div class="field">
                                <label>Địa chỉ</label>
                                <input name="address" value={formData.address} onChange={handleChange} />
                            </div>
                            <div class="field">
                                <label>Email</label>
                                <input name="email" value={formData.email} onChange={handleChange} />
                            </div>
                            </div>

                            <div class="row">
                            <div class="field">
                                <label>Số điện thoại</label>
                                <input name="phone" value={formData.phone} onChange={handleChange} />
                            </div>
                            <div class="field">
                                <label>Hạn mức giao dịch</label>
                                <input name="credit_limit" value={formData.credit_limit} onChange={handleChange} />
                            </div>
                            <div class="field">
                                <label>Thời hạn thanh toán</label>
                                <input name="payment_terms" value={formData.payment_terms} onChange={handleChange} />
                            </div>
                            </div>

                            <div class="row">
                            <div class="field">
                                <label>Số tài khoản</label>
                                <select name="account_id" value={formData.account_id} onChange={handleChange}>
                                    <option value="">--Chọn tài khoản--</option>
                                    {accounts.map(a => (
                                        <option key={a.id} value={a.id}>{a.account_number}</option>
                                    ))}
                                </select>
                            </div>
                            <div class="field">
                                <label>Ghi chú</label>
                                <input name="notes" value={formData.notes} onChange={handleChange} />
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

export default CustomerList;
