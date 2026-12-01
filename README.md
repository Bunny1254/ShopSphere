# ShopSphere — MERN E-Commerce Application

ShopSphere is a full-stack e-commerce application built with React, Vite, Node.js, Express, and MongoDB. It provides customer shopping and checkout workflows alongside administrative tools for managing store data.

> **Current status:** Configured for local development. The project has not been deployed.

## Features

### Customer
- Register and log in
- Browse the shop and view product details
- Manage a shopping cart
- Checkout using Cash on Delivery (COD) or Razorpay
- View personal orders and order information
- Manage customer profile information

### Admin
- Admin account and protected admin functionality
- Manage products and categories
- Manage customer records and orders
- Update order information/status
- Configure store settings
- View analytics

### Payment behavior
- COD checkout
- Razorpay online checkout
- Based on the project's tested behavior, failed or cancelled online payments do not create an order, and the cart remains available for retry.

## Technology Stack

- **Frontend:** React 19, Vite 8, React Router, Tailwind CSS 4, Axios, Lucide React
- **Backend:** Node.js, Express 5
- **Database:** MongoDB with Mongoose
- **Authentication:** JSON Web Tokens (JWT), bcryptjs password hashing
- **Payments:** Razorpay

## Project Structure

```text
ShopSphere/
├── client/                 # React + Vite frontend
│   ├── public/
│   └── src/
│       ├── components/     # Shared, layout, and product components
│       ├── context/        # Authentication context
│       ├── hooks/
│       ├── pages/
│       │   ├── admin/      # Admin management pages
│       │   ├── auth/       # Login and registration
│       │   └── customer/   # Shop, cart, checkout, orders, profile
│       ├── services/       # API client
│       └── utils/
└── server/                 # Express API
    ├── config/             # MongoDB and Razorpay configuration
    ├── controllers/
    ├── middleware/
    ├── models/             # Mongoose models
    ├── routes/
    ├── scripts/             # Admin account creation script
    ├── services/
    ├── utils/
    └── server.js
```

## Prerequisites

- Node.js and npm
- A MongoDB database (local or hosted)
- Razorpay test credentials for testing online payments

## Local Installation and Setup

### 1. Get the project

If using Git, clone the repository and enter its root directory. Otherwise, open the existing `ShopSphere` project folder.

```bash
git clone <repository-url>
cd ShopSphere
```

### 2. Configure and install the backend

```bash
cd server
npm install
```

Create a `.env` file inside `server/` and provide the variables listed below. Keep the actual values private and do not commit this file.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_jwt_secret
ADMIN_NAME=your_admin_name
ADMIN_EMAIL=your_admin_email
ADMIN_PHONE=your_admin_phone
ADMIN_PASSWORD=your_admin_password_at_least_12_characters
RAZORPAY_KEY_ID=your_razorpay_test_key_id
RAZORPAY_KEY_SECRET=your_razorpay_test_key_secret
```

`PORT` is optional; the backend defaults to `5000`. The admin creation script requires all four `ADMIN_*` values and an admin password of at least 12 characters.

Create the initial admin account from the `server/` directory:

```bash
node scripts/createAdmin.js
```

If an account already exists with the configured admin email, the script makes no changes.

Start the backend from `server/`:

```bash
npm run dev
```

Alternatively, use `npm start` to run `node server.js` without Nodemon. The API connects to MongoDB before it starts listening.

### 3. Configure and install the frontend

Open a second terminal in the project root:

```bash
cd client
npm install
npm run dev
```

Vite prints the local frontend URL in the terminal. The current Axios client uses this API base URL:

```text
http://localhost:5000/api
```

The frontend currently has this URL configured directly in `client/src/services/api.js`; no frontend API URL environment variable is required by that file as provided.

### 4. CORS configuration

The backend reads `FRONTEND_URL` as a comma-separated list of permitted frontend origins. Localhost and `127.0.0.1` origins are allowed during development. If you change the frontend origin, configure `FRONTEND_URL` in `server/.env` accordingly.

## Environment Variables

| Variable | Required | Purpose |
|---|---|---|
| `PORT` | No | Backend port; defaults to `5000` |
| `MONGO_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes for JWT authentication | Secret used to sign authentication tokens |
| `ADMIN_NAME` | For initial admin creation | Admin display name |
| `ADMIN_EMAIL` | For initial admin creation | Admin email; normalized to lowercase |
| `ADMIN_PHONE` | For initial admin creation | Admin phone number |
| `ADMIN_PASSWORD` | For initial admin creation | Initial admin password; minimum 12 characters |
| `RAZORPAY_KEY_ID` | For Razorpay | Razorpay key ID |
| `RAZORPAY_KEY_SECRET` | For Razorpay | Razorpay secret key |
| `FRONTEND_URL` | As needed | Comma-separated allowed frontend origins for CORS |

Use placeholder values in any `.env.example` file. Never include real database credentials, JWT secrets, admin passwords, or Razorpay secrets in source control.

## Available Scripts

### Client (`client/`)

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the frontend for production |
| `npm run lint` | Run ESLint |
| `npm run preview` | Preview the production build locally |

### Server (`server/`)

| Command | Description |
|---|---|
| `npm run dev` | Start the API with Nodemon |
| `npm start` | Start the API with Node.js |
| `node scripts/createAdmin.js` | Create the initial admin account |

## API Overview

The backend API is mounted under `/api`:

| Prefix | Route area |
|---|---|
| `/api/auth` | Authentication |
| `/api/categories` | Categories |
| `/api/products` | Products |
| `/api/orders` | Orders and checkout |
| `/api/customers` | Customer management |
| `/api/analytics` | Analytics |
| `/api/store-settings` | Store settings |
| `/api/cart` | Shopping cart |

The root endpoint (`/`) returns a JSON status message when the API is running. Unknown API paths return a JSON 404 response.

## Authentication and Security Notes

- The frontend stores the JWT under `shopsphere_token` in local storage and attaches it as a Bearer token to API requests.
- Passwords for the initial admin account are hashed with bcryptjs before being stored.
- Keep `.env` files private and use Razorpay test credentials during development.
- Do not expose server-side secrets in frontend code.

## Testing Checklist

Use this checklist to record tests performed on your own environment:

- [ ] Customer registration and login
- [ ] Duplicate registration and invalid login handling
- [ ] Customer/admin access restrictions
- [ ] Product browsing and product details
- [ ] Cart item and quantity behavior
- [ ] Stock validation and inventory updates
- [ ] Successful COD checkout
- [ ] Successful Razorpay test payment
- [ ] Failed or cancelled Razorpay payment
- [ ] Customer order history and order access restrictions
- [ ] Admin product/category/customer/order management
- [ ] Store settings and analytics

## Database Models

The server contains Mongoose models for:

- `User`
- `Product`
- `Category`
- `Cart`
- `Order`
- `StoreSettings`

For a submission or handover, add a model/relationship diagram and document the important fields and references based on the actual schemas.

## Screenshots and API Evidence

Add screenshots or API test evidence to the repository if required. Suggested examples include the shop, product details, cart, checkout, customer orders, and admin management pages. Add the actual screenshot folder or links here when available.

## Deployment

ShopSphere is currently configured for local use. Deployment URLs and hosting details can be added here if the application is deployed later.

## Known Limitations

- The frontend API base URL is currently hard-coded to `http://localhost:5000/api`.
- No deployment is currently configured.

## Author

Add the project author/team, course, and institution details here if needed for submission.
