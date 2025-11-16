import React, { useEffect, useState } from "react";
import "../css/Debt.css";

function Debt() {
    const [activeTab, setActiveTab] = useState("phaiThu");
    const [debtsPhaiThu, setDebtsPhaiThu] = useState([]);
    const [debtsPhaiTra, setDebtsPhaiTra] = useState([]);
    
    const [selectedInvoice, setSelectedInvoice] = useState(null);
    const [invoiceDetailsPhaiThu, setInvoiceDetailsPhaiThu] = useState(null);
    const [invoiceDetailsPhaiTra, setInvoiceDetailsPhaiTra] = useState(null);
    const [reloadTrigger, setReloadTrigger] = useState(0);

    // useEffect(() => {
    //     if (activeTab === "phaiThu"){
    //         fetch("http://localhost:5000/api/debts/receivables")
    //             .then(res => res.json())
    //             .then(data => setDebtsPhaiThu(data))
    //             .catch(err => console.error("Lỗi khi tải dữ liệu công nợ", err));
    //     } else {
    //         fetch("http://localhost:5000/api/debts/payables")
    //             .then(res => res.json())
    //             .then(data => setDebtsPhaiTra(data))
    //             .catch(err => console.error("Lỗi khi tải dữ liệu công nợ phải trả", err));
    //     }
    // }, [activeTab]);

    // Helper function để load data dựa trên tab
    const loadData = (tab) => {
        if (tab === "phaiThu") {
            fetch("http://localhost:5000/api/debts/receivables")
                .then(res => res.json())
                .then(data => setDebtsPhaiThu(data))
                .catch(err => console.error("Lỗi khi tải dữ liệu công nợ", err));
        } else {
            fetch("http://localhost:5000/api/debts/payables")
                .then(res => res.json())
                .then(data => setDebtsPhaiTra(data))
                .catch(err => console.error("Lỗi khi tải dữ liệu công nợ phải trả", err));
        }
    };

    // useEffect(() => {
    //     fetch("http://localhost:5000/api/debts/receivables")
    //         .then(res => res.json())
    //         .then(data => setDebtsPhaiThu(data));
    // }, [activeTab, reloadTrigger]);

    // useEffect(() => {
    //     const handler = () => setReloadTrigger(prev => prev + 1);
    //     window.addEventListener("refreshDebt", handler);
    //     return () => window.removeEventListener("refreshDebt", handler);
    // }, []);

    // Load data khi tab hoặc reloadTrigger thay đổi
    useEffect(() => {
        loadData(activeTab);
    }, [activeTab, reloadTrigger]);

    // Event listener cho refreshDebt (sẽ reload tab hiện tại)
    useEffect(() => {
        const handler = () => setReloadTrigger(prev => prev + 1);
        window.addEventListener("refreshDebt", handler);
        return () => window.removeEventListener("refreshDebt", handler);
    }, []);

    const currentData = activeTab === "phaiThu" ? debtsPhaiThu : debtsPhaiTra;

    const handleRowClick = (invoice) => {
        setSelectedInvoice(invoice);
        const endpoint = 
            activeTab === "phaiThu"
                ? `http://localhost:5000/api/invoices/${invoice.invoice_number}/details`
                : `http://localhost:5000/api/payables/${invoice.invoice_number}/details`;

        fetch(endpoint)
            .then((res) => res.json())
            .then((data) => {
                if (activeTab === "phaiThu"){
                    setInvoiceDetailsPhaiThu(data);
                } else {
                    setInvoiceDetailsPhaiTra(data);
                }
            })
            .catch((err) => console.error("Lỗi tải chi tiết công nợ", err));
    };

    const calcTotal = (field) =>
        currentData.reduce((sum, d) => sum + Number(d[field] || 0), 0);

    const handleCreateAdjustment = (invoice) => {
        if (!invoice) {
            alert("Vui lòng chọn hóa đơn trước khi tạo điều chỉnh");
            return;
        }
        const customerName = invoice.customer_name || invoice.company_name || "Không xác định";

        //window.location.href = `/adjustment?invoice=${encodeURIComponent(invoice.invoice_number)}&customer=${encodeURIComponent(customerName)}&type=${activeTab}`;
        if (activeTab === "phaiThu") {
            window.location.href = `/adjustment-receivable?invoice=${encodeURIComponent(invoice.invoice_number)}&customer=${encodeURIComponent(customerName)}&type=phaiThu`;
        } else {
            window.location.href = `/adjustment-payable?invoice=${encodeURIComponent(invoice.invoice_number)}&customer=${encodeURIComponent(customerName)}&type=phaiTra`;
    }
};

    return (
        <div className="debt-container">
            <div className="debt-tabs">
                <button className={activeTab === "phaiThu" ? "active" : ""} onClick={() => setActiveTab("phaiThu")}>Công nợ phải thu</button>
                <button className={activeTab === "phaiTra" ? "active" : ""} onClick={() => setActiveTab("phaiTra")}>Công nợ phải trả</button>
            </div>

            <section className="info-section">
                <h4>Thông tin chung</h4>
                <div className="info-grid">
                    <div>
                        <label>Chọn đối tượng</label>
                        <input defaultValue={activeTab === "phaiThu" ? "Khách hàng" : "Nhà cung cấp"} readOnly/>
                    </div>
                    <div>
                        <label>Số hợp đồng</label>
                        <input value={selectedInvoice?.invoice_number || ""} readOnly/>
                    </div>
                    <div>
                        <label>Ngày đến hạn</label>
                        <input value={selectedInvoice ? new Date(selectedInvoice.due_date).toLocaleDateString() : ""} readOnly/>
                    </div>
                    <div>
                        <label>Trạng thái công nợ</label>
                        <input value={selectedInvoice?.status || ""} readOnly/>
                    </div>
                </div>
            </section>

            <section className="summary-section">
                <div>
                    <label>{activeTab === "phaiThu" ? "Tổng phải thu" : "Tổng phải trả"}</label>
                    <input value={calcTotal("total_amount")} readOnly/>
                </div>
                <div>
                    <label>{activeTab === "phaiThu" ? "Đã thu" : "Đã trả"}</label>
                    <input value={calcTotal("paid_amount")} readOnly/>
                </div>
                <div>
                    <label>{activeTab === "phaiThu" ? "Còn phải thu" : "Còn phải trả"}</label>
                    <input value={calcTotal("remaining_amount")} readOnly/>
                </div>
            </section>

            <section className="table-section">
                <table>
                    <thead>
                        <tr>
                            <th>STT</th>
                            <th>{activeTab === "phaiThu" ? "Khách hàng" : "Nhà cung cấp"}</th>
                            <th>Số hợp đồng</th>
                            <th>{activeTab === "phaiThu" ? "Tổng nợ" : "Tổng phải trả"}</th>
                            <th>{activeTab === "phaiThu" ? "Đã thu" : "Đã trả"}</th>
                            <th>Còn lại</th>
                            <th>Ngày đến hạn</th>
                            <th>Trạng thái</th>
                        </tr>
                    </thead>
                    <tbody>
                        {currentData.map((d, index) => (
                            <tr key={index} onClick={() => handleRowClick(d)} className={selectedInvoice?.invoice_number === d.invoice_number ? "selected-row" : ""}>
                                <td>{index + 1}</td>
                                <td>{activeTab === "phaiThu" ? d.customer_name : d.company_name}</td>
                                <td>{d.invoice_number}</td>
                                <td>{d.total_amount}</td>
                                {/* <td>{activeTab === "phaiThu" ? d.daThu : d.daTra}</td> */}
                                <td>{d.paid_amount}</td>
                                <td>{d.remaining_amount}</td>
                                <td>{new Date(d.due_date).toLocaleDateString()}</td>
                                <td>{d.status}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </section>

            {activeTab === "phaiThu" && invoiceDetailsPhaiThu && (
                <section className="details-section">
                    <h4>Chi tiết công nợ phải thu</h4>
                    <button className="adjust-btn" onClick={() => handleCreateAdjustment(selectedInvoice)}>Tạo điều chỉnh</button>
                    <h5>Hạng mục hóa đơn</h5>
                    <table>
                        <thead>
                            <tr>
                                <th>Mô tả</th>
                                <th>Số lượng</th>
                                <th>Đơn giá</th>
                                <th>Thuế (%)</th>
                                <th>Thuế (VND)</th>
                                <th>Tổng dòng</th>
                            </tr>
                        </thead>
                        <tbody>
                            {invoiceDetailsPhaiThu?.lines?.map((line) => (
                                <tr key={line.id}>
                                    <td>{line.description}</td>
                                    <td>{line.quantity}</td>
                                    <td>{line.unit_price}</td>
                                    <td>{line.tax_rate}</td>
                                    <td>{line.tax_amount}</td>
                                    <td>{line.line_total}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <h5>Thanh toán</h5>
                    <table>
                        <thead>
                            <tr>
                                <th>Mã thanh toán</th>
                                <th>Số tiền</th>
                                <th>Ngày thanh toán</th>
                                <th>Phương thức thanh toán</th>
                                <th>Ghi chú</th>
                            </tr>
                        </thead>
                        <tbody>
                            {invoiceDetailsPhaiThu?.payments?.map((p) => (
                                <tr key={p.id}>
                                    <td>{p.id}</td>
                                    <td>{p.amount_applied}</td>
                                    <td>{new Date(p.created_at).toLocaleDateString()}</td>
                                    <td>{p.payment_method}</td>
                                    <td>{p.notes}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </section>
            )}

            {activeTab === "phaiTra" && invoiceDetailsPhaiTra && (
                <section className="details-section">
                    <h4>Chi tiết công nợ phải trả</h4>
                    <button className="adjust-btn" onClick={() => handleCreateAdjustment(selectedInvoice)}>Tạo điều chỉnh</button>
                    <h5>Hạng mục hóa đơn</h5>
                    <table>
                        <thead>
                            <tr>
                                <th>Mô tả</th>
                                <th>Số lượng</th>
                                <th>Đơn giá</th>
                                <th>Thuế (%)</th>
                                <th>Thuế (VND)</th>
                                <th>Tổng dòng</th>
                            </tr>
                        </thead>
                        <tbody>
                            {invoiceDetailsPhaiTra?.lines?.map((line) => (
                                <tr key={line.id}>
                                    <td>{line.description}</td>
                                    <td>{line.quantity}</td>
                                    <td>{line.unit_price}</td>
                                    <td>{line.tax_rate}</td>
                                    <td>{line.tax_amount}</td>
                                    <td>{line.line_total}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <h5>Thanh toán</h5>
                    <table>
                        <thead>
                            <tr>
                                <th>Mã thanh toán</th>
                                <th>Số tiền</th>
                                <th>Ngày thanh toán</th>
                                <th>Phương thức</th>
                                <th>Ghi chú</th>
                            </tr>
                        </thead>
                        <tbody>
                            {invoiceDetailsPhaiTra?.payments?.map((p) => (
                                <tr key = {p.id}>
                                    <td>{p.id}</td>
                                    <td>{p.amount_applied}</td>
                                    <td>{new Date(p.created_at).toLocaleDateString()}</td>
                                    {/* <td>{p.amount}</td> */}
                                    <td>{p.payment_method}</td>
                                    <td>{p.notes}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <h5>Cân đối tài khoản</h5>
                    <table>
                        <thead>
                            <tr>
                                <th>Mã tài khoản</th>
                                <th>Dư đầu kỳ</th>
                                <th>Nợ phát sinh</th>
                                <th>Có phát sinh</th>
                                <th>Dư cuối kỳ</th>
                                <th>Ngày cập nhật</th>
                            </tr>
                        </thead>
                        <tbody>
                            {invoiceDetailsPhaiTra?.account_balances?.map((a) => (
                                <tr key={a.id}>
                                    <td>{a.account_id}</td>
                                    <td>{a.opening_balance}</td>
                                    <td>{a.debit_total}</td>
                                    <td>{a.credit_total}</td>
                                    <td>{a.closing_balance}</td>
                                    <td>{new Date(a.updated_at).toLocaleDateString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </section>
            )}
        </div>
    );
}

export default Debt;