import React, {useEffect, useState} from "react";
import {useParams, useNavigate} from "react-router-dom";
import "../css/EditJournal.css";

function EditJournal() {
    const {id} = useParams();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        so_but_toan: "",
        ngay_chung_tu: "",
        so_chung_tu_goc: "",
        loai_nghiep_vu: "",
        dien_giai: "",
        trang_thai: "",
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchJournal = async () => {
            try {
                const res = await fetch(`http://localhost:5000/api/journal_entries/${id}/details`);
                if (!res.ok) throw new Error("Không tìm thấy chứng từ");
                const data = await res.json();

                setFormData({
                    so_but_toan: data.so_but_toan || "",
                    ngay_chung_tu: data.ngay_chung_tu ? data.ngay_chung_tu.split("T")[0] : "",
                    so_chung_tu_goc: data.so_chung_tu_goc || "",
                    loai_nghiep_vu: data.loai_nghiep_vu || "",
                    dien_giai: data.dien_giai || "",
                    trang_thai: data.trang_thai || "",
                });
                setLoading(false);
            } catch (err) {
                console.error(err);
                setError(err.message);
                setLoading(false);
            }
        };
        fetchJournal();
    }, [id]);

    const handleChange = (e) => {
        const {name, value} = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch (`http://localhost:5000/api/journal_entries/${id}`, {
                method: "PUT",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify(formData),
            });

            if (!res.ok) throw new Error("Cập nhật thất bại");
            alert("Cập nhật chứng từ thành công");
            navigate("/dashboard");
        } catch (err) {
            console.error("Lỗi khi cập nhật", err);
            alert("Không thể cập nhật chứng từ");
        }
    };

    if (loading) return <p>Đang tải dữ liệu...</p>;
    if (error) return <p style={{color: "red"}}>{error}</p>;

    return (
        <div className="edit-container">
            <h3>Chỉnh sửa chứng từ #{id}</h3>
            <form onSubmit={handleSubmit} className="edit-form">
                <label>
                    Số bút toán
                    <input type="text" name="so_but_toan" value={formData.so_but_toan} onChange={handleChange} disabled/>
                </label>
                <label>
                    Ngày chứng từ
                    <input type="date" name="ngay_chung_tu" value={formData.ngay_chung_tu} onChange={handleChange}/>
                </label>
                <label>
                    Số chứng từ gốc
                    <input type="text" name="so_chung_tu_goc" value={formData.so_chung_tu_goc} onChange={handleChange}/>
                </label>
                <label>
                    Loại nghiệp vụ
                    <input type="text" name="loai_nghiep_vu" value={formData.loai_nghiep_vu} onChange={handleChange}/>
                </label>
                <label>
                    Diễn giải
                    <textarea name="dien_giai" value={formData.dien_giai} onChange={handleChange} rows="3"></textarea>
                </label>
                <label>
                    Trạng thái
                    <select name="trang_thai" value={formData.trang_thai} onChange={handleChange}>
                        <option value="">-- Chọn trạng thái --</option>
                        <option value="Chờ duyệt">Chờ duyệt</option>
                        <option value="Đã duyệt">Đã duyệt</option>
                        <option value="Đã hủy">Đã hủy</option>
                    </select>
                </label>

                <div className="form-buttons">
                    <button type="submit" className="save-btn">Lưu thay đổi</button>
                    <butotn type="button" className="cancel-btn" onClick={() => navigate("/dashboard")}>Quay lại</butotn>
                </div>
            </form>
        </div>
    );
}

export default EditJournal;