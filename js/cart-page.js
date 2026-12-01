// HAMISI'S MALL – Cart Page Logic

document.addEventListener("DOMContentLoaded", () => {
  updateCartCount();
  renderCartPage();
});

function renderCartPage() {
  const el = document.getElementById("cartPageContent");
  if (!el) return;
  if (cart.length === 0) {
    el.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:60px 20px;">
      <i class="fa fa-shopping-cart" style="font-size:4rem;color:#ccc;display:block;margin-bottom:16px;"></i>
      <h2 style="color:#999;margin-bottom:16px;">Your cart is empty</h2>
      <p style="color:#aaa;margin-bottom:24px;">Looks like you haven't added anything yet.</p>
      <a href="../index.html" style="background:var(--primary);color:#fff;padding:12px 32px;border-radius:24px;font-weight:700;display:inline-block;">Continue Shopping</a>
    </div>`;
    return;
  }
  let subtotal = 0;
  const rows = cart.map(item => {
    const p = PRODUCTS.find(x => x.id === item.id);
    if (!p) return "";
    const lineTotal = p.price * item.qty;
    subtotal += lineTotal;
    return `<tr>
      <td style="display:flex;align-items:center;gap:12px;">
        <img src="${p.img}" alt="${p.name}" style="width:56px;height:56px;object-fit:cover;border-radius:6px;background:#eee;"
             onerror="this.src='https://images.unsplash.com/photo-1560343090-f0409e92791a?w=80&q=60'"/>
        <div>
          <div style="font-weight:600;font-size:.88rem;">${p.name}</div>
          <div style="font-size:.78rem;color:#999;">${p.brand}</div>
        </div>
      </td>
      <td>KES ${p.price.toLocaleString()}</td>
      <td>
        <div style="display:flex;align-items:center;gap:8px;">
          <button onclick="cpQty(${p.id},-1)" style="background:#eee;width:26px;height:26px;border-radius:50%;font-size:1rem;cursor:pointer;border:none;">−</button>
          <span style="font-weight:700;">${item.qty}</span>
          <button onclick="cpQty(${p.id},1)" style="background:#eee;width:26px;height:26px;border-radius:50%;font-size:1rem;cursor:pointer;border:none;">+</button>
        </div>
      </td>
      <td style="font-weight:700;color:var(--primary);">KES ${lineTotal.toLocaleString()}</td>
      <td><button onclick="cpRemove(${p.id})" style="color:var(--primary);font-size:1.1rem;cursor:pointer;background:none;border:none;"><i class="fa fa-trash"></i></button></td>
    </tr>`;
  }).join("");
  const delivery = subtotal >= 2000 ? 0 : 200;
  const total = subtotal + delivery;
  el.innerHTML = `
    <div class="cart-table">
      <table>
        <thead><tr><th>Product</th><th>Price</th><th>Qty</th><th>Total</th><th></th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    <div class="cart-summary-box">
      <h3>Order Summary</h3>
      <div class="summary-row"><span>Subtotal (${cart.reduce((s,i)=>s+i.qty,0)} items)</span><span>KES ${subtotal.toLocaleString()}</span></div>
      <div class="summary-row"><span>Delivery</span><span>${delivery === 0 ? '<span style="color:var(--success);font-weight:700;">FREE</span>' : "KES " + delivery}</span></div>
      ${delivery > 0 ? `<p style="font-size:.78rem;color:#999;margin-bottom:10px;">Add KES ${(2000-subtotal).toLocaleString()} more for free delivery</p>` : ""}
      <div class="summary-row total"><span>Total</span><span>KES ${total.toLocaleString()}</span></div>
      <div style="margin:16px 0;">
        <input type="text" placeholder="Coupon code" style="width:100%;padding:9px 12px;border:1px solid #ddd;border-radius:var(--radius);font-size:.88rem;margin-bottom:8px;"/>
        <button onclick="showToast('Coupon applied! 🎉')" style="width:100%;padding:9px;background:#eee;border-radius:var(--radius);font-weight:600;font-size:.88rem;cursor:pointer;border:none;">Apply Coupon</button>
      </div>
      <button onclick="showToast('🚀 Redirecting to secure checkout…')" class="btn-checkout" style="display:block;text-align:center;cursor:pointer;width:100%;">Proceed to Checkout</button>
      <a href="../index.html" style="display:block;text-align:center;margin-top:12px;font-size:.85rem;color:var(--secondary);">← Continue Shopping</a>
    </div>`;
}

function cpQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty = Math.max(1, item.qty + delta);
  saveCart(); updateCartCount(); renderCartPage();
}

function cpRemove(id) {
  cart = cart.filter(i => i.id !== id);
  saveCart(); updateCartCount(); renderCartPage();
  showToast("Item removed from cart.");
}
