const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("./db");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({extended: true}));


let users = [];

app.post("/api/login", async (req, res) => {
    const { username, password } = req.body;

    try {
        // 1️⃣ Tìm user theo username
        const result = await pool.query(
            "SELECT username, password_hash FROM public.users WHERE username = $1 AND deleted_at IS NULL",
            [username]
        );

        if (result.rows.length === 0) {
            return res.status(400).json({ msg: "Tài khoản không tồn tại" });
        }

        const user = result.rows[0];

        // 2️⃣ Kiểm tra trạng thái tài khoản
        // if (!user.is_active) {
        //     return res.status(403).json({ msg: "Tài khoản đã bị khóa" });
        // }

        // 3️⃣ So khớp mật khẩu
        // const isMatch = await bcrypt.compare(password, user.password_hash);
        // if (!isMatch) {
        //     return res.status(400).json({ msg: "Sai mật khẩu" });
        // }

        const token = jwt.sign(
            { id: user.id, username: user.username, role: user.role },
            "secret_key",
            { expiresIn: "1h" }
        );


        console.log(`✅ ${username} đăng nhập thành công`);
        res.json({
            success: true,
            msg: "Đăng nhập thành công",
            token,
            user: {
                username: user.username,
                password_hash: user.password_hash,
            },
        });
    } catch (err) {
        console.error("Lỗi khi đăng nhập:", err.message);
        res.status(500).json({ msg: "Lỗi máy chủ" });
    }
});

//API thong tin ca nhan
app.get("/api/user-info", async (req, res) => {
    try {
        const {username} = req.query;

        if (!username) {
            return res.status(400).json({msg:"Thiếu tên đăng nhập"});
        }

        const result = await pool.query(
            `SELECT
                id AS "idNguoiDung",
                company_id AS "maCongTy",
                username AS "tenDangNhap",
                full_name AS "hoVaTen",
                password_hash AS "matKhau",
                email,
                role AS "quyen",
                CASE WHEN is_active THEN 'Hoạt động' ELSE 'Khóa' END AS "trangThai"
            FROM public.users
            WHERE username = $1 AND deleted_at IS NULL`,
            [username]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({msg: "Không tìm thấy người dùng"});
        }

        res.json(result.rows[0]);
    } catch (err) {
        console.error("Lỗi khi lấy thông tin người dùng", err.message);
        res.status(500).json({msg: "Lỗi máy chủ"});
    }
});

//API danh sach khach hang
app.get("/api/customers", async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT 
                c.id,
                c.company_id,
                c.code,
                c.name, 
                c.tax_code,
                c.address,
                c.phone,
                c.email,
                c.contact_person,
                c.credit_limit,
                c.payment_terms,
                c.account_id,
                a.account_number,
                c.is_active,
                c.notes,
                c.created_at,
                c.updated_at,
                c.deleted_at
            FROM public.customers c
            LEFT JOIN public.accounts a ON c.account_id = a.id
            WHERE c.deleted_at IS NULL;`
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({error:"Lỗi khi tải dữ liệu khách hàng"});
    }
});

//API them khach hang moi
app.post("/api/customers", async (req, res) => {
    console.log("Headers:", req.headers["content-type"]);
    console.log("Body nhan tu FE:", req.body);
    try {
        const {
            company_id,
            code,
            name,
            tax_code,
            address,
            phone,
            email,
            contact_person,
            credit_limit,
            payment_terms,
            account_id,
            is_active,
            notes,
            created_at
        } = req.body;

        // ✅ Kiểm tra dữ liệu bắt buộc
        if (!name) {
            return res.status(400).json({ error: "Thiếu tên khách hàng" });
        }

        const query = `
            INSERT INTO public.customers
                (company_id, code, name, tax_code, address, phone, email,
                contact_person, credit_limit, payment_terms, account_id,
                is_active, notes, created_at, updated_at, deleted_at)
            VALUES
                ($1, $2, $3, $4, $5, $6, $7,
                $8, $9, $10, $11,
                $12, $13, $14, NULL, NULL)
            RETURNING *;
        `;

        // ✅ Thực thi truy vấn
        const result = await pool.query(query, [
            company_id || null,
            code || null,
            name,
            tax_code || null,
            address || null,
            phone || null,
            email || null,
            contact_person || null,
            credit_limit ? parseFloat(credit_limit) : null,
            payment_terms ? parseInt(payment_terms) : null,
            account_id || null,
            is_active ?? true,
            notes || null,
            created_at ? new Date(created_at.replace(" ", "T")) : new Date()
        ]);

        console.log("Thêm khách hàng thành công:", result.rows[0].name);

        // ✅ Trả về phản hồi
        res.status(201).json({
            message: "Thêm khách hàng thành công",
            customer: result.rows[0]
        });
    } catch (err) {
        console.error("Lỗi khi thêm khách hàng:", err.message);
        res.status(500).json({ error: "Lỗi máy chủ khi thêm khách hàng" });
    }
});

//API xem thong tin khach hang
app.get("/api/customers/:id", async (req, res) => {
    const {id} = req.params;
    const customerId = parseInt(id, 10);

    if (isNaN(customerId)) {
        return res.status(400).json({error: "ID không hợp lệ"});
    }

    try {
        const result = await pool.query(
            `SELECT id, company_id, code, name, tax_code, address, 
                    phone, email, contact_person, credit_limit, 
                    payment_terms, account_id, is_active, notes, created_at, updated_at, deleted_at
            FROM public.customers
            WHERE id = $1 AND deleted_at IS NULL`, [customerId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({error: "Không tìm thấy khách hàng"});
        }
        res.json(result.rows[0]);
    } catch (err) {
        console.error("Lỗi xảy ra khi xem chi tiết thông tin khách hàng", err);
        res.status(500).json({error: "Lỗi khi lấy chi tiết thông tin"})
    }
});

//API cap nhat thong tin khach hang
app.put("/api/customers/:id", async (req, res) => {
    const {id} = req.params;
    const {
        company_id,
        code, 
        name,
        tax_code,
        address,
        phone,
        email,
        contact_person,
        credit_limit,
        payment_terms,
        account_id,
        notes,
        is_active,
        updated_at,
    } = req.body;

    try {
        const result = await pool.query(
            `UPDATE public.customers
            SET company_id=$1, code=$2, name=$3, tax_code=$4, address=$5,
                phone=$6, email=$7, contact_person=$8, credit_limit=$9, payment_terms=$10,
                is_active=$11, notes=$12, updated_at=$13, account_id=$14
            WHERE id=$15
            RETURNING *`,
            [company_id, code, name, tax_code, address, phone, email, contact_person, credit_limit, payment_terms, is_active, notes, updated_at, account_id, id]
        );
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({error: "Lỗi khi cập nhật khách hàng"});
    }
});

//API xoa khach hang
app.delete("/api/customers/:id", async (req, res) => {
    const { id } = req.params;
    const client = await pool.connect();
    try {
        const result = await client.query(
            `UPDATE customers
            SET deleted_at = NOW()
            WHERE id = $1
            RETURNING *;`, [id]
        );
        if (result.rowCount === 0) {
            res.status(404).json({message: "Không tìm thấy khách hàng"});
        } else {
            res.json(result.rows[0]);
        }
    } catch (err) {
        console.error("Lỗi khi xóa khách hàng", err);
        res.status(500).json({message: "Lỗi khi xóa tài khoản"});
    } finally {
        client.release();
    }
});

//API them cong ty moi
app.post("/api/companies", async (req, res) => {
    console.log("Headers:", req.headers["content-type"]);
    console.log("Body nhan tu FE:", req.body);
    try {
        const {
            company_id,
            name,
            name_en,
            tax_code,
            address,
            phone,
            email,
            legal_representative,
            business_type,
            fiscal_year_start,
            created_at
        } = req.body;

        // ✅ Kiểm tra dữ liệu bắt buộc
        if (!name) {
            return res.status(400).json({ error: "Thiếu tên khách hàng" });
        }

        const query = `
            INSERT INTO public.companies
                (id, name, name_en, tax_code, address, phone, email,
                legal_representative, business_type, fiscal_year_start,
                created_at, updated_at, deleted_at)
            VALUES
                ($1, $2, $3, $4, $5, $6, $7,
                $8, $9, $10, $11,
                NULL, NULL)
            RETURNING *;
        `;

        // ✅ Thực thi truy vấn
        const result = await pool.query(query, [
            company_id || null,
            name || null,
            name_en || null,
            tax_code || null,
            address || null,
            phone || null,
            email || null,
            legal_representative || null,
            business_type || null,
            fiscal_year_start || null,
            created_at ? new Date(created_at.replace(" ", "T")) : new Date()
        ]);

        console.log("Thêm công ty thành công:", result.rows[0].name);

        // ✅ Trả về phản hồi
        res.status(201).json({
            message: "Thêm công ty thành công",
            company: result.rows[0]
        });
    } catch (err) {
        console.error("Lỗi khi thêm công ty:", err.message);
        res.status(500).json({ error: "Lỗi máy chủ khi thêm ty" });
    }
});

//API danh sach cong ty
app.get("/api/companies", async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, name, name_en, tax_code, address, phone, email, 
                   legal_representative, business_type, fiscal_year_start,
                   created_at, updated_at, deleted_at
            FROM public.companies
            WHERE deleted_at IS NULL;`
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({error:"Lỗi khi tải dữ liệu công ty"});
    }
});

