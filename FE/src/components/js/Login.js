import React, { useState } from "react";
import { useNavigate} from "react-router-dom";
import axios from "axios";
import "../css/Login.css";

export default function Login() {
    const [isLogin, setIsLogin] = useState(true);

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState("");

    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();

        if (!username || !password) {
            alert("Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu");
            return;
        }

        try {
            setLoading(true);
            const res = await axios.post("http://localhost:5000/api/login", 
                {username, password},
                {headers: {"Content-Type": "application/json"}}
            );

            if (res.data.success) {
                alert("Đăng nhập thành công!");

                // ✅ Lưu token & user vào localStorage
                localStorage.setItem("token", res.data.token);
                localStorage.setItem("user", JSON.stringify(res.data.user));

                // ✅ Điều hướng đến trang Dashboard
                navigate("/dashboard");
            } else {
                alert(res.data.msg || "Sai tài khoản hoặc mật khẩu");
            }

        } catch (err){
            console.error(err);
            alert(err.response?.data?.msg || "Lỗi kết nối server");
        }
    };


    return (
        <div className="login-container">
            <div className="left-side"></div>
            <div className="right-side">
                <div className="login-box">
                    <h2 style={{ textAlign: "center", marginBottom: 20 }}>Đăng nhập hệ thống</h2>

                    <form onSubmit={handleLogin}>
                        <input type="text" placeholder="Tên đăng nhập" value={username} onChange={(e) => setUsername(e.target.value)} required/>
                        <input type="password" placeholder="Mật khẩu" value={password} onChange={(e) => setPassword(e.target.value)} required/>

                        <button type="submit" className="btn-login" disabled={loading}>
                            {loading ? "Đang xử lý" : "Đăng nhập"}
                        </button>
                        
                        {isLogin &&(
                            <div className="forgot">
                            <a href="#">Quên mật khẩu</a>
                        </div>
                        )}
                    </form>
                </div>
            </div>
        </div>
    );
}