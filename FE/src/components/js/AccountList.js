import React, { useEffect, useState } from "react";
import { FaEye, FaEdit, FaTrash } from "react-icons/fa";
import "../css/AccountList.css";

function AccountList() {
    const [accounts, setAccounts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [selectedAccount, setSelectedAccount] = useState(null);
    const [isViewing, setIsViewing] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        id: "",
        company_id: "",
        code: "",
        name_vn: "",
        name_en: "",
        account_type: "",
        account_class: "",
        parent_id: "",
        level: "",
        is_detail: "",
        normal_balance: "",
        is_active: "",
        description: "",
        account_number: "",
    });

    // === Lấy danh sách khách hàng từ API ===
    useEffect(() => {
        const fetchAccounts = async () => {
            try {
                const res = await fetch("http://localhost:5000/api/accounts");
                if (!res.ok) throw new Error("Không thể tải dữ liệu tài khoản");
                const data = await res.json();
                setAccounts(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchAccounts();
    }, []);

    //Xem thong tin tai khoan
    const handleView = async (id) => {
        try {
            const res = await fetch(`http://localhost:5000/api/accounts/${id}`);
            if (!res.ok) throw new Error("Không thể tải thông tin chi tiết tài khoản");
            const data = await res.json();
            setSelectedAccount(data);
            setIsViewing(true);
            setIsEditing(false);
        } catch (err) {
            alert("Lỗi khi xem chi tiết" + err.message);
        }
    };

    const handleEdit = async (id) => {
        try {
            const res = await fetch(`http://localhost:5000/api/accounts/${id}`);
            if (!res.ok) throw new Error("Không thể tải thông tin chi tiết tài khoản");
            const data = await res.json();
            setFormData(data);
            setIsEditing(true);
            setShowForm(true);
            setIsViewing(false);
        } catch (err) {
            alert("Lỗi khi tải dữ liệu chỉnh sủa" + err.message);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Bạn có chắc chắn muốn xóa tài khoản này không?")) {
            try {
                const res = await fetch(`http://localhost:5000/api/accounts/${id}`, {
                    method: "DELETE",
                });
                if (!res.ok) throw new Error("Xóa thất bại");
                const deletedAccount = await res.json();

                setAccounts((prev) => prev.filter((acc) => acc.id !== id));
                alert(`Đã xóa tài khoản "${deletedAccount.name_vn}" thành công!\nThời gian xóa: ${new Date(
                    deletedAccount.deleted_at
                ).toLocaleString()}`);
            } catch (err) {
                alert("Lỗi khi xóa tài khoản: " + err.message);
            }
        }
    };
    

    const handleChange = (e) => {
        const {name, value} = e.target;
        setFormData({ ...formData, [name]: value});
    };

    const handleAddNew = () => {
        setShowForm(true);
        setIsEditing(false);
        setFormData({
            id: "",
            company_id: "",
            code: "",
            name_vn: "",
            name_en: "",
            account_type: "",
            account_class: "",
            parent_id: "",
            level: "",
            is_detail: "",
            normal_balance: "",
            is_active: "",
            description: "",
            account_number: "",
        });
    };

    const handleSave = async () => { 
        const newAccount = {
            id: formData.id || null,
            company_id: formData.company_id || null,
            code: formData.code || null,
            name_vn: formData.name_vn || null,
            name_en: formData.name_en || null,
            account_type: formData.account_type || null,
            account_class: formData.account_class || null,
            parent_id: formData.parent_id || null,
            level : formData.level || null,
            is_detail: true,
            normal_balance: formData.normal_balance || null,
            is_active: true,
            description: formData.description || null,
            // created_at: new Date().toISOString().slice(0, 19).replace("T", " "),
            created_at: formData.id ? formData.created_at : new Date().toISOString().slice(0, 19).replace("T", " "),
            // updated_at: null,
            updated_at: formData.id ? new Date().toISOString().slice(0, 19).replace("T", " ") : null,
            deleted_at: null,
            account_number: formData.account_number || null,
        };

        try {
            const method = formData.id ? "PUT" : "POST";
            const url = formData.id
                ? `http://localhost:5000/api/accounts/${formData.id}`
                : "http://localhost:5000/api/accounts";
            
            const res = await fetch(url, {
                method,
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                },
                body: JSON.stringify(newAccount),
            });

            if (!res.ok) throw new Error("Không thể lưu thông tin tài khoản");
            const data = await res.json();

            if (formData.id) {
                setAccounts((prev) => 
                    prev.map((acc) =>
                        acc.id === formData.id ? data : acc
                    )
                );
                alert("Cập nhật tài khoản thành công")
            } else {
                setAccounts((prev) => [...prev, data]);
                alert("Thêm tài khoản thành công");
            }

            setFormData({
                account_number:"",
                company_id: "",
                name_vn: "",
                name_en: "",
                code: "",
                account_type: "",
                account_class: "",
                parent_id: "",
                level: "",
                normal_balance: "",
                description: "",
                id: null,
            });

            setShowForm(false);
        } catch (err) {
            console.error(err);
            alert(err.message);
        }
    };

    if (loading) return <p>Đang tải dữ liệu...</p>;
    if (error) return <p style={{ color: "red" }}>{error}</p>;

    return (
        <div className="account-container">
            {!showForm  && !isViewing ? (
                <>
                    <div className="account-header">
                        <h4>Thông tin tài khoản</h4>
                        <button className="add-btn" onClick={handleAddNew}>Thêm mới</button>
                    </div>

                    <table className="account-table">
                        <thead>
                            <tr>
                                <th>STT</th>
                                <th>Số tài khoản</th>
                                <th>Mã công ty</th>
                                <th>Tên tài khoản</th>
                                <th>Loại tài khoản</th>
                                <th>Số dư bình thường</th>
                                <th>Mô tả</th>
                                <th>Cấp độ</th>
                                <th>Hành động</th>
                            </tr>
                        </thead>
                        <tbody>
                            {accounts.map((c, index) => (
                                <tr key={c.id}>
                                    <td>{index + 1}</td>
                                    <td>{c.account_number}</td>
                                    <td>{c.company_id}</td>
                                    <td>{c.name_vn}</td>
                                    <td>{c.account_type}</td>
                                    <td>{c.normal_balance}</td>
                                    <td>{c.description}</td>
                                    <td>{c.level}</td>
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
                <div className="account-detail">
                    <h4>Chi tiết tài khoản</h4>
                    {selectedAccount ? (
                        <div className="detail-grid">
                            <p><strong>ID:</strong> {selectedAccount.id}</p>
                            <p><strong>Mã công ty:</strong> {selectedAccount.company_id}</p>
                            <p><strong>Mã số:</strong> {selectedAccount.code}</p>
                            <p><strong>Tên (Việt Nam):</strong>{selectedAccount.name_vn}</p>
                            <p><strong>Tên (EN):</strong> {selectedAccount.name_en}</p>
                            <p><strong>Loại tài khoản</strong> {selectedAccount.account_type}</p>
                            <p><strong>Lớp tài khoản</strong> {selectedAccount.account_class}</p>
                            <p><strong>Mã tài khoản gốc</strong> {selectedAccount.parent_id}</p>
                            <p><strong>Cấp độ</strong> {selectedAccount.level}</p>
                            <p><strong>Số dư bình thường</strong> {selectedAccount.normal_balance}</p>
                            <p><strong>Hoạt động</strong> {selectedAccount.is_active ? "True" : "False"}</p>
                            <p><strong>Mô tả</strong> {selectedAccount.description || "(Không có)"}</p>
                            <p><strong>Ngày tạo tài khoản:</strong> {selectedAccount.created_at}</p>
                            <p><strong>Ngày cập nhật:</strong> {selectedAccount.updated_at}</p>
                            <p><strong>Số tài khoản:</strong>{selectedAccount.account_number}</p>
                        </div>
                    ) : (
                        <p>Đang tải chi tiết...</p>
                    )}

                    <div className="form-actions">
                        <button className="cancel-btn" onClick={() => setIsViewing(false)}>Quay lại</button>
                    </div>
                </div>
            ) : (
                <div className="account-form">
                    <h4>{isEditing ? "Chỉnh sửa tài khoản" : "Thêm mới tài khoản"}</h4>
                    <div className="form-grid">
                        <div class="row">
                            <div class="field">
                                <label>Số tài khoản</label>
                                <input name="account_number" value={formData.account_number} onChange={handleChange} />
                            </div>
                            <div class="field">
                                <label>Tên tài khoản</label>
                                <input name="name_vn" value={formData.name_vn} onChange={handleChange}/>
                            </div>
                            <div class="field">
                                <label>Tên tài khoản (Tiếng Anh)</label>
                                <input name="name_en" value={formData.name_en} onChange={handleChange} />
                            </div>
                        </div>

                        <div class="row">
                            <div class="field">
                                <label>Mã số</label>
                                <input name="code" value={formData.code} onChange={handleChange} />
                            </div>
                            <div class="field">
                                <label>Loại tài khoản</label>
                                <input name="account_type" value={formData.account_type} onChange={handleChange} />
                            </div>
                            <div class="field">
                                <label>Lớp tài khoản</label>
                                <input name="account_class" value={formData.account_class} onChange={handleChange} />
                            </div>
                        </div>

                        <div class="row">
                            <div class="field">
                                <label>Mã tài khoản gốc</label>
                                <input name="parent_id" value={formData.parent_id} onChange={handleChange} />
                            </div>
                            <div class="field">
                                <label>Mã công ty</label>
                                <input name="company_id" value={formData.company_id} onChange={handleChange} />
                            </div>
                            <div class="field">
                                <label>Số dư bình thường</label>
                                <input name="normal_balance" value={formData.normal_balance} onChange={handleChange} />
                            </div>
                        </div>

                        <div class="row">
                            <div class="field">
                                <label>Mô tả</label>
                                <input name="description" value={formData.description} onChange={handleChange} />
                            </div>
                            <div class="field">
                                <label>Cấp độ</label>
                                <input name="level" value={formData.level} onChange={handleChange} />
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

export default AccountList;
