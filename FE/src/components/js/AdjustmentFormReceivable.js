import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "../css/AdjustmentFormReceivable.css";

function AdjustmentForm() {
    const location = useLocation();
    const navigate = useNavigate();

    // Lấy tham số hóa đơn và khách hàng từ URL
    const queryParams = new URLSearchParams(location.search);
    const invoiceNumber = queryParams.get("invoice") || "Chưa chọn";
    const customerName = queryParams.get("customer") || "Không xác định";

    // Dữ liệu form
    const [formData, setFormData] = useState({
        adjustmentType: "",
        adjustmentDate: "",
        referenceNumber: "",
        description: "",
        adjustmentAmount: "",
        vatAmount: "",
        totalAdjustment: "",
    });

    // Tự động tính tổng tiền điều chỉnh
    useEffect(() => {
        const total =
        (parseFloat(formData.adjustmentAmount) || 0) +
        (parseFloat(formData.vatAmount) || 0);
        setFormData((prev) => ({
        ...prev,
        totalAdjustment: total.toFixed(0),
        }));
    }, [formData.adjustmentAmount, formData.vatAmount]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const adjustmentData = {
            invoiceNumber,
            customerName,
            ...formData,
        };

        // Gửi dữ liệu sang backend (POST /api/adjustments)
        console.log("Dữ liệu điều chỉnh gửi đi:", adjustmentData);

        alert("Phiếu điều chỉnh công nợ đã được lưu thành công!");
        navigate("/dashboard"); // Quay lại màn hình công nợ
    };

    return (
        <div className="adjustment-container">
        <h2>Phiếu Điều Chỉnh Công Nợ Phải Thu</h2>

        {/* --- Thông tin tham chiếu --- */}
        <div className="info-section">
            <h4>Thông tin tham chiếu</h4>
            <div className="info-row">
            <label>Khách hàng:</label>
            <input type="text" value={customerName} disabled />
            </div>
            <div className="info-row">
            <label>Hóa đơn gốc số:</label>
            <input type="text" value={invoiceNumber} disabled />
            </div>
        </div>

        {/* --- Thông tin chứng từ điều chỉnh --- */}
        <div className="form-section">
            <h4>Thông tin chứng từ điều chỉnh</h4>

            <div className="form-row">
            <label>Loại điều chỉnh:</label>
            <select
                name="adjustmentType"
                value={formData.adjustmentType}
                onChange={handleChange}
                required
            >
                <option value="">-- Chọn loại điều chỉnh --</option>
                <option value="return">Hàng bán trả lại</option>
                <option value="discount">Giảm giá hàng bán</option>
                <option value="correction">Điều chỉnh sai sót</option>
            </select>
            </div>

            <div className="form-row">
            <label>Ngày điều chỉnh:</label>
            <input
                type="date"
                name="adjustmentDate"
                value={formData.adjustmentDate}
                onChange={handleChange}
                required
            />
            </div>

            <div className="form-row">
            <label>Số chứng từ điều chỉnh:</label>
            <input
                type="text"
                name="referenceNumber"
                value={formData.referenceNumber}
                onChange={handleChange}
                placeholder="VD: HĐĐC-001"
                required
            />
            </div>

            <div className="form-row">
            <label>Diễn giải:</label>
            <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="VD: Giảm 10% do dịch vụ không đạt..."
            />
            </div>
        </div>

        {/* --- Chi tiết điều chỉnh --- */}
        <div className="details-section">
            <h4>Chi tiết điều chỉnh</h4>

            <table className="adjustment-table">
            <thead>
                <tr>
                <th>Diễn giải</th>
                <th>Số tiền điều chỉnh</th>
                <th>Thuế GTGT</th>
                <th>Tổng tiền điều chỉnh</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                <td>
                    <input
                    type="text"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    />
                </td>
                <td>
                    <input
                    type="number"
                    name="adjustmentAmount"
                    value={formData.adjustmentAmount}
                    onChange={handleChange}
                    placeholder="-5000000"
                    />
                </td>
                <td>
                    <input
                    type="number"
                    name="vatAmount"
                    value={formData.vatAmount}
                    onChange={handleChange}
                    placeholder="-500000"
                    />
                </td>
                <td>
                    <input
                    type="text"
                    value={formData.totalAdjustment}
                    readOnly
                    />
                </td>
                </tr>
            </tbody>
            </table>
        </div>

        <div className="form-actions">
            <button className="save-btn" onClick={handleSubmit}>Lưu điều chỉnh</button>
            <button className="cancel-btn" onClick={() => navigate("/debt")}>Quay lại</button>
        </div>
        </div>
    );
}

export default AdjustmentForm;