//API xem thong tin cong ty
app.get("/api/companies/:id", async (req, res) => {
    const {id} = req.params;
    const companyId = parseInt(id, 10);

    if (isNaN(companyId)){
        return res.status(400).json({error: "ID không hợp lệ"});
    }

    try {
        const result = await pool.query(
            `SELECT id, name, name_en, tax_code, address, phone, email, 
                    legal_representative, business_type, fiscal_year_start, 
                    created_at, updated_at, deleted_at
            FROM public.companies
            WHERE id = $1 AND deleted_at IS NULL`, [companyId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({error: "Không tìm thấy công ty"});
        }
        res.json(result.rows[0]);
    } catch (err) {
        console.error("Lỗi xảy ra khi xem chi tiết thông tin công ty", err);
        res.status(500).json({error: "Lỗi khi lấy chi tiết thông tin"})
    }
});

//API cap nhat thong tin cong ty
app.put("/api/companies/:id", async (req, res) => {
    const {id} = req.params;
    const {
        name,
        name_en,
        tax_code,
        address,
        phone,
        email,
        legal_representative,
        business_type,
        fiscal_year_start,
        updated_at,
    } = req.body;

    try {
        const result = await pool.query (
            `UPDATE public.customers
            SET name=$1, name_en=$2, tax_code=$3, address=$4, phone=$5, email=$6,
                legal_representative=$7, business_type=$8, fiscal_year_start=$9,
                created_at=$10, updated_at=$11, deleted_at=$12
            WHERE id=$13
            RETURNING *`,
            [name, name_en, tax_code, address, phone, email, legal_representative, business_type, fiscal_year_start, updated_at, id]
        );
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({error: "Lỗi khi cập nhật công ty"});
    }
});

//API xoa cong ty
app.delete("/api/companies/:id", async (req, res) => {
    const { id } = req.params;
    const client = await pool.connect();
    try {
        const result = await client.query(
            `UPDATE companies
            SET deleted_at = NOW()
            WHERE id = $1
            RETURNING *;`, [id]
        );
        if (result.rowCount === 0) {
            res.status(404).json({ message: "Không tìm thấy công ty" });
        } else {
            res.json(result.rows[0]);
        }
    } catch (err) {
        console.error("Lỗi khi xóa công ty", err);
        res.status(500).json({ message: "Lỗi khi xóa công ty" });
    } finally {
        client.release();
    }
})

//API danh sach tai khoan
app.get("/api/accounts", async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, company_id, code, name_vn, name_en, account_type, account_class, parent_id, level, 
                   is_detail, normal_balance, is_active, description,
                   created_at, updated_at, deleted_at, account_number
            FROM public.accounts
            WHERE deleted_at IS NULL;`
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({error:"Lỗi khi tải dữ liệu tài khoản"});
    }
});

//API xem thong tin tai khoan
app.get("/api/accounts/:id", async (req, res) => {
    const {id} = req.params;
    const accountId = parseInt(id, 10);

    if (isNaN(accountId)) {
        return res.status(400).json({error: "ID không hợp lệ"});
    }

    try {
        const result = await pool.query(
            `SELECT id, company_id, code, name_vn, name_en, account_type, account_class, parent_id, level,
                    is_detail, normal_balance, is_active, description,
                    created_at, updated_at, deleted_at, account_number
            FROM public.accounts
            WHERE id = $1 AND deleted_at IS NULL;
            `, [accountId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({error: "Không tìm thấy tài khoản"});
        }
        res.json(result.rows[0]);
    } catch (err) {
        console.error("Lỗi khi lấy chi tiết tài khoản", err);
        res.status(500).json({error: "Lỗi khi lấy chi tiết tài khoản"});
    }
});

//API them tai khoan moi
app.post("/api/accounts", async (req, res) => {
    console.log("Headers:", req.headers["content-type"]);
    console.log("Body nhan tu FE:", req.body);
    try {
        const {
            company_id,
            code,
            name_vn,
            name_en,
            account_type,
            account_class,
            parent_id,
            level,
            is_detail,
            normal_balance,
            is_active,
            description,
            created_at,
            account_number
        } = req.body;

        // ✅ Kiểm tra dữ liệu bắt buộc
        if (!name_vn) {
            return res.status(400).json({ error: "Thiếu tên tài khoản" });
        }

        const query = `
            INSERT INTO public.accounts
                (company_id, code, name_vn, name_en, account_type, account_class, parent_id,
                level, is_detail, normal_balance,
                is_active, description, created_at, updated_at, deleted_at, account_number)
            VALUES
                ($1, $2, $3, $4, $5, $6, $7,
                $8, $9, $10, $11,
                $12, $13, NULL, NULL, $14)
            RETURNING *;
        `;

        // ✅ Thực thi truy vấn
        const result = await pool.query(query, [
            company_id || null,
            code || null,
            name_vn || null,
            name_en || null,
            account_type || null,
            account_class || null,
            parent_id || null,
            level || null,
            is_detail ?? true,
            normal_balance || null,
            is_active ?? true,
            description || null,
            created_at ? new Date(created_at.replace(" ", "T")) : new Date(),
            account_number || null,
        ]);

        console.log("Thêm tài khoản thành công:", result.rows[0].name);

        // ✅ Trả về phản hồi
        res.status(201).json({
            message: "Thêm tài khoản thành công",
            customer: result.rows[0]
        });
    } catch (err) {
        console.error("Lỗi khi thêm tài khoản:", err.message);
        res.status(500).json({ error: "Lỗi máy chủ khi thêm tài khoản" });
    }
});

//API cap nhat tai khoan
app.put("/api/accounts/:id", async (req, res) => {
    const {id} = req.params;
    const {
        company_id,
        code, 
        name_vn,
        name_en,
        account_type,
        account_class,
        parent_id,
        level,
        is_detail,
        normal_balance,
        is_active,
        description,
        updated_at,
        account_number,
    } = req.body;

    try {
        const result = await pool.query(
            `UPDATE public.accounts
            SET company_id=$1, code=$2, name_vn=$3, name_en=$4, account_type=$5,
                account_class=$6, parent_id=$7, level=$8, is_detail=$9, normal_balance=$10,
                is_active=$11, description=$12, updated_at=$13, account_number=$14
            WHERE id=$15
            RETURNING *`,
            [company_id, code, name_vn, name_en, account_type, account_class, parent_id, level, is_detail, normal_balance, is_active, description, updated_at, account_number, id]
        );
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({error: "Lỗi khi cập nhật tài khoản"});
    }
});

//API xoa tai khoan
app.delete("/api/accounts/:id", async (req, res) => {
    const { id } = req.params;
    const client = await pool.connect();
    try {
        const result = await client.query(
            `UPDATE accounts
            SET deleted_at = NOW()
            WHERE id = $1
            RETURNING *;`,
        [id]
        );
        if (result.rowCount === 0) {
            res.status(404).json({ message: "Không tìm thấy tài khoản" });
        } else {
            res.json(result.rows[0]);
        }
    } catch (err) {
        console.error("Lỗi khi xóa tài khoản:", err);
        res.status(500).json({ message: "Lỗi khi xóa tài khoản" });
    } finally {
        client.release();
    }
});


//API man hinh chung tu
app.get("/api/journal_entries", async (req, res) => {
    try {
        // Nếu muốn lọc thêm (ví dụ theo trạng thái hoặc loại chứng từ)
        const { status, reference_type } = req.query;

        let query = `
        SELECT
            je.id,
            je.entry_date,         -- Ngày chứng từ
            je.entry_number,       -- Số bút toán
            je.reference_no,       -- Số chứng từ gốc
            je.description,        -- Diễn giải
            je.reference_type,     -- Loại nghiệp vụ
            je.status,             -- Trạng thái
            SUM(jel.debit) AS total_amount  -- Tổng số tiền bút toán
        FROM
            public.journal_entries AS je
        JOIN
            public.journal_entry_lines AS jel 
            ON je.id = jel.journal_entry_id
        WHERE
            je.deleted_at IS NULL
        `;

        // 🧩 Bổ sung điều kiện lọc nếu có
        const conditions = [];
        const values = [];

        if (status) {
        conditions.push(`je.status = $${conditions.length + 1}`);
        values.push(status);
        }

        if (reference_type) {
        conditions.push(`je.reference_type = $${conditions.length + 1}`);
        values.push(reference_type);
        }

        if (conditions.length > 0) {
        query += " AND " + conditions.join(" AND ");
        }

        query += `
        GROUP BY
            je.id,
            je.entry_date,
            je.entry_number,
            je.reference_no,
            je.description,
            je.reference_type,
            je.status
        ORDER BY
            je.entry_date DESC;
        `;

        // 🔍 Thực thi truy vấn
        const result = await pool.query(query, values);

        // ✅ Trả về dữ liệu JSON
        res.json(result.rows);
    } catch (err) {
        console.error("❌ Lỗi khi truy vấn dữ liệu:", err);
        res.status(500).json({ error: "Lỗi máy chủ nội bộ." });
    }
});

// API hien thi chung tu
app.get('/api/journal_entries/:id/details', async (req, res) => {
    const journalEntryId = req.params.id; // ID của bút toán cần xem

    try {
        // 🔹 Câu truy vấn kết hợp 3 bảng: journal_entries + journal_entry_lines + invoices
        const query = `
        SELECT
            je.id AS journal_entry_id,
            je.entry_number AS so_but_toan,
            je.entry_date AS ngay_chung_tu,
            je.reference_no AS so_ct_goc,
            je.reference_type AS loai_nghiep_vu,
            je.description AS dien_giai,
            je.status AS trang_thai,
            je.created_by,
            creator.full_name AS created_by_name,
            je.created_at,
            je.posted_by,
            poster.full_name AS posted_by_name,
            je.posted_at,
            jel.account_id,
            jel.description AS dien_giai_dong,
            jel.debit,
            jel.credit,
            inv.customer_id,
            inv.due_date,
            inv.subtotal,
            inv.tax_amount,
            inv.total_amount
        FROM
            public.journal_entries je
        JOIN
            public.journal_entry_lines jel
            ON je.id = jel.journal_entry_id
        LEFT JOIN
            public.invoices inv
            ON je.reference_no = inv.invoice_number
        LEFT JOIN
            public.users creator
            ON je.created_by = creator.id
        LEFT JOIN
            public.users poster
            ON je.posted_by = poster.id
        WHERE
            je.id = $1
            AND je.deleted_at IS NULL
        ORDER BY
            jel.id ASC;
        `;

        // 🔍 Thực thi truy vấn
        const result = await pool.query(query, [journalEntryId]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Không tìm thấy bút toán hoặc đã bị xóa' });
        }

        // 🔹 Gom nhóm dữ liệu theo bút toán (vì có nhiều dòng Nợ/Có)
        const journalInfo = {
        journal_entry_id: result.rows[0].journal_entry_id,
        so_but_toan: result.rows[0].so_but_toan,
        ngay_chung_tu: result.rows[0].ngay_chung_tu,
        so_ct_goc: result.rows[0].so_ct_goc,
        loai_nghiep_vu: result.rows[0].loai_nghiep_vu,
        dien_giai: result.rows[0].dien_giai,
        trang_thai: result.rows[0].trang_thai,
        created_by: {
            id: result.rows[0].created_by,
            name: result.rows[0].created_by_name
        },
        created_at: result.rows[0].created_at,
        posted_by: {
            id: result.rows[0].posted_by,
            name: result.rows[0].posted_by_name
        },
        posted_at: result.rows[0].posted_at,
        invoice_info: {
            customer_id: result.rows[0].customer_id,
            due_date: result.rows[0].due_date,
            subtotal: result.rows[0].subtotal,
            tax_amount: result.rows[0].tax_amount,
            total_amount: result.rows[0].total_amount
        },
        lines: result.rows.map(r => ({
            account_id: r.account_id,
            description: r.dien_giai_dong,
            debit: r.debit,
            credit: r.credit
        }))
        };

        // ✅ Trả về JSON kết quả
        res.json(journalInfo);

    } catch (err) {
        console.error('Lỗi khi truy vấn chi tiết bút toán:', err);
        res.status(500).json({ error: 'Lỗi máy chủ nội bộ' });
    }
});

//API xoa chung tu
app.delete("/api/journal_entries/:id", async (req, res) => {
    const { id } = req.params;
    const client = await pool.connect();
    try {
        const result = await client.query(
            `UPDATE journal_entries
            SET deleted_at = NOW()
            WHERE id = $1
            RETURNING *;`, [id]
        );
        if (result.rowCount === 0) {
            res.status(404).json({ message: "Không tìm thấy chứng từ" });
        } else {
            res.json(result.rows[0]);
        }
    } catch (err) {
        console.error("Lỗi khi xóa chứng từ", err);
        res.status(500).json({ message: "Lỗi khi xóa chứng từ" });
    } finally {
        client.release();
    }
})

//API hien thi bang mua hang
app.get("/api/purchase", async (req, res) => {
    try {
        let query = 
            `SELECT
                je.id,
                je.entry_date,
                je.reference_no,
                COALESCE(i.invoice_number, '') AS invoice_number,
                COALESCE(c.name, '') AS name,
                COALESCE(i.total_amount, 0) AS total_amount
            FROM
                public.journal_entries AS je
            LEFT JOIN
                public.invoices AS i ON je.id = i.journal_entry_id
            LEFT JOIN
                public.companies AS c ON i.company_id = c.id
            WHERE
                je.deleted_at IS NULL
                AND i.invoice_number IS NOT NULL
                AND c.name IS NOT NULL
            ORDER BY
                je.entry_date DESC,
                je.id DESC;
        `;
        // const conditions = [];
        // const values = [];

        // query += `
        // GROUP BY
        //     je.id,
        //     je.entry_date,
        //     je.reference_no,
        //     i.invoice_number,
        //     c.name
        // ORDER BY
        //     je.entry_date DESC, je.id DESC;`;
        
        // const result = await pool.query(query, values);
        const result = await pool.query(query);

        res.status(200).json({
            success: true,
            data: result.rows,
            count: result.rows.length
        });

    } catch (err) {
        console.error("Lỗi khi truy vấn danh sách chứng từ mua hàng", err);
        res.status(500).json({error: "Lỗi máy chủ nội bộ"});
    }
});

