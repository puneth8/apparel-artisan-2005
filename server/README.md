# Apparel Artisan - Database ERD & REST API Specifications

This document maps out the conceptual data models, Entity-Relationship Diagrams (ERDs), and REST API endpoints implemented within the **Apparel Artisan** backend.

---

## 1. Entity-Relationship Diagram (ERD)

Below is the database schematic mapping our collections, compound index attributes, and cardinalities.

```mermaid
erDiagram
  USER {
    ObjectId _id PK
    String username "unique, minlength 3"
    String email "unique, validated lowercase"
    String password "hashed, select false"
    String firstName "trimmed"
    String lastName "trimmed"
    String name "computed fallback"
    String role "customer / admin"
    Date createdAt
    Date updatedAt
  }

  PRODUCT {
    ObjectId _id PK
    String name "trimmed"
    String title "alias fallback"
    String description "trimmed"
    Number price "non-negative validation"
    String imageUrl "http/https validation"
    Array images "gallery lists"
    String category "t-shirt / hoodie / hat"
    Number stockQuantity "total sum"
    Array sizes "S, M, L, XL"
    Array colors "hex values"
    Object artist "name, bio, avatar"
    Array reviews "subdocument array"
    Number ratingsAverage
    Object sizesStock "inventory maps"
    Date createdAt
    Date updatedAt
  }

  CART_ITEM {
    ObjectId _id PK
    ObjectId user FK "index, unique compound"
    ObjectId product FK "unique compound"
    Number quantity "minimum 1"
    String size "unique compound"
    String color "unique compound"
    Date addedAt
    Date createdAt
    Date updatedAt
  }

  ORDER {
    ObjectId _id PK
    ObjectId user FK "ref: User"
    Date orderDate
    Number totalAmount "non-negative"
    Number subtotal
    Number shippingPrice
    String status "Pending / Processing / Shipped / Delivered / Cancelled"
    Object shippingAddress "street, city, state, zipCode, country"
    Array items "embedded OrderItem array"
    Date createdAt
    Date updatedAt
  }

  USER ||--o{ ORDER : places
  USER ||--o{ CART_ITEM : maintains
  PRODUCT ||--o{ CART_ITEM : included_in
  PRODUCT ||--o{ ORDER : referenced_by
```

### Cardinality and Schema Annotations
- **User to Orders (One-to-Many)**: One registered user can place multiple purchase orders in the storefront over time.
- **User to Cart Items (One-to-Many)**: A shopper maintains multiple cart item lines concurrently.
- **Cart Compound Uniqueness**: Applies a compound unique index `{ user: 1, product: 1, size: 1, color: 1 }` to prevent line clutter, forcing quantity increments instead of row additions for identical variations.
- **Historical Snapshots (Order Items)**: Cart item size and color variations are snapped and embedded directly into the Order document's `items` array at checkout, alongside the `priceAtPurchase` to preserve records in case prices or styles change.

---

## 2. API Endpoints Specification

All API paths are prefixed with `/api`. Standard authorization requires a Bearer JWT Token passed in headers: `Authorization: Bearer <JWT_TOKEN>`.

### A. User Management & Authentication

#### 1. Register a User
- **HTTP Method**: `POST`
- **URL Path**: `/api/auth/register`
- **Authentication**: `Public`
- **Request Body**:
  ```json
  {
    "username": "johndoe",
    "email": "john.doe@example.com",
    "password": "securepassword123",
    "firstName": "John",
    "lastName": "Doe"
  }
  ```
- **Success Response (201 Created)**:
  ```json
  {
    "success": true,
    "token": "eyJhbGciOi...",
    "user": {
      "_id": "6654e9...",
      "username": "johndoe",
      "email": "john.doe@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "customer"
    }
  }
  ```
- **Error Response (400 Bad Request)**:
  ```json
  {
    "success": false,
    "message": "Username is already taken."
  }
  ```

#### 2. Authenticate User (Login)
- **HTTP Method**: `POST`
- **URL Path**: `/api/auth/login`
- **Authentication**: `Public`
- **Request Body**:
  ```json
  {
    "email": "john.doe@example.com",
    "password": "securepassword123"
  }
  ```
- **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "token": "eyJhbGciOi...",
    "user": {
      "_id": "6654e9...",
      "username": "johndoe",
      "email": "john.doe@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "customer"
    }
  }
  ```

#### 3. Fetch User Profile
- **HTTP Method**: `GET`
- **URL Path**: `/api/auth/me`
- **Authentication**: `Private (JWT Required)`
- **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "user": {
      "_id": "6654e9...",
      "username": "johndoe",
      "email": "john.doe@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "customer",
      "createdAt": "2026-05-27T12:00:00.000Z"
    }
  }
  ```

---

### B. Product Catalog Management

