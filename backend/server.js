/* eslint-disable no-undef */

const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");

const db = require("./db");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use((req, res, next) => {
  if (
    process.env.DEMO_READ_ONLY === "true" &&
    !["GET", "HEAD", "OPTIONS"].includes(req.method)
  ) {
    return res.status(403).json({
      success: false,
      message: "This is a read-only demonstration.",
    });
  }

  next();
});

app.get("/", (req, res) => {
  res.json({
    message: "BuildCompare backend is running.",
  });
});

app.get("/api/test-db", (req, res) => {
  db.query("SELECT 1 AS test", (error, results) => {
    if (error) {
      console.error("Database test failed:", error.message);

      return res.status(500).json({
        success: false,
        message: "Database connection failed.",
      });
    }

    res.json({
      success: true,
      message: "Database connection is working.",
      result: results[0],
    });
  });
});

app.get("/api/materials", (req, res) => {
  const query = `
    SELECT
      id,
      name,
      category,
      unit,
      description
    FROM materials
    ORDER BY id
  `;

  db.query(query, (error, results) => {
    if (error) {
      console.error(
        "Failed to fetch materials:",
        error.message
      );

      return res.status(500).json({
        success: false,
        message: "Failed to fetch materials.",
      });
    }

    res.json({
      success: true,
      materials: results,
    });
  });
});

app.get("/api/suppliers", (req, res) => {
  const query = `
    SELECT
      u.id,
      u.name,
      u.email,
      u.phone,
      sv.verified
    FROM users u
    LEFT JOIN supplier_verification sv
      ON u.id = sv.supplier_id
    WHERE u.role = 'Supplier'
    ORDER BY u.id
  `;

  db.query(query, (error, results) => {
    if (error) {
      console.error(
        "Failed to fetch suppliers:",
        error.message
      );

      return res.status(500).json({
        success: false,
        message: "Failed to fetch suppliers.",
      });
    }

    res.json({
      success: true,
      suppliers: results,
    });
  });
});

app.get("/api/supplier-listings/:supplierId", (req, res) => {
  const supplierId = Number(req.params.supplierId);

  const query = `
    SELECT
      sl.id,
      sl.supplier_id,
      sl.material_id,
      m.name AS material_name,
      m.category,
      m.unit,
      sl.price,
      sl.stock_status,
      sl.updated_at
    FROM supplier_listings sl
    INNER JOIN materials m
      ON sl.material_id = m.id
    WHERE sl.supplier_id = ?
    ORDER BY sl.id
  `;

  db.query(query, [supplierId], (error, results) => {
    if (error) {
      console.error(
        "Failed to fetch supplier listings:",
        error.message
      );

      return res.status(500).json({
        success: false,
        message: "Failed to fetch supplier listings.",
      });
    }

    res.json({
      success: true,
      listings: results,
    });
  });
});

app.post("/api/inquiries", (req, res) => {
  const {
    customerId,
    supplierId,
    materialId,
    customerName,
    customerEmail,
    customerPhone,
    quantity,
    message,
  } = req.body;

  if (
    !customerId ||
    !supplierId ||
    !customerName ||
    !customerEmail
  ) {
    return res.status(400).json({
      success: false,
      message: "Required inquiry fields are missing.",
    });
  }

  const query = `
    INSERT INTO inquiries (
      customer_id,
      supplier_id,
      material_id,
      customer_name,
      customer_email,
      customer_phone,
      quantity,
      message
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;

  const values = [
    customerId,
    supplierId,
    materialId || null,
    customerName,
    customerEmail,
    customerPhone || null,
    quantity || null,
    message || null,
  ];

  db.query(query, values, (error, result) => {
    if (error) {
      console.error(
        "Failed to create inquiry:",
        error.message
      );

      return res.status(500).json({
        success: false,
        message: "Failed to create inquiry.",
      });
    }

    res.status(201).json({
      success: true,
      message: "Inquiry created successfully.",
      inquiryId: result.insertId,
    });
  });
});

app.post("/api/auth/register", async (req, res) => {
  const {
    name,
    email,
    phone,
    password,
    role = "Contractor",
  } = req.body;
  if (!["Contractor", "Supplier"].includes(role)) {
    return res.status(403).json({
      success: false,
      message: "Invalid account role.",
    });
  }

  if (!name || !email || !password) {
    return res.status(400).json({
      success: false,
      message: "Name, email and password are required.",
    });
  }

  const checkQuery = `
    SELECT id
    FROM users
    WHERE email = ?
  `;

  db.query(checkQuery, [email], async (checkError, users) => {
    if (checkError) {
      console.error(
        "Failed to check existing user:",
        checkError.message
      );

      return res.status(500).json({
        success: false,
        message: "Registration failed.",
      });
    }

    if (users.length > 0) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    if (!["Contractor", "Supplier"].includes(role)) {
      return res.status(403).json({
        success: false,
        message: "Invalid account type.",
      });
    }

    const insertQuery = `
      INSERT INTO users (
        name,
        email,
        phone,
        password,
        role
      )
      VALUES (?, ?, ?, ?, ?)
    `;

    const values = [
      name,
      email,
      phone || null,
      hashedPassword,
      role,
    ];

    db.query(insertQuery, values, (insertError, result) => {
      if (insertError) {
        console.error(
          "Failed to register user:",
          insertError.message
        );

        return res.status(500).json({
          success: false,
          message: "Registration failed.",
        });
      }

      res.status(201).json({
        success: true,
        message: "Account created successfully.",
        user: {
          id: result.insertId,
          name,
          email,
          phone: phone || null,
          role,
        },
      });
    });
  });
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Email and password are required.",
    });
  }

  const query = `
    SELECT
      id,
      name,
      email,
      phone,
      role,
      password
    FROM users
    WHERE email = ?
    LIMIT 1
  `;

  db.query(query, [email], async (error, results) => {
    if (error) {
      console.error(
        "Login query failed:",
        error.message
      );

      return res.status(500).json({
        success: false,
        message: "Login failed.",
      });
    }

    if (results.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const user = results[0];

    const passwordMatches = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    res.json({
      success: true,
      message: "Login successful.",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  });
});

app.listen(PORT, () => {
  console.log(`BuildCompare backend running on http://localhost:${PORT}`);
});