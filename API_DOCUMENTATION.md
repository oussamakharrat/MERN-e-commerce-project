# E-Commerce API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication
All protected routes require a Bearer token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

---

## Customer Functionalities

### 1. User Registration & Authentication

#### Register Account
```http
POST /users/register
```
**Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "address": "123 Main St"
}
```
**Response:**
```json
{
  "message": "User registered successfully",
  "user": { ... },
  "token": "jwt_token_here"
}
```

#### Login
```http
POST /users/login
```
**Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```
**Response:**
```json
{
  "message": "User logged in successfully",
  "user": { ... },
  "token": "jwt_token_here"
}
```

#### Logout
```http
POST /users/logout
```

### 2. Product Browsing & Search

#### Get All Products (with search, filtering, pagination)
```http
GET /products?search=laptop&category=electronics&sort=price_asc&page=1&limit=10
```

#### Get Single Product
```http
GET /products/:id
```

### 3. Cart Management

#### Get Cart
```http
GET /cart
```
*Requires authentication*

#### Add Item to Cart
```http
POST /cart/add
```
*Requires authentication*
**Body:**
```json
{
  "productId": "product_id_here",
  "quantity": 2
}
```

#### Update Cart Item Quantity
```http
PUT /cart/items/:itemId
```
*Requires authentication*
**Body:**
```json
{
  "quantity": 3
}
```

#### Remove Item from Cart
```http
DELETE /cart/items/:itemId
```
*Requires authentication*

#### Clear Cart
```http
DELETE /cart/clear
```
*Requires authentication*

### 4. Order Management

#### Place Order
```http
POST /orders/place
```
*Requires authentication*
**Body:**
```json
{
  "address": "123 Main St",
  "paymentMethod": "credit_card"
}
```

#### Get Order History
```http
GET /orders/my-orders?page=1&limit=10
```
*Requires authentication*

#### Get Single Order
```http
GET /orders/my-orders/:orderId
```
*Requires authentication*

### 5. Profile Management

#### Get Profile
```http
GET /users/profile
```
*Requires authentication*

#### Update Profile
```http
PUT /users/profile
```
*Requires authentication*
**Body:**
```json
{
  "name": "John Updated",
  "email": "john.updated@example.com",
  "address": "456 New St"
}
```

#### Change Password
```http
PUT /users/change-password
```
*Requires authentication*
**Body:**
```json
{
  "currentPassword": "oldpassword",
  "newPassword": "newpassword123"
}
```

---

## Admin Functionalities

### 1. Admin Authentication
*Same as customer login, but user must have `isAdmin: true`*

### 2. Product Management

#### Create Product
```http
POST /products
```
*Requires admin authentication*
**Body:**
```json
{
  "name": "New Product",
  "description": "Product description",
  "price": 99.99,
  "category": "electronics",
  "stock": 50,
  "image": "image_url_here"
}
```

#### Update Product
```http
PUT /products/:id
```
*Requires admin authentication*
**Body:**
```json
{
  "name": "Updated Product",
  "description": "Updated description",
  "price": 89.99,
  "category": "electronics",
  "stock": 45,
  "image": "new_image_url"
}
```

#### Delete Product
```http
DELETE /products/:id
```
*Requires admin authentication*

#### Update Stock
```http
PATCH /products/:id/stock
```
*Requires admin authentication*
**Body:**
```json
{
  "stock": 100
}
```

### 3. Order Management

#### Get All Orders
```http
GET /orders/all?status=pending&page=1&limit=10
```
*Requires admin authentication*

#### Update Order Status
```http
PATCH /orders/:orderId/status
```
*Requires admin authentication*
**Body:**
```json
{
  "status": "shipped"
}
```
*Valid statuses: pending, processing, shipped, delivered, cancelled*

#### Get Order Statistics
```http
GET /orders/stats
```
*Requires admin authentication*

### 4. User Management

#### Get All Users
```http
GET /users/all?search=john&page=1&limit=10
```
*Requires admin authentication*

#### Get Single User
```http
GET /users/:userId
```
*Requires admin authentication*

#### Update User
```http
PUT /users/:userId
```
*Requires admin authentication*
**Body:**
```json
{
  "name": "Updated Name",
  "email": "updated@example.com",
  "address": "New Address",
  "isAdmin": false
}
```

#### Delete User
```http
DELETE /users/:userId
```
*Requires admin authentication*

---

## Error Responses

### 400 Bad Request
```json
{
  "message": "Validation error message"
}
```

### 401 Unauthorized
```json
{
  "message": "Not authorized, no token"
}
```

### 403 Forbidden
```json
{
  "message": "Not authorized as admin"
}
```

### 404 Not Found
```json
{
  "message": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "message": "Server error",
  "error": "Error details"
}
```

---

## Database Schema

### User
- `_id`: ObjectId
- `name`: String (required)
- `email`: String (required, unique)
- `password`: String (hashed)
- `address`: String
- `isAdmin`: Boolean (default: false)
- `cart`: ObjectId (ref: Cart)
- `createdAt`: Date
- `updatedAt`: Date

### Product
- `_id`: ObjectId
- `name`: String (required)
- `description`: String
- `price`: Number (required)
- `category`: String
- `stock`: Number (default: 0)
- `image`: String
- `createdAt`: Date
- `updatedAt`: Date

### Cart
- `_id`: ObjectId
- `userId`: ObjectId (ref: User, required)
- `items`: Array<ObjectId> (ref: OrderItem)
- `createdAt`: Date
- `updatedAt`: Date

### OrderItem
- `_id`: ObjectId
- `product`: ObjectId (ref: Product, required)
- `quantity`: Number (required)
- `price`: Number (required)

### Order
- `_id`: ObjectId
- `user`: ObjectId (ref: User, required)
- `orderItems`: Array<ObjectId> (ref: OrderItem)
- `total`: Number (required)
- `totalAmount`: Number (required)
- `status`: String (default: 'pending')
- `address`: String
- `paymentMethod`: String
- `createdAt`: Date
- `updatedAt`: Date

---

## Implementation Status

✅ **Customer Functionalities:**
- ✅ Register account
- ✅ Log in / Log out
- ✅ Browse products
- ✅ Search products
- ✅ Add products to cart
- ✅ Manage cart (update/remove items)
- ✅ Place order
- ✅ View order history
- ✅ Update profile

✅ **Admin Functionalities:**
- ✅ Log in as admin
- ✅ Manage products (add, edit, delete)
- ✅ Manage inventory (update stock)
- ✅ View all orders
- ✅ Manage users (view, update, delete)

All functionalities from the use case diagram have been implemented with proper authentication, authorization, and error handling.
