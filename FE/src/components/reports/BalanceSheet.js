import React from "react";
import "./BalanceSheet.css";

function BalanceSheet() {
    return (
        <div className="balance-sheet">
        <h2>BẢNG CÂN ĐỐI KẾ TOÁN</h2>

        <table className="balance-table">
            <thead>
            <tr>
                <th colSpan="2">PHẦN I - TÀI SẢN</th>
                <th colSpan="2">PHẦN II - NGUỒN VỐN</th>
            </tr>
            <tr>
                <th>Chỉ tiêu</th>
                <th>Số liệu</th>
                <th>Chỉ tiêu</th>
                <th>Số liệu</th>
            </tr>
            </thead>

            <tbody>
            <tr className="section-row">
                <td colSpan="2" className="section-title">I. TÀI SẢN NGẮN HẠN</td>
                <td colSpan="2" className="section-title">I. NỢ PHẢI TRẢ</td>
            </tr>

            <tr>
                <td>1. Tiền mặt</td>
                <td>
                <div>Số đầu kỳ: 100.000</div>
                <div>Số cuối kỳ: 200.000</div>
                </td>
                <td>1. Vay và nợ thuế Tài chính</td>
                <td>
                <div>Số đầu kỳ: 150.000</div>
                <div>Số cuối kỳ: 300.000</div>
                </td>
            </tr>

            <tr>
                <td>2. Tiền gửi ngân hàng</td>
                <td>
                <div>Số đầu kỳ: 250.000</div>
                <div>Số cuối kỳ: 180.000</div>
                </td>
                <td>2. Phải trả người bán</td>
                <td>
                <div>Số đầu kỳ: 160.000</div>
                <div>Số cuối kỳ: 120.000</div>
                </td>
            </tr>

            <tr>
                <td>3. Phải thu đối với khách hàng</td>
                <td>
                <div>Số đầu kỳ: 120.000</div>
                <div>Số cuối kỳ: 160.000</div>
                </td>
                <td>3. Phải trả người lao động</td>
                <td>
                <div>Số đầu kỳ: 240.000</div>
                <div>Số cuối kỳ: 220.000</div>
                </td>
            </tr>

            <tr>
                <td>4. Nguyên vật liệu</td>
                <td>
                <div>Số đầu kỳ: 300.000</div>
                <div>Số cuối kỳ: 220.000</div>
                </td>
                <td>4. Vốn đầu tư của chủ sở hữu</td>
                <td>
                <div>Số đầu kỳ: 800.000</div>
                <div>Số cuối kỳ: 900.000</div>
                </td>
            </tr>

            <tr>
                <td>5. Tài sản cố định hữu hình</td>
                <td>
                <div>Số đầu kỳ: 800.000</div>
                <div>Số cuối kỳ: 900.000</div>
                </td>
                <td>5. Lợi nhuận sau thuế chưa PP</td>
                <td>
                <div>Số đầu kỳ: 120.000</div>
                <div>Số cuối kỳ: 120.000</div>
                </td>
            </tr>

            <tr className="total-row">
                <td><strong>TỔNG CỘNG TÀI SẢN</strong></td>
                <td>
                <div><strong>Số đầu kỳ:</strong> 1.570.000</div>
                <div><strong>Số cuối kỳ:</strong> 1.660.000</div>
                </td>
                <td><strong>TỔNG CỘNG NGUỒN VỐN</strong></td>
                <td>
                <div><strong>Số đầu kỳ:</strong> 1.570.000</div>
                <div><strong>Số cuối kỳ:</strong> 1.660.000</div>
                </td>
            </tr>
            </tbody>
        </table>
        </div>
    );
}

export default BalanceSheet;