//API luu chung tu mua hang
app.post("/api/purchase", async (req, res) => {
    const client = await pool.connect();

    try {
        const {
            company_id,
            supplier_id,
            entry_date,
            invoice_date,
            due_date,
            entry_number,      // số chứng từ
            invoice_number,    // số hóa đơn
            description,
            subtotal,
            tax_rate,
            tax_amount,
            total_amount,
            paid_amount,
            status,
            notes,
            details            // [{ account_debit, account_credit, amount, description }]
        } = req.body;

        await client.query("BEGIN");

        // ----------------------------------------------------------
        // 1) INSERT journal_entries
        // ----------------------------------------------------------

        const sqlJE = `
            INSERT INTO public.journal_entries
                (company_id, fiscal_period_id, entry_number, entry_date, entry_type,
                 description, reference_no, reference_type, status,
                 created_by, created_at)
            VALUES ($1, NULL, $2, $3, 'PURCHASE',
                    $4, $5, 'PURCHASE_INVOICE', $6,
                    1, NOW())
            RETURNING id;
        `;

        const jeRes = await client.query(sqlJE, [
            company_id,
            entry_number,
            entry_date,
            description,
            invoice_number,
            status
        ]);

        const journal_entry_id = jeRes.rows[0].id;

        // ----------------------------------------------------------
        // 2) INSERT invoices
        // ----------------------------------------------------------

        const sqlInv = `
            INSERT INTO public.invoices
                (company_id, customer_id, fiscal_period_id, invoice_number,
                 invoice_date, due_date, subtotal, tax_rate, tax_amount,
                 total_amount, paid_amount, status, notes, journal_entry_id,
                 created_by, created_at)
            VALUES ($1,$2,NULL,$3,
                    $4,$5,$6,$7,$8,
                    $9,$10,$11,$12,$13,
                    1, NOW())
            RETURNING id;
        `;

        const invRes = await client.query(sqlInv, [
            company_id,
            supplier_id,
            invoice_number,
            invoice_date,
            due_date,
            subtotal,
            tax_rate,
            tax_amount,
            total_amount,
            paid_amount,
            status,
            notes,
            journal_entry_id
        ]);

        const invoice_id = invRes.rows[0].id;

        // ----------------------------------------------------------
        // 3) INSERT journal_entry_lines (Nợ – Có)
        // ----------------------------------------------------------

        const sqlLine = `
            INSERT INTO public.journal_entry_lines
                (journal_entry_id, account_id, debit, credit,
                 description, line_order, created_at)
            VALUES ($1,$2,$3,$4,$5,$6, NOW());
        `;

        let lineIndex = 1;

        for (const item of details) {
            // Dòng Nợ
            await client.query(sqlLine, [
                journal_entry_id,
                item.debit_account,
                item.amount,
                0,
                item.description,
                lineIndex++
            ]);

            // Dòng Có
            await client.query(sqlLine, [
                journal_entry_id,
                item.credit_account,
                0,
                item.amount,
                item.description,
                lineIndex++
            ]);
        }

        await client.query("COMMIT");

        res.json({
            success: true,
            message: "Lưu chứng từ mua hàng thành công!",
            journal_entry_id,
            invoice_id
        });

    } catch (err) {
        await client.query("ROLLBACK");
        console.error("❌ Lỗi API /api/purchase:", err);
        res.status(500).json({ error: err.message });
    } finally {
        client.release();
    }
});

