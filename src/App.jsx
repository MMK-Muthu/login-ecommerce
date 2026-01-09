import { useState, useEffect } from "react"
import "./App.css"

export default function App() {
  // 🔐 AUTH STATE
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [user, setUser] = useState(null)

  // 🛒 PRODUCTS STATE
  const [products, setProducts] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(10)
  const [loading, setLoading] = useState(false)

  // 🛍️ CART STATE
  const [cart, setCart] = useState([])
  const [showCart, setShowCart] = useState(false)

  // 💳 CHECKOUT STATE
  const [showCheckout, setShowCheckout] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState("card")
  const [shippingAddress, setShippingAddress] = useState({
    fullName: "", address: "", city: "", zipCode: "", phone: ""
  })

  // 📦 ORDER TRACKING STATE
  const [showTracking, setShowTracking] = useState(false)
  const [trackingId, setTrackingId] = useState("")
  const [trackedOrder, setTrackedOrder] = useState(null)
  const [orders, setOrders] = useState([])

  // 🔔 TOAST NOTIFICATION
  const [toast, setToast] = useState({ show: false, message: "", product: null })

  // 📦 FETCH PRODUCTS
  async function fetchProducts(page) {
    setLoading(true)
    try {
      const res = await fetch(`/api/products?page=${page}`)
      const data = await res.json()
      setProducts(data.products)
      setCurrentPage(data.currentPage)
      setTotalPages(data.totalPages)
    } catch (err) {
      console.error("Failed to fetch products:", err)
    }
    setLoading(false)
  }

  // 🔐 LOGIN
  async function login(e) {
    e.preventDefault()
    setError("")
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    })
    const data = await res.json()
    if (res.ok) {
      setIsLoggedIn(true)
      setUser(data.user)
      fetchProducts(1)
      fetchOrders()
    } else {
      setError(data.message)
    }
  }

  // 🚪 LOGOUT
  function logout() {
    setIsLoggedIn(false)
    setUser(null)
    setUsername("")
    setPassword("")
    setCart([])
  }

  // 🛒 ADD TO CART
  function addToCart(product) {
    const existing = cart.find(item => item.id === product.id)
    if (existing) {
      setCart(cart.map(item =>
        item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
      ))
    } else {
      setCart([...cart, { ...product, quantity: 1 }])
    }
    // Show toast notification
    setToast({ show: true, message: "Added to cart!", product })
    setTimeout(() => setToast({ show: false, message: "", product: null }), 2500)
  }

  // 🗑️ REMOVE FROM CART
  function removeFromCart(productId) {
    setCart(cart.filter(item => item.id !== productId))
  }

  // ➕➖ UPDATE QUANTITY
  function updateQuantity(productId, delta) {
    setCart(cart.map(item => {
      if (item.id === productId) {
        const newQty = item.quantity + delta
        return newQty > 0 ? { ...item, quantity: newQty } : item
      }
      return item
    }))
  }

  // 💰 CART TOTAL
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)

  // 💳 PLACE ORDER
  async function placeOrder(e) {
    e.preventDefault()
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: cart,
        paymentMethod,
        shippingAddress,
        totalAmount: cartTotal
      })
    })
    const data = await res.json()
    if (data.success) {
      alert(`🎉 Order placed successfully! Order ID: #${data.order.id}`)
      setCart([])
      setShowCheckout(false)
      setShowCart(false)
      fetchOrders()
    }
  }

  // 📦 FETCH ORDERS
  async function fetchOrders() {
    const res = await fetch("/api/orders")
    const data = await res.json()
    setOrders(data)
  }

  // 📦 TRACK ORDER
  async function trackOrder(e) {
    e.preventDefault()
    const res = await fetch(`/api/orders/${trackingId}`)
    if (res.ok) {
      const data = await res.json()
      setTrackedOrder(data)
    } else {
      setTrackedOrder(null)
      alert("Order not found!")
    }
  }

  // 🔄 SLIDE NAVIGATION
  function goToPage(page) {
    if (page >= 1 && page <= totalPages) {
      fetchProducts(page)
    }
  }

  // 🔐 LOGIN PAGE
  if (!isLoggedIn) {
    return (
      <div className="login-page">
        <div className="login-background">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
        </div>
        <div className="login-container">
          <div className="login-brand">
            <span className="logo">🛍️</span>
            <h1>LuxeCart</h1>
            <p>Premium Shopping Experience</p>
          </div>
          <form className="login-form" onSubmit={login}>
            <h2>Welcome Back</h2>
            <div className="input-group">
              <span className="input-icon">👤</span>
              <input
                type="text"
                placeholder="Username"
                value={username}
                onChange={e => setUsername(e.target.value)}
                required
              />
            </div>
            <div className="input-group">
              <span className="input-icon">🔒</span>
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="login-btn">Sign In</button>
            {error && <p className="error-msg">{error}</p>}
            <p className="login-hint">Demo: admin / 1234</p>
          </form>
        </div>
      </div>
    )
  }

  // 🏠 MAIN APP
  return (
    <div className="app">
      {/* 🔝 HEADER */}
      <header className="header">
        <div className="header-content">
          <div className="brand">
            <span className="logo">🛍️</span>
            <h1>LuxeCart</h1>
          </div>
          <nav className="nav-links">
            <button onClick={() => { setShowCart(false); setShowTracking(false); setShowCheckout(false) }}>
              🏠 Shop
            </button>
            <button onClick={() => { setShowTracking(true); setShowCart(false); setShowCheckout(false) }}>
              📦 Track Order
            </button>
          </nav>
          <div className="header-actions">
            <button className="cart-btn" onClick={() => { setShowCart(true); setShowTracking(false) }}>
              🛒 Cart
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </button>
            <div className="user-info">
              <span>👋 {user?.name}</span>
              <button className="logout-btn" onClick={logout}>Logout</button>
            </div>
          </div>
        </div>
      </header>

      {/* 🔔 TOAST NOTIFICATION */}
      {toast.show && (
        <div className="toast">
          <span className="toast-icon">{toast.product?.image}</span>
          <div className="toast-content">
            <strong>{toast.product?.name}</strong>
            <span>{toast.message}</span>
          </div>
          <button className="toast-action" onClick={() => setShowCart(true)}>View Cart</button>
        </div>
      )}

      {/* 📦 ORDER TRACKING VIEW */}
      {showTracking && (
        <div className="tracking-section">
          <div className="tracking-container">
            <h2>📦 Track Your Order</h2>
            <form className="tracking-form" onSubmit={trackOrder}>
              <input
                type="text"
                placeholder="Enter Order ID (e.g., 1001)"
                value={trackingId}
                onChange={e => setTrackingId(e.target.value)}
              />
              <button type="submit">Track</button>
            </form>

            {trackedOrder && (
              <div className="order-details">
                <div className="order-header">
                  <h3>Order #{trackedOrder.id}</h3>
                  <span className={`status ${trackedOrder.status}`}>{trackedOrder.status.toUpperCase()}</span>
                </div>
                <div className="order-timeline">
                  {trackedOrder.statusHistory.map((step, i) => (
                    <div key={i} className="timeline-step active">
                      <div className="step-dot"></div>
                      <div className="step-content">
                        <span className="step-status">{step.status}</span>
                        <span className="step-date">{new Date(step.date).toLocaleString()}</span>
                        <span className="step-message">{step.message}</span>
                      </div>
                    </div>
                  ))}
                  {trackedOrder.status !== "delivered" && (
                    <>
                      <div className="timeline-step pending">
                        <div className="step-dot"></div>
                        <div className="step-content">
                          <span className="step-status">Shipped</span>
                        </div>
                      </div>
                      <div className="timeline-step pending">
                        <div className="step-dot"></div>
                        <div className="step-content">
                          <span className="step-status">Out for Delivery</span>
                        </div>
                      </div>
                      <div className="timeline-step pending">
                        <div className="step-dot"></div>
                        <div className="step-content">
                          <span className="step-status">Delivered</span>
                          <span className="step-date">Est: {new Date(trackedOrder.estimatedDelivery).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </>
                  )}
                </div>
                <div className="order-items">
                  <h4>Items Ordered</h4>
                  {trackedOrder.items.map(item => (
                    <div key={item.id} className="order-item">
                      <span>{item.image} {item.name}</span>
                      <span>x{item.quantity}</span>
                      <span>${item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>
                <div className="order-total">
                  <strong>Total: ${trackedOrder.totalAmount}</strong>
                </div>
              </div>
            )}

            {orders.length > 0 && (
              <div className="recent-orders">
                <h3>Your Recent Orders</h3>
                {orders.map(order => (
                  <div key={order.id} className="recent-order-card" onClick={() => { setTrackingId(order.id.toString()); setTrackedOrder(order) }}>
                    <span>Order #{order.id}</span>
                    <span className={`status ${order.status}`}>{order.status}</span>
                    <span>${order.totalAmount}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 🛒 CART SIDEBAR */}
      {showCart && !showCheckout && (
        <div className="cart-overlay" onClick={() => setShowCart(false)}>
          <div className="cart-sidebar" onClick={e => e.stopPropagation()}>
            <div className="cart-header">
              <h2>🛒 Your Cart</h2>
              <button className="close-btn" onClick={() => setShowCart(false)}>✕</button>
            </div>
            {cart.length === 0 ? (
              <div className="cart-empty">
                <span>🛒</span>
                <p>Your cart is empty</p>
              </div>
            ) : (
              <>
                <div className="cart-items">
                  {cart.map(item => (
                    <div key={item.id} className="cart-item">
                      <span className="item-image">{item.image}</span>
                      <div className="item-details">
                        <h4>{item.name}</h4>
                        <p>${item.price}</p>
                      </div>
                      <div className="quantity-controls">
                        <button onClick={() => updateQuantity(item.id, -1)}>−</button>
                        <span>{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, 1)}>+</button>
                      </div>
                      <button className="remove-btn" onClick={() => removeFromCart(item.id)}>🗑️</button>
                    </div>
                  ))}
                </div>
                <div className="cart-footer">
                  <div className="cart-total">
                    <span>Total:</span>
                    <span className="total-amount">${cartTotal}</span>
                  </div>
                  <button className="checkout-btn" onClick={() => setShowCheckout(true)}>
                    Proceed to Checkout
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* 💳 CHECKOUT */}
      {showCheckout && (
        <div className="checkout-overlay">
          <div className="checkout-container">
            <button className="close-btn" onClick={() => setShowCheckout(false)}>✕</button>
            <h2>💳 Checkout</h2>
            <form onSubmit={placeOrder}>
              <div className="checkout-section">
                <h3>📍 Shipping Address</h3>
                <input
                  placeholder="Full Name"
                  value={shippingAddress.fullName}
                  onChange={e => setShippingAddress({ ...shippingAddress, fullName: e.target.value })}
                  required
                />
                <input
                  placeholder="Address"
                  value={shippingAddress.address}
                  onChange={e => setShippingAddress({ ...shippingAddress, address: e.target.value })}
                  required
                />
                <div className="input-row">
                  <input
                    placeholder="City"
                    value={shippingAddress.city}
                    onChange={e => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                    required
                  />
                  <input
                    placeholder="ZIP Code"
                    value={shippingAddress.zipCode}
                    onChange={e => setShippingAddress({ ...shippingAddress, zipCode: e.target.value })}
                    required
                  />
                </div>
                <input
                  placeholder="Phone Number"
                  value={shippingAddress.phone}
                  onChange={e => setShippingAddress({ ...shippingAddress, phone: e.target.value })}
                  required
                />
              </div>

              <div className="checkout-section">
                <h3>💳 Payment Method</h3>
                <div className="payment-options">
                  <label className={`payment-option ${paymentMethod === 'card' ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      name="payment"
                      value="card"
                      checked={paymentMethod === 'card'}
                      onChange={e => setPaymentMethod(e.target.value)}
                    />
                    <span className="payment-icon">💳</span>
                    <span>Credit/Debit Card</span>
                  </label>
                  <label className={`payment-option ${paymentMethod === 'paypal' ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      name="payment"
                      value="paypal"
                      checked={paymentMethod === 'paypal'}
                      onChange={e => setPaymentMethod(e.target.value)}
                    />
                    <span className="payment-icon">🅿️</span>
                    <span>PayPal</span>
                  </label>
                  <label className={`payment-option ${paymentMethod === 'cod' ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      name="payment"
                      value="cod"
                      checked={paymentMethod === 'cod'}
                      onChange={e => setPaymentMethod(e.target.value)}
                    />
                    <span className="payment-icon">💵</span>
                    <span>Cash on Delivery</span>
                  </label>
                  <label className={`payment-option ${paymentMethod === 'upi' ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      name="payment"
                      value="upi"
                      checked={paymentMethod === 'upi'}
                      onChange={e => setPaymentMethod(e.target.value)}
                    />
                    <span className="payment-icon">📱</span>
                    <span>UPI Payment</span>
                  </label>
                </div>
              </div>

              <div className="checkout-section">
                <h3>🛒 Order Summary</h3>
                <div className="order-summary">
                  {cart.map(item => (
                    <div key={item.id} className="summary-item">
                      <span>{item.image} {item.name} × {item.quantity}</span>
                      <span>${item.price * item.quantity}</span>
                    </div>
                  ))}
                  <div className="summary-divider"></div>
                  <div className="summary-row">
                    <span>Subtotal</span>
                    <span>${cartTotal}</span>
                  </div>
                  <div className="summary-row">
                    <span>Shipping</span>
                    <span className="free">FREE</span>
                  </div>
                  <div className="summary-row total">
                    <span>Total</span>
                    <span>${cartTotal}</span>
                  </div>
                </div>
              </div>

              <button type="submit" className="place-order-btn">
                🎉 Place Order - ${cartTotal}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 🏠 MAIN CONTENT */}
      {!showTracking && !showCheckout && (
        <main className="main-content">
          {/* HERO SECTION */}
          <section className="hero">
            <div className="hero-content">
              <h1>Discover Premium Products</h1>
              <p>100+ curated items across 10 categories</p>
              <div className="hero-stats">
                <div className="stat">
                  <span className="stat-number">100+</span>
                  <span className="stat-label">Products</span>
                </div>
                <div className="stat">
                  <span className="stat-number">10</span>
                  <span className="stat-label">Categories</span>
                </div>
                <div className="stat">
                  <span className="stat-number">Free</span>
                  <span className="stat-label">Shipping</span>
                </div>
              </div>
            </div>
          </section>

          {/* PRODUCTS SLIDESHOW */}
          <section className="products-section">
            <div className="section-header">
              <h2>Featured Products</h2>
              <div className="page-indicator">
                Page {currentPage} of {totalPages} • {products[0]?.category || 'All'} Collection
              </div>
            </div>

            {loading ? (
              <div className="loading">
                <div className="spinner"></div>
                <p>Loading products...</p>
              </div>
            ) : (
              <div className="products-grid">
                {products.map(product => (
                  <div key={product.id} className="product-card">
                    <div className="product-image">
                      <span>{product.image}</span>
                      {!product.inStock && <div className="out-of-stock">Out of Stock</div>}
                    </div>
                    <div className="product-info">
                      <span className="product-category">{product.category}</span>
                      <h3>{product.name}</h3>
                      <div className="product-rating">
                        {"⭐".repeat(Math.round(product.rating))}
                        <span>({product.reviews})</span>
                      </div>
                      <div className="product-price">
                        <span className="current-price">${product.price}</span>
                        <span className="original-price">${product.originalPrice}</span>
                      </div>
                      <button
                        className="add-to-cart-btn"
                        onClick={() => addToCart(product)}
                        disabled={!product.inStock}
                      >
                        {product.inStock ? '🛒 Add to Cart' : 'Out of Stock'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* SLIDESHOW NAVIGATION */}
            <div className="slideshow-nav">
              <button
                className="nav-btn prev"
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
              >
                ← Previous
              </button>
              <div className="page-dots">
                {[...Array(totalPages)].map((_, i) => (
                  <button
                    key={i}
                    className={`page-dot ${currentPage === i + 1 ? 'active' : ''}`}
                    onClick={() => goToPage(i + 1)}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <button
                className="nav-btn next"
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                Next →
              </button>
            </div>
          </section>
        </main>
      )}

      {/* 🔽 FOOTER */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-section">
            <h3>🛍️ LuxeCart</h3>
            <p>Premium shopping experience with quality products and fast delivery.</p>
          </div>
          <div className="footer-section">
            <h4>Quick Links</h4>
            <ul>
              <li><a href="#">Home</a></li>
              <li><a href="#">Products</a></li>
              <li><a href="#">Categories</a></li>
              <li><a href="#">Deals</a></li>
            </ul>
          </div>
          <div className="footer-section">
            <h4>Customer Service</h4>
            <ul>
              <li><a href="#">Contact Us</a></li>
              <li><a href="#">FAQ</a></li>
              <li><a href="#">Returns</a></li>
              <li><a href="#">Track Order</a></li>
            </ul>
          </div>
          <div className="footer-section">
            <h4>Connect With Us</h4>
            <div className="social-links">
              <span>📘</span>
              <span>📸</span>
              <span>🐦</span>
              <span>📺</span>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2026 LuxeCart. All rights reserved. | Made with ❤️</p>
        </div>
      </footer>
    </div>
  )
}
