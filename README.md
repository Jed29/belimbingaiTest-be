# Bank Saving System API

RESTful API untuk sistem tabungan bank dengan fitur deposit types (Bronze, Silver, Gold) dan perhitungan bunga bulanan.

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 atau lebih tinggi)
- PostgreSQL (v12 atau lebih tinggi)
- npm atau yarn

### Installation

#### Option 1: Manual Setup
1. **Clone repository dan install dependencies**
```bash
cd bank-saving-backend
npm install
```

2. **Setup Database**
```bash
# Login ke PostgreSQL
psql -U postgres

# Jalankan script database
\i database/init.sql
```

3. **Setup Environment Variables**
```bash
# Copy .env.example ke .env
cp .env.example .env

# Edit file .env dengan konfigurasi database Anda
```

4. **Jalankan Server**
```bash
# Development mode
npm run dev

# Production mode
npm start
```

#### Option 2: Docker Setup (Recommended) 🐳

1. **Jalankan PostgreSQL dengan Docker**
```bash
# Start database dan pgAdmin
docker-compose -f docker-compose.dev.yml up -d

# Tunggu sampai database ready (30 detik)
```

2. **Jalankan Node.js API**
```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Run development server
npm run dev
```

3. **Akses Services**
- API: http://localhost:3000
- pgAdmin: http://localhost:8080 (admin@bank.com / admin123)

#### Option 3: Full Docker
```bash
# Build dan run semua services
docker-compose up --build

# Run in background
docker-compose up -d --build
```

Server akan berjalan di `http://localhost:3000`

## 📚 API Documentation

### Base URL
```
http://localhost:3000/api
```

### Authentication
Semua endpoint yang protected membutuhkan JWT token di header:
```
Authorization: Bearer <your_jwt_token>
```

### Available Endpoints

#### 🔐 Authentication
- `POST /auth/register` - Daftar customer baru
- `POST /auth/login` - Login customer
- `GET /auth/profile` - Get profile (protected)

#### 👤 Accounts
- `POST /accounts/create` - Buat akun baru (protected)
- `GET /accounts/balance` - Lihat saldo dengan perhitungan bunga (protected)
- `GET /accounts/details` - Detail akun lengkap (protected)

#### 💰 Transactions
- `POST /transactions/deposit` - Setor uang (protected)
- `POST /transactions/withdrawal` - Tarik uang (protected)
- `GET /transactions/history` - Riwayat transaksi (protected)
- `GET /transactions/:id` - Detail transaksi (protected)

#### 🏆 Deposit Types
- `GET /deposit-types` - Lihat semua jenis deposit
- `GET /deposit-types/:id` - Detail jenis deposit
- `GET /deposit-types/stats` - Statistik jenis deposit

## 💡 Business Logic

### Aturan Bisnis
1. **Satu Customer = Satu Account**: Setiap customer hanya boleh memiliki 1 akun
2. **Satu Account = Satu Deposit Type**: Akun tidak bisa mengubah jenis deposit
3. **Perhitungan Bunga**: Bunga dihitung bulanan dari tanggal pembuatan akun
4. **Validasi Penarikan**: Saldo tidak boleh minus

### Jenis Deposit
- **Bronze**: 3% per tahun (0.25% per bulan)
- **Silver**: 5% per tahun (0.417% per bulan)
- **Gold**: 7% per tahun (0.583% per bulan)

### Perhitungan Saldo
```javascript
ending_balance = starting_balance + (starting_balance * monthly_rate * months_elapsed)
```

## 📋 Example API Usage

### 1. Register Customer
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@email.com",
    "password": "password123"
  }'
```

### 2. Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@email.com",
    "password": "password123"
  }'
```

### 3. Create Account
```bash
curl -X POST http://localhost:3000/api/accounts/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "deposit_type_id": 2
  }'
```

### 4. Make Deposit
```bash
curl -X POST http://localhost:3000/api/transactions/deposit \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "amount": 1000000,
    "transaction_date": "2024-01-15"
  }'
```

### 5. Check Balance
```bash
curl -X GET http://localhost:3000/api/accounts/balance \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## 🗄️ Database Schema

```sql
-- Customers
CREATE TABLE customers (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Deposit Types
CREATE TABLE deposit_types (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    yearly_return DECIMAL(5,3) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Accounts
CREATE TABLE accounts (
    id SERIAL PRIMARY KEY,
    customer_id INTEGER UNIQUE NOT NULL,
    deposit_type_id INTEGER NOT NULL,
    balance DECIMAL(15,2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id),
    FOREIGN KEY (deposit_type_id) REFERENCES deposit_types(id)
);

-- Transactions
CREATE TABLE transactions (
    id SERIAL PRIMARY KEY,
    account_id INTEGER NOT NULL,
    type VARCHAR(20) NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    transaction_date DATE NOT NULL,
    balance_after DECIMAL(15,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (account_id) REFERENCES accounts(id)
);
```

## 🛠️ Development

### Project Structure
```
bank-saving-backend/
├── config/
│   └── database.js          # Database configuration
├── controllers/
│   ├── authController.js    # Authentication logic
│   ├── accountController.js # Account management
│   ├── transactionController.js # Transaction logic
│   └── depositTypeController.js # Deposit types
├── middleware/
│   ├── auth.js             # JWT authentication
│   └── errorHandler.js     # Error handling
├── models/
│   ├── Customer.js         # Customer model
│   ├── Account.js          # Account model
│   ├── Transaction.js      # Transaction model
│   └── DepositType.js      # DepositType model
├── routes/
│   ├── auth.js            # Auth routes
│   ├── accounts.js        # Account routes
│   ├── transactions.js    # Transaction routes
│   └── depositTypes.js    # Deposit type routes
├── utils/
│   ├── helpers.js         # Utility functions
│   └── validation.js      # Input validation
├── database/
│   └── init.sql          # Database initialization
├── .env.example          # Environment variables template
├── .gitignore
├── package.json
├── server.js             # Main application file
└── README.md
```

### Scripts
- `npm start` - Production mode
- `npm run dev` - Development dengan nodemon
- `npm test` - Run tests (belum implementasi)

## 🔒 Security Features
- Bcrypt password hashing
- JWT authentication
- Input validation dengan Joi
- Rate limiting
- CORS protection
- Helmet security headers
- SQL injection protection

## 📝 License
ISC License