//API hien thi ban hang
app.get("/api/sell", async (req, res) => {
    try {
        let query = 
            `SELECT
                je.id,
                je.entry_date,
                je.reference_no,
                COALESCE(i.invoice_number, '') AS invoice_number,
                COALESCE(c.name, '') AS name,
                COALESCE(i.total_amount, 0) AS total_amount
            FROM
                public.journal_entries AS je
            LEFT JOIN
                public.invoices AS i ON je.id = i.journal_entry_id
            LEFT JOIN
                public.customers AS c ON i.customer_id = c.id
            WHERE
                je.deleted_at IS NULL
                AND i.invoice_number IS NOT NULL
                AND c.name IS NOT NULL
            ORDER BY
                je.entry_date DESC,
                je.id DESC;
        `;
        // const conditions = [];
        // const values = [];

        // query += `
        // GROUP BY
        //     je.id,
        //     je.entry_date,
        //     je.reference_no,
        //     i.invoice_number,
        //     c.name
        // ORDER BY
        //     je.entry_date DESC, je.id DESC;`;
        
        //const result = await pool.query(query, values);
        const result = await pool.query(query);

        res.status(200).json({
            success: true,
            data: result.rows,
            count: result.rows.length
        });

    } catch (err) {
        console.error("Lỗi khi truy vấn danh sách chứng từ mua hàng", err);
        res.status(500).json({error: "Lỗi máy chủ nội bộ"});
    }
});

