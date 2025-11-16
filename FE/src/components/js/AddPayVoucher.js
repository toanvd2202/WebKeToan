import React, {useEffect, useState} from "react";
import { useNavigate } from "react-router-dom";
import "../css/AddPayVoucher.css";

function AddPayVoucher() {
    const navigate = useNavigate();
    const [companies, setCompanies] = useState([]);
    const [cashAccounts, setCashAccounts] = useState([]);
    const [contraAccounts, setContraAccounts] = useState([]);
    const [accounts, setAccounts] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [payments, setPayments] = useState([]);
    const [formData, setFormData] = useState({
        company_id: "",
        entry_number: "",
        reference_no: "",
        ngayChiTien: "",
        entry_date: "",
        ngayHachToan: "",
        soTien: "",
        taiKhoanQuy: "",
        taiKhoanDoiUng: "",
        description:"", 
        account_number: "",
    });

    useEffect(() => {
        fetch("http://localhost:5000/api/companies")
            .then(res => res.json())
            .then(data => setCompanies(data))
            .catch(err => console.error("Lỗi khi tải công ty", err))
    }, []);

    useEffect(() => {
        setCashAccounts([
            {code: "131", name:"Phải thu của khách hàng"},
            {code: "511", name:"Chi phí bán hàng"},
            {code: "33311", name:"Thuế GTGT"},
            {code: "1111", name:"Tiền Việt Nam"},
            {code: "1112", name:"Ngoại tệ"},
            {code: "121", name:"Chứng khoán kinh doanh"},
            {code: "141", name:"Tạm ứng"},
            {code: "152", name:"Nguyên liệu, vật liệu"},
            {code: "155", name:"Thành phẩm"},
            {code: "156", name:"Hàng hóa"}
        ]);

        setContraAccounts([
            {code: "1111", name: "Tiền mặt VND"},
            {code: "1112", name: "Ngoại tệ"}
        ]);
    }, []);

    //Lay danh sach tai khoan
    useEffect(() => {
        fetch("http://localhost:5000/api/accounts")
            .then(res => res.json())
            .then(data => setAccounts(data))
            .catch(err => console.error("Lỗi khi tải tài khoản", err));
    }, []);

    const handleChange = (e) => {
        const {name, value} = e.target;
        setFormData({ ...formData, [name]: value});
    };

    const handleSave = async () => {
        const userInfo = JSON.parse(localStorage.getItem("userInfo"));
        const idNguoiDung = userInfo?.idNguoiDung;

        const company_id = 100;

        // if (!formData.customer_id || formData.customer_id === "") {
        //     alert("Vui lòng chọn khách hàng");
        //     return;
        // }

        const newPayment = {
            entry_number: formData.entry_number,
            entry_date: formData.entry_date,
            reference_no: formData.reference_no,
            description: formData.description,
            reference_type: "Phiếu chi",
            status: "POSTED",
            created_by: idNguoiDung, // hoặc ID user đăng nhập
            taiKhoanQuy: formData.taiKhoanQuy,
            taiKhoanDoiUng: formData.taiKhoanDoiUng,
            ngayHachToan: formData.ngayHachToan,
            ngayChiTien: formData.ngayChiTien,
            soTien: formData.soTien,
            account_number: formData.account_number,
            customer_id: formData.customer_id,
            company_id: formData.company_id,
        };

        try {
            const res = await fetch("http://localhost:5000/api/payment_vouchers", {
                method: "POST",
                headers: { 
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                },
                body: JSON.stringify(newPayment)
            });

            if (!res.ok) throw new Error("Không thể lưu phiếu chi");
            const data = await res.json();

            alert("Đã lưu phiếu chi thành công!");
            window.dispatchEvent(new Event("refreshJournal"));
            window.dispatchEvent(new Event("refreshDebt"));
            navigate("/dashboard");
            setPayments((prev) => [...prev, data.payment]);
            // console.log("ID phiếu thu mới:", data.journal_entry_id);

            // navigate("/"); // Quay lại Dashboard
            setFormData({
                entry_number: "",
                entry_date: "",
                reference_no: "",
                description: "",
                ngayHachToan: "",
                ngayChiTien: "",
                taiKhoanQuy: formData.taiKhoanQuy,
                taiKhoanDoiUng: formData.taiKhoanDoiUng,
                soTien: formData.soTien,
                account_number: "",
            });
            setFormData(false);
        } catch (err) {
            alert("Lỗi khi lưu phiếu chi: " + err.message);
        }
    };

    return (
        <div className="voucher-container">
            <h3>Thêm phiếu chi</h3>
            <div className="form-container">
                <div className="form-row">
                    <label>Công ty</label>
                    <select name="company_id" value={formData.company_id} onChange={handleChange}>
                        <option value="">--Chọn công ty--</option>
                        {companies.map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                    </select>

                    <label>Mã chứng từ</label>
                    <input name="entry_number" value={formData.entry_number} onChange={handleChange}/>

                    <label>Số tài khoản</label>
                    <select name="account_number" value={formData.account_number} onChange={handleChange}>
                        <option value="">--Chọn tài khoản--</option>
                        {accounts.map(a => (
                            <option key={a.id} value={a.account_number}>{a.account_number} - {a.name_vn}</option>
                        ))}
                    </select>

                    <label>Tài khoản đối ứng</label>
                    <select name="taiKhoanDoiUng" value={formData.taiKhoanDoiUng} onChange={handleChange}>
                        <option value="">--Chọn tài khoản đối ứng--</option>
                        {contraAccounts.map(acc => (
                            <option key={acc.code} value={acc.code}>
                                {acc.code} - {acc.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="form-row">
                    <label>Số chứng từ gốc</label>
                    <input name="reference_no" value={formData.reference_no} onChange={handleChange}/>

                    <label>Ngày lập chứng từ</label>
                    <input name="entry_date" type="date" value={formData.entry_date} onChange={handleChange}/>

                    <label>Tài khoản quỹ</label>
                    <select name="taiKhoanQuy" value={formData.taiKhoanQuy} onChange={handleChange}>
                        <option value="">--Chọn tài khoản quỹ--</option>
                        {cashAccounts.map(acc => (
                            <option key={acc.code} value={acc.code}>
                                {acc.code} - {acc.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="form-row">
                    <label>Ngày chi tiền</label>
                    <input name="ngayChiTien" type="date" value={formData.ngayChiTien} onChange={handleChange}/>

                    <label>Ngày hạch toán</label>
                    <input name="ngayHachToan" type="date" value={formData.ngayHachToan} onChange={handleChange}/>

                    <label>Số tiền</label>
                    <input name="soTien" type="number" value={formData.soTien} onChange={handleChange}/>
                </div>

                <div className="form-row full">
                    <label>Diễn giải</label>
                    <input name="description" value={formData.description} onChange={handleChange}/>
                </div>

                <div class="button-group">
                    <button onClick={handleSave}>Lưu</button>
                    <button onClick={() => navigate(-1)}>Hủy</button>
                </div>
            </div>
        </div>
    );
}

export default AddPayVoucher;