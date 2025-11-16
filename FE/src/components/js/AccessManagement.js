import React, {useEffect, useState} from "react";
import { useNavigate } from "react-router-dom";
import "../css/AccessManagement.css";

function AccessManagement () {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        company_id: "",
        username: "",
        email: "",
        password_hash: "",
        full_name: "",
        role: 'VIEWER'
    });
    const [formError, setFormError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [editingUserId, setEditingUserId] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(null);
    const [deletingUser, setDeletingUser] = useState(null);

    useEffect(() => {
        fetch("http://localhost:5000/api/users")
            .then((res) => {
                if (!res.ok) throw new Error("Không thể tải danh sách người dùng");
                return res.json();
            })
            .then((data) => {
                setUsers(data);
                setLoading(false);
            })
            .catch((err) => {
                setError(err.message);
                setLoading(false);
            });
    }, []);

    const handleBack = () => {
        navigate("/dashboard");
    }

    const handleAddNew = () => {
        setIsEditMode(false);
        setEditingUserId(null);
        setShowModal(true);
        setFormData({
            company_id: "",
            username: "",
            email: "",
            password_hash: "",
            full_name: "",
            role: "VIEWER"
        });
        setFormData("");
    };

    const handleEdit = (user) => {
        setIsEditMode(true);
        setEditingUserId(user.id);
        setShowModal(true);
        setFormData({
            company_id: user.company_id,
            username: user.username,
            email: user.email,
            password: user.password_hash,
            full_name: user.full_name,
            role: user.role,
            is_active: user.is_active
        });
        setFormError("");
    };

    const handleDeleteClick = (user) => {
        setDeletingUser(user);
        setShowDeleteModal(true);
    };

    const handleDeleteConfirm = async () => {
        if (!deletingUser) return;

        setSubmitting(true);
        try {
            const response = await fetch(`http://localhost:5000/api/users/${deletingUser.id}`, {
                method: "DELETE",
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || "Không thể xóa người dùng");
            }
            
            // Đóng modal xóa
            setShowDeleteModal(false);
            setDeletingUser(null);
        } catch (err) {
            alert(`Lỗi: ${err.message}`);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteCancel = () => {
        setShowDeleteModal(false);
        setDeletingUser(null);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setIsEditMode(false);
        setEditingUserId(null);
        setFormError("");
        // setFormData("");
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormError("");
        setSubmitting(true);

        // Validate form
        if (!formData.company_id || !formData.username || !formData.email || 
            !formData.password || !formData.full_name) {
            setFormError("Vui lòng điền đầy đủ thông tin");
            setSubmitting(false);
            return;
        }

        try {
            const url = isEditMode 
                ? `http://localhost:5000/api/users/${editingUserId}`
                : "http://localhost:5000/api/users";
            
            const method = isEditMode ? "PUT" : "POST";

            const response = await fetch(url, {
                method: method,
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(formData)
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || "Có lỗi xảy ra");
            }
 
            // Đóng modal và reset form
            setShowModal(false);
            setIsEditMode(false);
            setEditingUserId(null);
            setFormData({
                company_id: "",
                username: "",
                email: "",
                password: "",
                full_name: "",
                role: "VIEWER",
                is_active: true
            });
        } catch (err) {
            setFormError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="access-container">
            <div className="access-content">
                <h2>Quản lý truy cập</h2>
                <button className="btn-add" onClick={handleAddNew}>Thêm mới</button>
                <button className="btn-back" onClick={handleBack}>Quay lại</button>

                {loading && <p>Đang tải dữ liệu...</p>}
                {error && <p style={{color: "red"}}>{error}</p>}

                {!loading && !error && (
                    <table className="access-table">
                        <thead>
                            <tr>
                                <th>STT</th>
                                <th>ID người dùng</th>
                                <th>Mã công ty</th>
                                <th>Tên đăng nhập</th>
                                <th>Email</th>
                                <th>Mật khẩu</th>
                                <th>Họ và tên</th>
                                <th>Quyền</th>
                                <th>Trạng thái</th>
                                <th>Ngày tạo</th>
                                <th>Hành động</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((user, index) => (
                                <tr key={user.id}>
                                    <td>{index + 1}</td>
                                    <td>{user.id}</td>
                                    <td>{user.company_id}</td>
                                    <td>{user.username}</td>
                                    <td>{user.email}</td>
                                    <td>{user.password_hash}</td>
                                    <td>{user.full_name}</td>
                                    <td>{user.role}</td>
                                    <td>{user.is_active ? "Hoạt động" : "Ngừng"}</td>
                                    <td>{new Date(user.created_at).toLocaleDateString()}</td>
                                    <td>
                                        <button className="btn-edit" onClick={() => handleEdit(user)}>Sửa</button>
                                        <button className="btn-delete" onClick={() => handleDeleteClick(user)}>Xóa</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* {showModal && (
                <div className="modal-overlay" onClick={handleCloseModal}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h3>Thêm người dùng mới</h3>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Mã công ty <span className="required">*</span></label>
                                <input
                                    type="text"
                                    name="company_id"
                                    value={formData.company_id}
                                    onChange={handleInputChange}
                                    placeholder="Nhập mã công ty"
                                />
                            </div>

                            <div className="form-group">
                                <label>Tên đăng nhập <span className="required">*</span></label>
                                <input
                                    type="text"
                                    name="username"
                                    value={formData.username}
                                    onChange={handleInputChange}
                                    placeholder="Nhập tên đăng nhập"
                                />
                            </div>

                            <div className="form-group">
                                <label>Email <span className="required">*</span></label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    placeholder="Nhập email"
                                />
                            </div>

                            <div className="form-group">
                                <label>Mật khẩu <span className="required">*</span></label>
                                <input
                                    type="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleInputChange}
                                    placeholder="Nhập mật khẩu"
                                />
                            </div>

                            <div className="form-group">
                                <label>Họ và tên <span className="required">*</span></label>
                                <input
                                    type="text"
                                    name="full_name"
                                    value={formData.full_name}
                                    onChange={handleInputChange}
                                    placeholder="Nhập họ và tên"
                                />
                            </div>

                            <div className="form-group">
                                <label>Quyền <span className="required">*</span></label>
                                <select
                                    name="role"
                                    value={formData.role}
                                    onChange={handleInputChange}
                                >
                                    <option value="VIEWER">VIEWER</option>
                                    <option value="ACCOUNTANT">ACCOUNTANT</option>
                                    <option value="ADMIN">ADMIN</option>
                                </select>
                            </div>

                            {formError && <p className="error-message">{formError}</p>}

                            <div className="modal-actions">
                                <button 
                                    type="submit" 
                                    className="btn-submit"
                                    disabled={submitting}
                                >
                                    {submitting ? "Đang xử lý..." : "Tạo mới"}
                                </button>
                                <button 
                                    type="button" 
                                    className="btn-cancel"
                                    onClick={handleCloseModal}
                                    disabled={submitting}
                                >
                                    Hủy
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )} */}

            {showModal && (
                <div className="modal-overlay" onClick={handleCloseModal}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h3>{isEditMode ? "Chỉnh sửa người dùng" : "Thêm người dùng mới"}</h3>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Mã công ty <span className="required">*</span></label>
                                <input
                                    type="text"
                                    name="company_id"
                                    value={formData.company_id}
                                    onChange={handleInputChange}
                                    placeholder="Nhập mã công ty"
                                />
                            </div>

                            <div className="form-group">
                                <label>Tên đăng nhập <span className="required">*</span></label>
                                <input
                                    type="text"
                                    name="username"
                                    value={formData.username}
                                    onChange={handleInputChange}
                                    placeholder="Nhập tên đăng nhập"
                                />
                            </div>

                            <div className="form-group">
                                <label>Email <span className="required">*</span></label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    placeholder="Nhập email"
                                />
                            </div>

                            <div className="form-group">
                                <label>Mật khẩu <span className="required">*</span></label>
                                <input
                                    type="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleInputChange}
                                    placeholder="Nhập mật khẩu"
                                />
                            </div>

                            <div className="form-group">
                                <label>Họ và tên <span className="required">*</span></label>
                                <input
                                    type="text"
                                    name="full_name"
                                    value={formData.full_name}
                                    onChange={handleInputChange}
                                    placeholder="Nhập họ và tên"
                                />
                            </div>

                            <div className="form-group">
                                <label>Quyền <span className="required">*</span></label>
                                <select
                                    name="role"
                                    value={formData.role}
                                    onChange={handleInputChange}
                                >
                                    <option value="VIEWER">VIEWER</option>
                                    <option value="ACCOUNTANT">ACCOUNTANT</option>
                                    <option value="ADMIN">ADMIN</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label className="checkbox-label">
                                    <input
                                        type="checkbox"
                                        name="is_active"
                                        checked={formData.is_active}
                                        onChange={handleInputChange}
                                    />
                                    <span>Trạng thái hoạt động</span>
                                </label>
                            </div>

                            {formError && <p className="error-message">{formError}</p>}

                            <div className="modal-actions">
                                <button 
                                    type="submit" 
                                    className="btn-submit"
                                    disabled={submitting}
                                >
                                    {submitting ? "Đang xử lý..." : (isEditMode ? "Cập nhật" : "Tạo mới")}
                                </button>
                                <button 
                                    type="button" 
                                    className="btn-cancel"
                                    onClick={handleCloseModal}
                                    disabled={submitting}
                                >
                                    Hủy
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Xác nhận Xóa */}
            {showDeleteModal && (
                <div className="modal-overlay" onClick={handleDeleteCancel}>
                    <div className="modal-content modal-delete" onClick={(e) => e.stopPropagation()}>
                        <h3>Xác nhận xóa</h3>
                        <p>Bạn có chắc chắn muốn xóa người dùng <strong>{deletingUser?.full_name}</strong> không?</p>
                        <p className="delete-warning">Hành động này không thể hoàn tác!</p>
                        
                        <div className="modal-actions">
                            <button 
                                className="btn-submit btn-danger"
                                onClick={handleDeleteConfirm}
                                disabled={submitting}
                            >
                                {submitting ? "Đang xóa..." : "Xóa"}
                            </button>
                            <button 
                                className="btn-cancel"
                                onClick={handleDeleteCancel}
                                disabled={submitting}
                            >
                                Hủy
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AccessManagement;