//API luu chung tu ban hang
app.post("/api/sell", async (req, res) => {
    const client = await pool.connect();

    try {
        const {
            customer_id,
            supplier_id,
            entry_date,
            invoice_date,
            due_date,
            entry_number,      // số chứng từ
            invoice_number,    // số hóa đơn
            description,
            subtotal,
            tax_rate,
            tax_amount,
            total_amount,
            paid_amount,
            status,
            notes,
            details            // [{ account_debit, account_credit, amount, description }]
        } = req.body;

        await client.query("BEGIN");

        // ----------------------------------------------------------
        // 1) INSERT journal_entries
        // ----------------------------------------------------------

        const sqlJE = `
            INSERT INTO public.journal_entries
                (company_id, fiscal_period_id, entry_number, entry_date, entry_type,
                 description, reference_no, reference_type, status,
                 created_by, created_at)
            VALUES ($1, NULL, $2, $3, 'PURCHASE',
                    $4, $5, 'PURCHASE_INVOICE', $6,
                    1, NOW())
            RETURNING id;
        `;

        const jeRes = await client.query(sqlJE, [
            customer_id,
            entry_number,
            entry_date,
            description,
            invoice_number,
            status
        ]);

        const journal_entry_id = jeRes.rows[0].id;

        // ----------------------------------------------------------
        // 2) INSERT invoices
        // ----------------------------------------------------------

        const sqlInv = `
            INSERT INTO public.invoices
                (company_id, customer_id, fiscal_period_id, invoice_number,
                 invoice_date, due_date, subtotal, tax_rate, tax_amount,
                 total_amount, paid_amount, status, notes, journal_entry_id,
                 created_by, created_at)
            VALUES ($1,$2,NULL,$3,
                    $4,$5,$6,$7,$8,
                    $9,$10,$11,$12,$13,
                    1, NOW())
            RETURNING id;
        `;

        const invRes = await client.query(sqlInv, [
            customer_id,
            supplier_id,
            invoice_number,
            invoice_date,
            due_date,
            subtotal,
            tax_rate,
            tax_amount,
            total_amount,
            paid_amount,
            status,
            notes,
            journal_entry_id
        ]);

        const invoice_id = invRes.rows[0].id;

        // ----------------------------------------------------------
        // 3) INSERT journal_entry_lines (Nợ – Có)
        // ----------------------------------------------------------

        const sqlLine = `
            INSERT INTO public.journal_entry_lines
                (journal_entry_id, account_id, debit, credit,
                 description, line_order, created_at)
            VALUES ($1,$2,$3,$4,$5,$6, NOW());
        `;

        let lineIndex = 1;

        for (const item of details) {
            // Dòng Nợ
            await client.query(sqlLine, [
                journal_entry_id,
                item.debit_account,
                item.amount,
                0,
                item.description,
                lineIndex++
            ]);

            // Dòng Có
            await client.query(sqlLine, [
                journal_entry_id,
                item.credit_account,
                0,
                item.amount,
                item.description,
                lineIndex++
            ]);
        }

        await client.query("COMMIT");

        res.json({
            success: true,
            message: "Lưu chứng từ mua hàng thành công!",
            journal_entry_id,
            invoice_id
        });

    } catch (err) {
        await client.query("ROLLBACK");
        console.error("❌ Lỗi API /api/purchase:", err);
        res.status(500).json({ error: err.message });
    } finally {
        client.release();
    }
});

