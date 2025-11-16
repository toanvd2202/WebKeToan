import React, {useEffect, useState} from "react";
import { useNavigate } from "react-router-dom";
import "../css/AddReceipt.css";

function AddReceipt() {
    const navigate = useNavigate();
    const [customers, setCustomers] = useState([]);
    const [cashAccounts, setCashAccounts] = useState([]);
    const [contraAccounts, setContraAccounts] = useState([]);
    const [accounts, setAccounts] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [receipts, setReceipts] = useState([]);
    const [formData, setFormData] = useState({
        customer_id: "",
        entry_number: "",
        reference_no: "",
        ngayThuTien: "",
        entry_date: "",
        ngayHachToan: "",
        soTien: "",
        taiKhoanQuy: "",
        taiKhoanDoiUng: "",
        description: "",
        account_number: "",
    });

    useEffect(() => {
        fetch("http://localhost:5000/api/customers")
            .then(res => res.json())
            .then(data => setCustomers(data))
            .catch(err => console.error("Lỗi khi tải khách hàng", err));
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

    // Lay danh sach tai khoan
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
        // const company_id = userInfo?.maCongTy || userInfo?.company_id;
        const idNguoiDung = userInfo?.idNguoiDung;

        const company_id = 100;

        if (!formData.customer_id || formData.customer_id === "") {
            alert("Vui lòng chọn khách hàng");
            return;
        }

        const newReceipt = {
            entry_number: formData.entry_number,
            entry_date: formData.entry_date,
            reference_no: formData.reference_no,
            description: formData.description,
            reference_type: "Phiếu thu",
            status: "POSTED",
            created_by: idNguoiDung, // hoặc ID user đăng nhập
            taiKhoanQuy: formData.taiKhoanQuy,
            taiKhoanDoiUng: formData.taiKhoanDoiUng,
            soTien: parseFloat(formData.soTien),
            ngayHachToan: formData.ngayHachToan,
            ngayThuTien: formData.ngayThuTien,
            customer_id: formData.customer_id,
            company_id: company_id,
            account_number: formData.account_number,
        };

        console.log("Payload gửi đi:", newReceipt);

        try {
            const res = await fetch("http://localhost:5000/api/journal_entries", {
                method: "POST",
                headers: { 
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                },
                body: JSON.stringify(newReceipt)
            });

            if (!res.ok) throw new Error("Không thể lưu phiếu thu");
            const data = await res.json();

            alert("Đã lưu phiếu thu thành công!");
            window.dispatchEvent(new Event("refreshJournal"));
            window.dispatchEvent(new Event("refreshDebt"));
            navigate("/dashboard");
            setReceipts((prev) => [...prev, data.receipt]);
            // console.log("ID phiếu thu mới:", data.journal_entry_id);

            setFormData({
                customer_id: "",
                entry_number: "",
                entry_date: "",
                reference_no: "",
                description: "",
                ngayHachToan: "",
                ngayThuTien: "",
                taiKhoanQuy: "",
                taiKhoanDoiUng: "",
                soTien: "",
                account_number: "",
            });
            setFormData(false);
        } catch (err) {
            alert("Lỗi khi lưu phiếu thu: " + err.message);
        }
    };


    return (
        <div className="receipt-container">
            <h3>Thêm phiếu thu</h3>
            <div className="form-container">
                <div className="form-row">
                    <label>Khách hàng</label>
                    <select name="customer_id" value={formData.customer_id} onChange={handleChange}>
                        <option value="">--Chọn khách hàng--</option>
                        {customers.map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                    </select>

                    <label>Mã chứng từ</label>
                    <input name="entry_number" value={formData.entry_number} onChange={handleChange}/>

                    <label>Ngày lập chứng từ</label>
                    <input name="entry_date" type="date" value={formData.entry_date} onChange={handleChange}/>

                    <label>Tài khoản quỹ</label>
                    {/* <input name="taiKhoanQuy" value={formData.taiKhoanQuy} onChange={handleChange}/> */}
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
                    <label>Số chứng từ gốc</label>
                    <input name="reference_no" value={formData.reference_no} onChange={handleChange}/>

                    <label>Số tài khoản</label>
                    <select name="account_number" value={formData.account_number} onChange={handleChange}>
                        <option value="">--Chọn tài khoản--</option>
                        {accounts.map(a => (
                            <option key={a.id} value={a.account_number}>{a.account_number} - {a.name_vn}</option>
                        ))}
                    </select>

                    <label>Tài khoản đối ứng</label>
                    {/* <input name="taiKhoanDoiUng" value={formData.taiKhoanDoiUng} onChange={handleChange}/> */}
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
                    <label>Ngày thu tiền</label>
                    <input name="ngayThuTien" type="date" value={formData.ngayThuTien} onChange={handleChange}/>

                    <label>Số tiền</label>
                    <input name="soTien" type="number" value={formData.soTien} onChange={handleChange}/>

                    <label>Ngày hạch toán</label>
                    <input name="ngayHachToan" type="date" value={formData.ngayHachToan} onChange={handleChange}/>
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

export default AddReceipt;