#### 1. Fetch Catalog List
- **HTTP Method**: `GET`
- **URL Path**: `/api/products`
- **Query Params**: `?category=hoodie&sortBy=price-asc&search=cyber` (Optional)
- **Authentication**: `Public`
- **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "count": 1,
    "products": [
      {
        "_id": "6654a8...",
        "name": "Neon Cyber Synth Tee",
        "price": 29.99,
        "category": "t-shirt",
        "imageUrl": "https://...",
        "stockQuantity": 25,
        "ratingsAverage": 4.5,
        "artist": { "name": "Dexter Vance" }
      }
    ]
  }
  ```

#### 2. Fetch Single Product Details
- **HTTP Method**: `GET`
- **URL Path**: `/api/products/:id`
- **Authentication**: `Public`
- **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "product": {
      "_id": "6654a8...",
      "name": "Neon Cyber Synth Tee",
      "description": "Premium screen printed...",
      "price": 29.99,
      "imageUrl": "https://...",
      "category": "t-shirt",
      "stockQuantity": 25,
      "sizes": ["S", "M", "L", "XL"],
      "colors": ["#000000"],
      "artist": { "name": "Dexter Vance", "bio": "Cyberpunk grids..." },
      "reviews": [],
      "ratingsAverage": 0,
      "sizesStock": { "S": 10, "M": 10 }
    }
  }
  ```

#### 3. Submit Product Rating Review
- **HTTP Method**: `POST`
- **URL Path**: `/api/products/:id/reviews`
- **Authentication**: `Private (JWT Required)`
- **Request Body**:
  ```json
  {
    "rating": 5,
    "comment": "Absolutely love the screen print, extremely warm French Terry cotton!"
  }
  ```
- **Success Response (201 Created)**:
  ```json
  {
    "success": true,
    "message": "Review submitted successfully",
    "reviews": [
      { "username": "John Doe", "rating": 5, "comment": "Absolutely love..." }
    ],
    "ratingsAverage": 5
  }
  ```

#### 4. Create Product (Admin Only)
- **HTTP Method**: `POST`
- **URL Path**: `/api/products`
- **Authentication**: `Private / Admin`
- **Request Body**:
  ```json
  {
    "name": "Astral Horizon Hoodie",
    "description": "Cosmic embroidered eye French Terry...",
    "price": 59.99,
    "imageUrl": "https://...",
    "category": "hoodie",
    "sizes": ["S", "M", "L"],
    "colors": ["#000000"],
    "artist": { "name": "Nova Stardust" }
  }
  ```

---

### C. Server-Side Cart Item Management

#### 1. Fetch Cart list
- **HTTP Method**: `GET`
- **URL Path**: `/api/cart`
- **Authentication**: `Private (JWT Required)`
- **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "count": 1,
    "cart": [
      {
        "_id": "6654c3...",
        "user": "6654e9...",
        "product": {
          "_id": "6654a8...",
          "name": "Neon Cyber Synth Tee",
          "price": 29.99,
          "imageUrl": "https://..."
        },
        "quantity": 2,
        "size": "L",
        "color": "#fe019a"
      }
    ]
  }
  ```

#### 2. Add Item / Increment Quantity
- **HTTP Method**: `POST`
- **URL Path**: `/api/cart`
- **Authentication**: `Private (JWT Required)`
- **Request Body**:
  ```json
  {
    "productId": "6654a8...",
    "quantity": 1,
    "size": "L",
    "color": "#fe019a"
  }
  ```
- **Success Response (201 Created)**:
  ```json
  {
    "success": true,
    "message": "Item added to cart successfully",
    "cartItem": {
      "_id": "6654c3...",
      "user": "6654e9...",
      "product": "6654a8...",
      "quantity": 1,
      "size": "L",
      "color": "#fe019a"
    }
  }
  ```

#### 3. Update Cart Item Quantity
- **HTTP Method**: `PUT`
- **URL Path**: `/api/cart/:itemId`
- **Authentication**: `Private (JWT Required)`
- **Request Body**:
  ```json
  {
    "quantity": 3
  }
  ```

#### 4. Remove Item from Cart
- **HTTP Method**: `DELETE`
- **URL Path**: `/api/cart/:itemId`
- **Authentication**: `Private (JWT Required)`

#### 5. Clear Entire Cart
- **HTTP Method**: `DELETE`
- **URL Path**: `/api/cart`
- **Authentication**: `Private (JWT Required)`

---

### D. Order & Checkout Processing

#### 1. Place Order from Active Cart
- **HTTP Method**: `POST`
- **URL Path**: `/api/orders`
- **Authentication**: `Private (JWT Required)`
- **Request Body**:
  ```json
  {
    "shippingAddress": {
      "street": "456 Graphic Studio Way",
      "city": "Aestheticville",
      "state": "CA",
      "zipCode": "94103",
      "country": "United States"
    }
  }
  ```
- **Success Response (201 Created)**:
  ```json
  {
    "success": true,
    "order": {
      "_id": "6654d5...",
      "user": "6654e9...",
      "items": [
        {
          "product": "6654a8...",
          "quantity": 2,
          "priceAtPurchase": 29.99,
          "title": "Neon Cyber Synth Tee",
          "size": "L",
          "color": "#fe019a"
        }
      ],
      "subtotal": 59.98,
      "shippingPrice": 7.99,
      "totalAmount": 67.97,
      "shippingAddress": {
        "street": "456 Graphic Studio Way",
        "city": "Aestheticville",
        "state": "CA",
        "zipCode": "94103",
        "country": "United States"
      },
      "status": "Pending",
      "createdAt": "2026-05-27T18:24:00.000Z"
    }
  }
  ```

#### 2. Fetch User Orders History
- **HTTP Method**: `GET`
- **URL Path**: `/api/orders`
- **Authentication**: `Private (JWT Required)`