//API luu phieu thu
app.post("/api/journal_entries", async (req, res) => {
    const client = await pool.connect();

    try {
        const {
            entry_number,
            entry_date,
            reference_no,     // dùng làm payment_number & invoice_number
            description,
            taiKhoanQuy,
            taiKhoanDoiUng,
            soTien,
            customer_id,
            company_id,
            reference_type,
            account_number,
            payment_method = "CASH",  // mặc định
            status = "POSTED",
            created_by = 1
        } = req.body;

        // === KIỂM TRA BẮT BUỘC ===
        if (!entry_number || !entry_date || !taiKhoanQuy || !taiKhoanDoiUng || !soTien || !customer_id || !company_id || !account_number) {
            return res.status(400).json({ error: "Thiếu dữ liệu bắt buộc" });
        }

        await client.query("BEGIN");

        //Truy van id tu account_number
        const accRes = await client.query(
            "SELECT id FROM accounts WHERE account_number = $1", [account_number]
        );
        if (accRes.rows.length === 0) {
            throw new Error(`Không tìm thấy tài khoản có số tài khoản là : ${account_number}`);
        }
        const account_id = accRes.rows[0].id;

        // 1. Thêm vào journal_entries
        const jeRes = await client.query(
            `INSERT INTO public.journal_entries
                (entry_number, entry_date, reference_no, description, reference_type, status, created_by, created_at)
             VALUES ($1, $2, $3, $4, $5, $6, S7, NOW())
             RETURNING id`,
            [entry_number, entry_date, reference_no, description, reference_type || "Phiếu thu", status, created_by]
        );
        const journalEntryId = jeRes.rows[0].id;

        // 2. Thêm định khoản
        await client.query(
            `INSERT INTO public.journal_entry_lines
                (journal_entry_id, account_id, description, debit, credit)
             VALUES
                ($1, $2, $4, $3, 0),  
                ($1, $2, $4, 0, $3)`, 
            [journalEntryId, account_id, soTien, description || "Thu tiền"]
        );

        // 3. Thêm vào bảng payments (có payment_date)
        const paymentRes = await client.query(
            `INSERT INTO public.payments
                (company_id, customer_id, payment_number, payment_date, amount,
                 payment_method, reference_no, notes, journal_entry_id, created_by, created_at)
             VALUES
                ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW())
             RETURNING id`,
            [
                company_id,
                customer_id,
                entry_number,           // dùng entry_number làm payment_number
                entry_date,             // payment_date = entry_date
                soTien,
                payment_method,
                reference_no,           // reference_no
                description || "Thu tiền từ khách",
                journalEntryId,
                created_by,
                //reference_type,
            ]
        );
        const paymentId = paymentRes.rows[0].id;

        // 4. Cập nhật công nợ: tìm hóa đơn theo reference_no
        if (reference_no && soTien > 0) {
            const invRes = await client.query(
                `SELECT id, total_amount, COALESCE(paid_amount, 0) AS paid_amount
                 FROM public.invoices
                 WHERE invoice_number = $1 AND deleted_at IS NULL`,
                [reference_no]
            );

            if (invRes.rowCount > 0) {
                const inv = invRes.rows[0];
                const unpaid = inv.total_amount - inv.paid_amount;
                const applied = Math.min(unpaid, soTien);

                // Cập nhật paid_amount
                await client.query(
                    `UPDATE public.invoices
                     SET paid_amount = paid_amount + $1, updated_at = NOW()
                     WHERE id = $2`,
                    [applied, inv.id]
                );

                // Ghi chi tiết thanh toán (nếu cần)
                await client.query(
                    `INSERT INTO public.invoice_payments
                        (invoice_id, amount_applied, payment_id, created_at)
                     VALUES ($1, $2, $3, NOW())`,
                    [inv.id, applied, paymentId]
                );

                console.log(`Đã áp dụng ${applied} vào hóa đơn ${reference_no}`);
            } else {
                // console.warn(`Không tìm thấy hóa đơn ${reference_no} để áp dụng thanh toán`);
                const newInvRes = await client.query(
                    `INSERT INTO public.invoices (invoice_number, company_id, customer_id, total_amount, paid_amount, status, created_at)
                    VALUES ($1, $2, $3, $4, $5, $6, NOW())
                    RETURNING id`, [reference_no, company_id, customer_id, soTien, soTien, 'PAID']
                );
                
                const newInvoiceId = newInvRes.rows[0].id;

                await client.query (
                    `INSERT INTO public.invoice_payments (invoice_id, amount_applied, payment_id, created_at)
                    VALUES ($1, $2, $3, NOW())`, [newInvoiceId, soTien, paymentId]
                );

                console.log(`Đã tạo hóa đơn mới ${reference_no} và áp dụng thanh toán ${soTien}`);
            }
        }

        await client.query("COMMIT");

        res.status(201).json({
            message: "Thêm phiếu thu thành công và cập nhật công nợ",
            journal_entry_id: journalEntryId,
            payment_id: paymentId
        });

    } catch (err) {
        await client.query("ROLLBACK");
        console.error("Lỗi khi thêm phiếu thu:", err.message);
        res.status(500).json({ error: "Lỗi khi thêm phiếu thu: " + err.message });
    } finally {
        client.release();
    }
});

//API luu phieu chi
app.post("/api/payment_vouchers", async (req, res) => {
    const client = await pool.connect();

    try {
        const {
            entry_number,
            entry_date,
            reference_no,
            description,
            taiKhoanQuy,        // Tài khoản tiền (ví dụ: 111, 112)
            taiKhoanDoiUng,     // TK chi phí, công nợ, mua hàng,...
            soTien,
            customer_id,
            company_id,
            account_number,
            payment_method = "CASH",
            status = "POSTED",
            created_by = 1
        } = req.body;

        if (!entry_number || !entry_date || !taiKhoanQuy || !taiKhoanDoiUng || !soTien || !company_id || !account_number) {
            return res.status(400).json({ error: "Thiếu dữ liệu bắt buộc" });
        }

        await client.query("BEGIN");

        // Lấy account_id từ account_number
        const accRes = await client.query(
            "SELECT id FROM accounts WHERE account_number = $1", [account_number]
        );
        if (accRes.rowCount === 0) {
            throw new Error(`Không tìm thấy tài khoản ${account_number}`);
        }
        const account_id = accRes.rows[0].id;

        // 1. Ghi vào journal_entries
        const jeRes = await client.query(
            `INSERT INTO public.journal_entries
                (entry_number, entry_date, reference_no, description, status, created_by, created_at)
             VALUES ($1, $2, $3, $4, $5, $6, NOW())
             RETURNING id`,
            [entry_number, entry_date, reference_no, description || "Phiếu chi", status, created_by]
        );
        const journalEntryId = jeRes.rows[0].id;

        // 2. Định khoản (ngược với phiếu thu)
        //    Nợ TK đối ứng (taiKhoanDoiUng)
        //    Có TK quỹ (taiKhoanQuy)
        await client.query(
            `INSERT INTO public.journal_entry_lines
                (journal_entry_id, account_id, description, debit, credit)
             VALUES
                ($1, $2, $4, $3, 0),  
                ($1, $2, $4, 0, $3)`,  
            [journalEntryId, account_id, soTien, description || "Chi tiền"]
        );

        // 3. Ghi vào bảng payments
        const payRes = await client.query(
            `INSERT INTO public.payments
                (company_id, customer_id, payment_number, payment_date, amount,
                 payment_method, reference_no, notes, journal_entry_id, created_by, created_at)
             VALUES
                ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW())
             RETURNING id`,
            [
                company_id,
                customer_id || null,
                entry_number,
                entry_date,
                soTien,
                payment_method,
                reference_no,
                description || "Chi tiền cho nhà cung cấp/chi phí",
                journalEntryId,
                created_by
            ]
        );

        const paymentId = payRes.rows[0].id;

        if (reference_no && soTien > 0) {
            const invRes = await client.query(
                `SELECT id, total_amount, COALESCE(paid_amount, 0) AS paid_amount
                 FROM public.invoices
                 WHERE invoice_number = $1 AND deleted_at IS NULL`,
                [reference_no]
            );

            if (invRes.rowCount > 0) {
                const inv = invRes.rows[0];
                const unpaid = inv.total_amount - inv.paid_amount;
                const applied = Math.min(unpaid, soTien);

                // Cập nhật paid_amount
                await client.query(
                    `UPDATE public.invoices
                     SET paid_amount = paid_amount + $1, updated_at = NOW()
                     WHERE id = $2`,
                    [applied, inv.id]
                );

                // Ghi chi tiết thanh toán (nếu cần)
                await client.query(
                    `INSERT INTO public.invoice_payments
                        (invoice_id, amount_applied, payment_id, created_at)
                     VALUES ($1, $2, $3, NOW())`,
                    [inv.id, applied, paymentId]
                );

                console.log(`Đã áp dụng ${applied} vào hóa đơn ${reference_no}`);
            } else {
                // console.warn(`Không tìm thấy hóa đơn ${reference_no} để áp dụng thanh toán`);
                const newInvRes = await client.query(
                    `INSERT INTO public.invoices (invoice_number, company_id, customer_id, total_amount, paid_amount, status, created_at)
                    VALUES ($1, $2, $3, $4, $5, $6, NOW())
                    RETURNING id`, [reference_no, company_id, customer_id, soTien, soTien, 'PAID']
                );
                
                const newInvoiceId = newInvRes.rows[0].id;

                await client.query (
                    `INSERT INTO public.invoice_payments (invoice_id, amount_applied, payment_id, created_at)
                    VALUES ($1, $2, $3, NOW())`, [newInvoiceId, soTien, paymentId]
                );

                console.log(`Đã tạo hóa đơn mới ${reference_no} và áp dụng thanh toán ${soTien}`);
            }
        }

        await client.query("COMMIT");

        res.status(201).json({
            message: "Thêm phiếu chi thành công",
            journal_entry_id: journalEntryId,
            payment_id: paymentId
        });

    } catch (err) {
        await client.query("ROLLBACK");
        console.error("Lỗi khi thêm phiếu chi:", err.message);
        res.status(500).json({ error: "Lỗi khi thêm phiếu chi: " + err.message });
    } finally {
        client.release();
    }
});


