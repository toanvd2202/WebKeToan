import React, { useEffect, useState } from "react";
import { FaEye, FaEdit, FaTrash } from "react-icons/fa";
import "../css/CompanyList.css";

function CompanyList() {
    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [selectedCompany, setSelectedCompany] = useState(null);
    const [isViewing, setIsViewing] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        id: "",
        name: "",
        tax_code: "",
        address: "",
        phone: "",
        email: "",
        legal_representative: "",
        business_type: "",
        fiscal_year_start: "",
    });

    // === Lấy danh sách cong ty từ API ===
    useEffect(() => {
        const fetchCompanies = async () => {
            try {
                const res = await fetch("http://localhost:5000/api/companies");
                if (!res.ok) throw new Error("Không thể tải dữ liệu công ty");
                const data = await res.json();
                setCompanies(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchCompanies();
    }, []);

    const handleView = async (id) => {
        try {
            const res = await fetch(`http://localhost:5000/api/companies/${id}`);
            if (!res.ok) throw new Error("Không thể tải thông tin chi tiết công ty");
            const data = await res.json();
            setSelectedCompany(data);
            setIsViewing(true);
            setIsEditing(true);
        } catch (err) {
            alert("Lỗi sau khi xem chi tiết" + err.message);
        }
    };

    const handleEdit = async (id) => {
        try {
            const res = await fetch(`http://localhost:5000/api/companies/${id}`);
            if (!res.ok) throw new Error("Không thể tải thông tin chi tiết công ty");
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
        if (window.confirm("Bạn có chắc chắn muốn xóa công ty này không?")) {
            try {
                const res = await fetch(`http://localhost:5000/api/companies/${id}`, {
                    method: "DELETE",
                });
                if (!res.ok) throw new Error("Xóa thất bại");
                const deletedCompany = await res.json();
                setCompanies((prev) => prev.filter((com) => com.id !== id));
                alert("Đã xóa công ty thành công!");
            } catch (err) {
                alert("Lỗi khi xóa công ty: " + err.message);
            }
        }
    };

    const handleAddNew = () => {
        setShowForm(true);
        setIsEditing(false);
        setFormData({
            id: "", 
            name: "",
            name_en: "",
            tax_code: "",
            address: "",
            phone: "",
            email: "",
            legal_representative: "",
            business_type: "", 
            fiscal_year_start: "",
        })
    };

    const handleChange = (e) => {
        const {name, value} = e.target;
        setFormData({ ...formData, [name]: value});
    };

    const handleSave = async () => {
        if (!formData.name || !formData.company_id) {
            alert("Vui lòng nhập đủ thông tin công ty");
            return;
        }

        const newCompany = {
            company_id: formData.company_id || null,
            name: formData.name || null,
            name_en: formData.name || null,
            tax_code: formData.name || null,
            address: formData.address || null,
            phone: formData.phone || null,
            email: formData.email || null,
            legal_representative : formData.legal_representative || null,
            business_type: formData.business_type  || null,
            fiscal_year_start: formData.fiscal_year_start || null,
            // created_at: new Date().toISOString().slice(0, 19).replace("T", " "),
            created_at: formData.id ? formData.created_at : new Date().toISOString().slice(0, 19).replace("T", " "),
            // updated_at: null,
            updated_at: formData.id ? new Date().toISOString().slice(0, 19).replace("T", " ") : null,
            deleted_at: null,
        };

        try {
            const method = formData.id ? "PUT" : "POST";
            const url = formData.id
                ? `http://localhost:5000/api/companies/${formData.id}`
                : "http://localhost:5000/api/companies";

                const res = await fetch(url, {
                    method,
                    headers: {
                        "Content-Type": "application/json",
                        "Accept": "application/json",
                    },
                    body: JSON.stringify(newCompany),
                });

                if (!res.ok) throw new Error("Không thể lưu thông tin công ty");
                const data = await res.json();

                if (formData.id) {
                    setCompanies((prev) =>
                        prev.map((com) =>
                            com.id === formData.id ? data : com
                        )
                    );
                    alert("Cập nhật công ty thành công")
                } else {
                    setCompanies((prev) => [...prev, data]);
                    alert("Thêm công ty thành công");
                }

                setFormData({
                    name: "",
                    name_en: "",
                    tax_code: "",
                    address: "",
                    phone: "",
                    email: "",
                    legal_representative: "",
                    business_type: "",
                    fiscal_year_start: "",
                    id: null,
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
        <div className="company-container">
            {!showForm && !isViewing ? (
                <>
                    <div className="company-header">
                        <h4>Thông tin công ty</h4>
                        <button className="add-btn" onClick={handleAddNew}>Thêm mới</button>
                    </div>

                    <table className="company-table">
                        <thead>
                            <tr>
                                <th>STT</th>
                                <th>Mã công ty</th>
                                <th>Tên công ty</th>
                                <th>Mã số thuế</th>
                                <th>SĐT</th>
                                <th>Người đại diện</th>
                                <th>Loại hình kinh doanh</th>
                                <th>Địa chỉ</th>
                                <th>Hành động</th>
                            </tr>
                        </thead>
                        <tbody>
                            {companies.map((c, index) => (
                                <tr key={c.id}>
                                    <td>{index + 1}</td>
                                    <td>{c.id}</td>
                                    <td>{c.name}</td>
                                    <td>{c.tax_code}</td>
                                    <td>{c.phone}</td>
                                    <td>{c.legal_representative}</td>
                                    <td>{c.business_type}</td>
                                    <td>{c.address}</td>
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
                <div className="company-detail">
                    <h4>Chi tiết thông tin</h4>
                    {selectedCompany ? (
                        <div className="detail-grid">
                            <p><strong>Mã công ty:</strong> {selectedCompany.id}</p>
                            <p><strong>Tên công ty:</strong> {selectedCompany.name}</p>
                            <p><strong>Tên công ty (Tiếng Anh):</strong>{selectedCompany.name_en}</p>
                            <p><strong>Mã số thuế:</strong> {selectedCompany.tax_code}</p>
                            <p><strong>Địa chỉ</strong> {selectedCompany.address}</p>
                            <p><strong>Số điện thoại</strong> {selectedCompany.phone}</p>
                            <p><strong>Email</strong> {selectedCompany.email}</p>
                            <p><strong>Người đại diện</strong> {selectedCompany.legal_representative}</p>
                            <p><strong>Loại hình kinh doanh</strong> {selectedCompany.business_type}</p>
                            <p><strong>Năm tài chính</strong> {selectedCompany.fiscal_year_start}</p>
                        </div>
                    ) : (
                        <p>Đang tải dữ liệu ...</p>
                    )}
                    <div className="form-actions">
                        <button className="cancel-btn" onClick={() => setIsViewing(false)}>Quay lại</button>
                    </div>
                </div>
            ) : (
                <div className="company-form">
                    <h4>Thông tin khách hàng</h4>
                    <div className="form-grid">
                        <div class="row">
                            <div class="field">
                                <label>Mã công ty</label>
                                <input name="company_id" value={formData.id} onChange={handleChange} />
                            </div>
                            <div class="field">
                                <label>Tên công ty</label>
                                <input name="name" value={formData.name} onChange={handleChange} />
                            </div>
                            <div class="field">
                                <label>Tên công ty (Tiếng Anh)</label>
                                <input name="name_en" value={formData.name_en} onChange={handleChange} />
                            </div>
                        </div>

                        <div class="row">
                            <div class="field">
                                <label>Số điện thoại</label>
                                <input name="phone" value={formData.phone} onChange={handleChange} />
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
                                <label>Người đại diện</label>
                                <input name="legal_representative" value={formData.legal_representative} onChange={handleChange} />
                            </div>
                            <div class="field">
                                <label>Mã số thuế</label>
                                <input name="tax_code" value={formData.tax_code} onChange={handleChange} />
                            </div>
                            <div class="field">
                                <label>Loại hình kinh doanh</label>
                                <input name="business_type" value={formData.business_type} onChange={handleChange} />
                            </div>
                        </div>

                        <div class="row">
                            <div class="field">
                                <label>Năm tài chính</label>
                                <input name="fiscal_year_start" value={formData.fiscal_year_start} onChange={handleChange} />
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

export default CompanyList;
