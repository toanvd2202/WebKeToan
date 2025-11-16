import React from "react";
import {Routes, Route} from "react-router-dom";
import Login from "./components/js/Login";
import Dashboard from "./components/js/Dashboard";
import DocumentList from "./components/js/DocumentList";
import AddReceipt from "./components/js/AddReceipt";
import AddPayVoucher from "./components/js/AddPayVoucher";
import EditJournal from "./components/js/EditJournal";
import AdjustmentFormReceivable from "./components/js/AdjustmentFormReceivable";
import AdjustmentFormPayable from "./components/js/AdjustmentFormPayable";
import UserInfo from "./components/js/UserInfo";
import AccessManagement from "./components/js/AccessManagement";
import CustomerList from "./components/js/CustomerList";
import CompanyList from "./components/js/CompanyList";
import AccountList from "./components/js/AccountList";
import Purchase from "./components/js/Purchase";
import Sell from "./components/js/Sell";
import ListPayment from "./components/js/ListPayment";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/list" element={<DocumentList/>} />
      <Route path="/add-receipt" element={<AddReceipt />} />
      <Route path="/add-voucher" element={<AddPayVoucher/>}/>
      <Route path="/edit-journal/:id" element={<EditJournal />}/>
      <Route path="/adjustment-receivable" element={<AdjustmentFormReceivable/>}/>
      <Route path="/adjustment-payable" element={<AdjustmentFormPayable/>}/>
      <Route path="/user-info" element={<UserInfo/>}/>
      <Route path="/access-management" element={<AccessManagement/>}/>
      <Route path="/customer-list" element={<CustomerList/>}/>
      <Route path="/company-list" element={<CompanyList/>}/>
      <Route path="/account-list" element={<AccountList/>}/>
      <Route path="/purchase" element={<Purchase />}/>
      <Route path="/sell" element={<Sell/>}/>
      <Route path="/list-payment" element={<ListPayment/>}/>
    </Routes>
  );
}

export default App;