//API cong no phai thu
app.get("/api/debts/receivables", async (req, res) => {
    try {
        const query =
            `SELECT c.id AS customer_id, c.name AS customer_name, i.id AS invoice_number, i.total_amount, i.paid_amount, (i.total_amount - i.paid_amount) AS remaining_amount, i.due_date, i.status
            FROM public.invoices i
            JOIN public.customers c ON i.customer_id = c.id
            WHERE i.deleted_at IS NULL
            ORDER BY c.id ASC;
            `;
        const result = await pool.query(query);
        res.json(result.rows);
    } catch (err) {
        console.error("Lỗi truy vấn công nợ phải thu", err.message);
        res.status(500).json({error: "Lỗi máy chủ khi truy vấn công nợ phải thu"});
    }
});

//API cong no phai tra
app.get("/api/debts/payables", async (req, res) => {
    try {
        const query = 
            `SELECT comp.id AS company_id, comp.name AS company_name, i.invoice_number, i.total_amount, i.paid_amount, (i.total_amount - i.paid_amount) AS remaining_amount, i.due_date, i.status
            FROM public.invoices i
            JOIN public.companies comp ON i.company_id = comp.id
            WHERE i.deleted_at IS NULL
            ORDER BY comp.id ASC;
        `;
        const result = await pool.query(query);
        res.json(result.rows);
    } catch (err) {
        console.error("Lỗi truy vấn công nợ phải trả",  err.message);
        res.status(500).json({error: "Lỗi máy chủ khi truy vấn công nợ phải trả"});
    }
});

//API chi tiet cong no phai thu
app.get("/api/invoices/:invoiceId/details", async (req, res) => {
    const {invoiceId} = req.params;
    try {
        const invoiceQuery = `
            SELECT * FROM public.invoices WHERE invoice_number = $1;
        `;
        const linesQuery = `
            SELECT id, description, quantity, unit_price, tax_rate, tax_amount, line_total
            FROM public.invoice_lines
            WHERE invoice_id = $1;
        `;
        const paymentsQuery = `
            SELECT id, amount_applied, created_at
            FROM public.invoice_payments
            WHERE invoice_id = $1;
        `;

        const [invoiceRes, linesRes, paymentsRes] = await Promise.all([
            pool.query(invoiceQuery, [invoiceId]),
            pool.query(linesQuery, [invoiceId]),
            pool.query(paymentsQuery, [invoiceId]),
        ]);

        res.json({
            invoice: invoiceRes.rows[0],
            lines: linesRes.rows,
            payments: paymentsRes.rows,
        });
    } catch (err) {
        console.error("Lỗi khi lấy chi tiết hóa đơn", err.message);
        res.status(500).json({error:"Không thể lấy chi tiết hóa đơn"});
    }
});

//API chi tiet cong no phai tra
app.get("/api/payables/:invoice_number/details", async (req, res) => {
    const invoiceNumber = req.params.invoice_number;
    console.log("Đang lấy chi tiết công nợ phải trả cho ", invoiceNumber);

    try {
        const invoiceQuery = `
            SELECT id, invoice_number, invoice_date, due_date, subtotal, tax_amount, total_amount, paid_amount, status, company_id
            FROM public.invoices
            WHERE invoice_number = $1;
        `;

        const invoiceResult = await pool.query(invoiceQuery, [invoiceNumber]);
        if (invoiceResult.rows.length === 0)
            return res.status(404).json({error: "Không tìm thấy hóa đơn"});
        const invoice = invoiceResult.rows[0];

        const linesQuery = `
            SELECT id, description, quantity, unit_price, tax_rate, tax_amount, line_total
            FROM public.invoice_lines
            WHERE invoice_id = $1;
        `;
        const linesResult = await pool.query(linesQuery, [invoice.id]);

        const paymentsQuery = `
            SELECT id, payment_number, payment_date, amount, payment_method, reference_no, notes, created_at
            FROM public.payments 
            WHERE company_id = $1;
        `;
        const paymentsResult = await pool.query(paymentsQuery, [invoice.company_id]);

        const accountQuery = `
            SELECT id, account_id, opening_balance, debit_total, credit_total, closing_balance, updated_at
            FROM public.account_balances
            WHERE fiscal_period_id IN (
                SELECT fiscal_period_id FROM public.payments WHERE company_id = $1    
            );
        `;
        const accountResult = await pool.query(accountQuery, [invoice.company_id]);

        res.json({
            invoice: invoiceResult.rows[0],
            lines: linesResult.rows,
            payments: paymentsResult.rows,
            account_balances: accountResult.rows
        });
    } catch (err) {
        console.error("Lỗi khi lấy chi tiết công nợ phải trả", err.message);
        res.status(500).json({error:"Lỗi máy chủ"});
    }
});

//API so cai
app.get("/api/so-cai", async (req, res) => {
    try {
        const query = `
            SELECT
                je.entry_date AS ngay_hach_toan,
                je.entry_number AS so_chung_tu,
                je.description AS dien_giai,
                je.reference_no AS so_tham_chieu,
                je.status AS trang_thai,
                a.code AS so_hieu_tai_khoan,
                a.name_vn AS ten_tai_khoan,
                jel.debit AS no,
                jel.credit AS co
            FROM public.journal_entry_lines jel
            JOIN public.journal_entries je ON jel.journal_entry_id = je.id
            JOIN public.accounts a ON jel.account_id = a.id
            WHERE je.status = 'POSTED'
            ORDER BY je.entry_date ASC;
        `;

        const result = await pool.query(query);
        console.log("Đã truy vấn sổ cái thành công, tổng số dòng:", result.rowCount);
        res.json(result.rows);
    } catch (err){
        console.error("Lỗi khi truy vấn sổ cái", err.message);
        res.status(500).json({error: "Lỗi máy chủ khi truy vấn sổ cái"});
    }
});

