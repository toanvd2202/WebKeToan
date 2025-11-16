import React, {useEffect, useState} from "react";
import axios from "axios";
import "../css/UserInfo.css";

function UserInfo() {
    const [isEditing, setIsEditing] = useState(false);
    const [userInfo, setUserInfo] = useState({
        idNguoiDung: "",
        maCongTy: "",
        tenDangNhap: "",
        hoVaTen: "",
        matKhau: "",
        email: "",
        quyen: "",
        trangThai: ""
    });

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
            const parsedUser = JSON.parse(storedUser);
            fetchUserInfo(parsedUser.username);
        }
    }, []);

    const fetchUserInfo = async (username) => {
        try {
            const res = await axios.get(`http://localhost:5000/api/user-info?username=${username}`);
            setUserInfo(res.data);

            localStorage.setItem("userInfo", JSON.stringify(res.data));
        } catch (error) {
            console.error("Lỗi khi tải thông tin người dùng", error);
        }
    };

    const handleEdit = () => setIsEditing(true);
    const handleSave = () => {
        setIsEditing(false);
        console.log("Dữ liệu lưu", userInfo);
    };

    const handleChange = (e) => {
        const {name, value} = e.target;
        setUserInfo({ ...userInfo, [name]: value});
    };

    return (
        <div className="user-info-container">
            <h3>Thông tin cá nhân</h3>
            <div className="user-info-actions">
                <button onClick={handleEdit}>Chỉnh sửa</button>
                <button onClick={handleSave}>Lưu</button>
            </div>

            <div className="user-info box">
                <div className="user-info-row">
                    <label>ID người dùng</label>
                    <input name="idNguoiDung" value={userInfo.idNguoiDung} onChange={handleChange} disabled={!isEditing}/>

                    <label>Mã công ty</label>
                    <input name="maCongTy" value={userInfo.maCongTy} onChange={handleChange} disabled={!isEditing}/>
                </div>

                <div className="user-info-row">
                    <label>Tên đăng nhập</label>
                    <input name="tenDangNhap" value={userInfo.tenDangNhap} onChange={handleChange} disabled={!isEditing}/>

                    <label>Họ và tên</label>
                    <input name="hoVaTen" value={userInfo.hoVaTen} onChange={handleChange} disabled={!isEditing}/>

                    <label>Trạng thái</label>
                    <input name="trangThai" value={userInfo.trangThai} onChange={handleChange} disabled={!isEditing}/>
                </div>

                <div className="user-info-row">
                    <label>Mật khẩu</label>
                    <input name="matKhau" value={userInfo.matKhau} onChange={handleChange} disabled={!isEditing}/>

                    <label>Email</label>
                    <input name="email" value={userInfo.email} onChange={handleChange} disabled={!isEditing}/>
                </div>
            </div>
        </div>
    );
}

export default UserInfo;