//API hien thi thong tin user
app.get("/api/users", async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT id, company_id, username, email, password_hash, full_name, role, is_active, created_at
            FROM public.users
        `);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Lỗi truy vấn cơ sở dữ liệu" });
    }
});

//APi them user
app.post("/api/users", async (req, res) => {
    const { company_id, username, email, password, full_name, role } = req.body;

    // Validation - Kiểm tra dữ liệu đầu vào
    if (!company_id || !username || !email || !password || !full_name) {
        return res.status(400).json({ 
            error: "Vui lòng cung cấp đầy đủ thông tin bắt buộc",
            required_fields: ["company_id", "username", "email", "password", "full_name"]
        });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({ error: "Email không hợp lệ" });
    }

    // Validate role
    const validRoles = ['ADMIN', 'ACCOUNTANT', 'VIEWER'];
    const userRole = role || 'VIEWER';
    if (!validRoles.includes(userRole)) {
        return res.status(400).json({ 
            error: "Quyền không hợp lệ",
            valid_roles: validRoles 
        });
    }

    try {
        // Kiểm tra username đã tồn tại chưa
        const checkUsername = await pool.query(
            "SELECT id FROM public.users WHERE username = $1",
            [username]
        );

        if (checkUsername.rows.length > 0) {
            return res.status(409).json({ error: "Tên đăng nhập đã tồn tại" });
        }

        // Kiểm tra email đã tồn tại chưa
        const checkEmail = await pool.query(
            "SELECT id FROM public.users WHERE email = $1",
            [email]
        );

        if (checkEmail.rows.length > 0) {
            return res.status(409).json({ error: "Email đã được sử dụng" });
        }

        // // Mã hóa password
        // const saltRounds = 10;
        // const password_hash = await bcrypt.hash(password, saltRounds);

        // Insert user mới vào database
        const result = await pool.query(
            `INSERT INTO public.users 
            (company_id, username, email, password_hash, full_name, role, is_active, created_at) 
            VALUES ($1, $2, $3, $4, $5, $6, true, NOW()) 
            RETURNING id, company_id, username, email, full_name, role, is_active, created_at`,
            [company_id, username, email, password, full_name, userRole]
        );

        const newUser = result.rows[0];

        res.status(201).json({
            message: "Tạo người dùng thành công",
            user: newUser
        });

    } catch (err) {
        console.error("Error creating user:", err);
        res.status(500).json({ 
            error: "Lỗi khi tạo người dùng mới",
            details: err.message 
        });
    }
});

//API cap nhat thong tin users
app.put("/api/users/:id", async (req, res) => {
    const userId = req.params.id;
    const { company_id, username, email, password, full_name, role, is_active } = req.body;

    // Validation - Kiểm tra dữ liệu đầu vào
    if (!company_id || !username || !email || !password || !full_name) {
        return res.status(400).json({ 
            error: "Vui lòng cung cấp đầy đủ thông tin bắt buộc",
            required_fields: ["company_id", "username", "email", "password", "full_name"]
        });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({ error: "Email không hợp lệ" });
    }

    // Validate role
    const validRoles = ['ADMIN', 'ACCOUNTANT', 'VIEWER'];
    const userRole = role || 'VIEWER';
    if (!validRoles.includes(userRole)) {
        return res.status(400).json({ 
            error: "Quyền không hợp lệ",
            valid_roles: validRoles 
        });
    }

    try {
        // Kiểm tra user có tồn tại không
        const checkUser = await pool.query(
            "SELECT id FROM public.users WHERE id = $1",
            [userId]
        );

        if (checkUser.rows.length === 0) {
            return res.status(404).json({ error: "Người dùng không tồn tại" });
        }

        // Kiểm tra username đã tồn tại (ngoại trừ user hiện tại)
        const checkUsername = await pool.query(
            "SELECT id FROM public.users WHERE username = $1 AND id != $2",
            [username, userId]
        );

        if (checkUsername.rows.length > 0) {
            return res.status(409).json({ error: "Tên đăng nhập đã tồn tại" });
        }

        // Kiểm tra email đã tồn tại (ngoại trừ user hiện tại)
        const checkEmail = await pool.query(
            "SELECT id FROM public.users WHERE email = $1 AND id != $2",
            [email, userId]
        );

        if (checkEmail.rows.length > 0) {
            return res.status(409).json({ error: "Email đã được sử dụng" });
        }

        // Update user trong database
        const result = await pool.query(
            `UPDATE public.users 
            SET company_id = $1, 
                username = $2, 
                email = $3, 
                password_hash = $4, 
                full_name = $5, 
                role = $6, 
                is_active = $7,
                updated_at = NOW()
            WHERE id = $8
            RETURNING id, company_id, username, email, full_name, role, is_active, created_at, updated_at`,
            [company_id, username, email, password, full_name, userRole, is_active ?? true, userId]
        );

        const updatedUser = result.rows[0];

        res.status(200).json({
            message: "Cập nhật người dùng thành công",
            user: updatedUser
        });

    } catch (err) {
        console.error("Error updating user:", err);
        res.status(500).json({ 
            error: "Lỗi khi cập nhật người dùng",
            details: err.message 
        });
    }
});

//API xoa user
app.delete("/api/users/:id", async (req, res) => {
    const userId = req.params.id;

    try {
        // Kiểm tra user có tồn tại không
        const checkUser = await pool.query(
            "SELECT id, full_name FROM public.users WHERE id = $1 AND deleted_at IS NULL",
            [userId]
        );

        if (checkUser.rows.length === 0) {
            return res.status(404).json({ error: "Người dùng không tồn tại hoặc đã bị xóa" });
        }

        // Soft delete - cập nhật deleted_at thay vì xóa thật
        const result = await pool.query(
            `UPDATE public.users 
            SET deleted_at = NOW()
            WHERE id = $1
            RETURNING id, full_name, deleted_at`,
            [userId]
        );

        const deletedUser = result.rows[0];

        res.status(200).json({
            message: "Xóa người dùng thành công",
            user: deletedUser
        });

    } catch (err) {
        console.error("Error deleting user:", err);
        res.status(500).json({ 
            error: "Lỗi khi xóa người dùng",
            details: err.message 
        });
    }
});

//Kiem tra ket noi PostgreSQL
pool.connect()
    .then(client => {
        console.log("Kết nối tới PostgreSQL thành công");
        client.release();
    })
    .catch(err => {
        console.error("Lỗi kết nối PostgreSQL", err.message);
    });

app.listen(5000, () => console.log("Backend chạy tại http://localhost:5000"));

