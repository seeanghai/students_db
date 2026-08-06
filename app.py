import json
import datetime
# pyrefly: ignore [missing-import]
from flask import Flask, render_template, abort, request, redirect, url_for, make_response
from products import products, get_product_by_id, get_product_by_category
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate


app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///mydb.sqlite3"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

db = SQLAlchemy(app)
migrate = Migrate(app, db)

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), nullable=False)
    name = db.Column(db.String(120)

                     \
                     , nullable=False, default='')
    password = db.Column(db.String(80), nullable=False)
    email = db.Column(db.String(120), nullable=False, unique=True)
    phone = db.Column(db.String(20), default='')
    profile = db.Column(db.String(120))

def _read_cart_cookie():
    cookie_cart = []
    try:
        cookie_data = request.cookies.get('cart') or request.cookies.get('cart_list')
        if cookie_data:
            cookie_cart = json.loads(cookie_data)
    except Exception:
        pass
    
    normalized = []
    for item in cookie_cart:
        if isinstance(item, dict) and 'id' in item:
            try:
                normalized.append({
                    'id': int(item['id']),
                    'qty': int(item.get('qty', 1)),
                    'price': float(item.get('price', 0.0))
                })
            except (ValueError, TypeError):
                pass
    return normalized
# count qty in cookie
@app.context_processor
def inject_cart_count():
    cookie_cart = []
    try:
        cookie_cart = json.loads(request.cookies.get('cart', '[]'))
    except Exception:
        pass
    total_qty = len(cookie_cart)
    return {'cart_count': total_qty}

@app.get('/')
def home():
    # Show first 4 products as "featured"
    featured = products[:4]
    return render_template('fron/home.html', featured=featured)

@app.get('/product')
def product_list():
    return render_template('fron/product.html', products=products)

@app.get('/product/<int:id>')
def product_detail(id):
    product = get_product_by_id(id)
    if product is None:
        abort(404)
    
    # Get products in the same category, excluding the current product
    related_products = [p for p in get_product_by_category(product['category']) if p['id'] != id]
    # Limit to 4 related products
    related_products = related_products[:4]
    
    return render_template(
        'fron/detail.html',
        product=product,
        related_products=related_products
    )

@app.get('/cart')
def cart():
    cookie_cart = []
    try:
        cookie_cart = json.loads(request.cookies.get('cart', '[]'))
    except Exception:
        pass
        
    cart_items = []
    
    def map_cart_item(item):
        prod = get_product_by_id(int(item['id']))
        if prod:
            mapped = prod.copy()
            mapped['quantity'] = int(item['qty'])
            mapped['price'] = float(item['price'])
            mapped['total'] = mapped['price'] * mapped['quantity']
            return mapped
        return None
        
    cart_items = list(filter(None, map(map_cart_item, cookie_cart)))
    total_amount = sum(item['total'] for item in cart_items)
    
    return render_template('fron/cart.html', cart_items=cart_items, total_amount=total_amount)

@app.get('/cart/add')
def add_to_cart():
    product_id = request.args.get('id')
    qty = int(request.args.get('qty', 1))
    price = float(request.args.get('price', 0.0))
    
    if not product_id:
        return redirect(url_for('product_list'))
        
    cookie_cart = []
    try:
        cookie_cart = json.loads(request.cookies.get('cart', '[]'))
    except Exception:
        pass
        
    found = False
    for item in cookie_cart:
        if str(item['id']) == str(product_id):
            item['qty'] = int(item['qty']) + qty
            item['price'] = price
            found = True
            break
            
    if not found:
        cookie_cart.append({
            'id': str(product_id),
            'qty': qty,
            'price': price
        })
        
    response = make_response(redirect(url_for('cart')))
    response.set_cookie('cart', json.dumps(cookie_cart), max_age=30*24*60*60, path='/')
    return response
#update qty
@app.get('/cart/update')
def update_cart_qty():
    product_id = request.args.get('id')
    delta = int(request.args.get('delta', 0))
    
    if not product_id:
        return redirect(url_for('cart'))
        
    cookie_cart = []
    try:
        cookie_cart = json.loads(request.cookies.get('cart', '[]'))
    except Exception:
        pass
        
    new_cart = []
    for item in cookie_cart:
        if str(item['id']) == str(product_id):
            new_qty = int(item['qty']) + delta
            if new_qty > 0:
                item['qty'] = new_qty
                new_cart.append(item)
        else:
            new_cart.append(item)
            
    response = make_response(redirect(url_for('cart')))
    response.set_cookie('cart', json.dumps(new_cart), max_age=30*24*60*60, path='/')
    return response

@app.get('/cart/remove')
def remove_from_cart():
    product_id = request.args.get('id')
    
    if not product_id:
        return redirect(url_for('cart'))
        
    cookie_cart = []
    try:
        cookie_cart = json.loads(request.cookies.get('cart', '[]'))
    except Exception:
        pass
        
    new_cart = [item for item in cookie_cart if str(item['id']) != str(product_id)]
    
    response = make_response(redirect(url_for('cart')))
    response.set_cookie('cart', json.dumps(new_cart), max_age=30*24*60*60, path='/')
    return response

@app.get('/checkout')
def checkout():
    #cookie_cart tv yk data jenh pi cookie chrome
    cookie_cart = []
    try:
        cookie_cart = json.loads(request.cookies.get('cart', '[]'))
    except Exception:
        pass
        
    cart_items = []
    
    def map_cart_item(item):
        prod = get_product_by_id(int(item['id']))
        if prod:
            mapped = prod.copy()
            mapped['quantity'] = int(item['qty'])
            mapped['price'] = float(item['price'])
            mapped['total'] = mapped['price'] * mapped['quantity']
            return mapped
        return None
        
    cart_items = list(filter(None, map(map_cart_item, cookie_cart)))
    total_amount = sum(item['total'] for item in cart_items)
    
    return render_template('fron/checkout.html', cart_items=cart_items, total_amount=total_amount)

@app.post('/checkout')
def do_checkout():
    # Read posted user info order_info is objecte
    order_info = {
        'first_name': request.form.get('first_name', '').strip(),
        'last_name': request.form.get('last_name', '').strip(),
        'address': request.form.get('address', '').strip(),
        'phone': request.form.get('phone', '').strip(),
        'email': request.form.get('email', '').strip(),
        'payment': request.form.get('payment', '').strip(),
    }

    # Capture cart snapshot before clearing cookie
    cart_before = _read_cart_cookie()
    for item in cart_before:
        product = get_product_by_id(item['id'])
        if product:
            item.update({
                'name': product.get('title', 'Product'),
                'title': product.get('title', 'Product'),
                'image': product.get('image', ''),
                'quantity': item.get('qty', 1),
                'total': float(item.get('price', 0.0)) * int(item.get('qty', 1))
            })

    subtotal = sum(item['price'] * item['qty'] for item in cart_before)
    shipping = 0
    total = subtotal + shipping
    order_id = datetime.datetime.utcnow().strftime('%Y%m%d%H%M%S')
    order_date = datetime.datetime.utcnow().strftime('%Y-%m-%d ')

    # Build a beautiful Telegram order message.
    message = "🛍 <b>NEW ORDER RECEIVED!</b>\n"
    message += "───────────────────\n"
    message += f"🆔 <b>Order ID:</b> <code>#{order_id}</code>\n"
    message += f"📅 <b>Date:</b> {order_date}\n"
    message += f"🙎🏻‍ <b>Customer:</b> {order_info['first_name']} {order_info['last_name']}\n"
    message += f"📱 <b>Phone:</b> <code>{order_info['phone']}</code>\n"
    message += f"📧 <b>Email:</b> {order_info['email']}\n"
    message += f"🗺️ <b>Shipping Address:</b> {order_info['address']}\n"
    message += f"💳 <b>Payment Method:</b> <b>{order_info['payment']}</b>\n"
    message += "───────────────────\n"
    message += "🛒 <b>ITEMS ORDERED:</b>\n"

    for item in cart_before:
        name = item.get('name', 'Product')
        qty = item.get('qty', 1)
        price = item.get('price', 0.0)
        line_total = price * qty
        message += f"• <b>{name}</b>\n"
        message += f"  Qty: {qty} | Price: ${price:.2f} | Total: <b>${line_total:.2f}</b>\n\n"

    message += "───────────────────\n"
    message += "💵 <b>ORDER SUMMARY:</b>\n"
    message += f"Subtotal: ${subtotal:.2f}\n"
    message += f"Shipping: <b>FREE</b>\n"
    message += f"<b>Total Amount:</b> <b>${total:.2f}</b>\n"
    message += "───────────────────\n"
    message += "✅ <b>Order Status:</b> Processing\n"
    # token telegram
    import requests
    bot_token = "8967805277:AAFk1SwCw2_gDY1lpIiXI5dTDuE7h9Ys2Xg"
    url = f"https://api.telegram.org/bot{bot_token}/sendMessage"
    payload = {
        'text': message,
        'parse_mode': 'HTML',
        'chat_id': '@SEANGHAI_SETEC',
        'disable_web_page_preview': False,
        'disable_notification': False,
        'reply_to_message_id': None,
    }
    headers = {
        'accept': 'application/json',
        'User-Agent': 'Telegram Bot SDK - (https://github.com/irazasyed/telegram-bot-sdk)',
        'content-type': 'application/json',
    }
    try:
        requests.post(url, json=payload, headers=headers, timeout=10)
    except Exception:
        pass

    response = make_response(render_template(
        'fron/checkout.html',
        order_placed=True,
        order_info=order_info,
        cart_items=cart_before,
        subtotal=subtotal,
        shipping=shipping,
        total=total,
        total_amount=total,
    ))
    # Clear the cart cookies
    response.set_cookie('cart', json.dumps([]), max_age=0, path='/', samesite='Lax')
    response.set_cookie('cart_list', json.dumps([]), max_age=0, path='/', samesite='Lax')
    return response

@app.route('/admin/login', methods=['GET', 'POST'])
def admin_login():
    if request.method == 'POST':
        username = request.form.get('username')
        password = request.form.get('password')
        # Basic hardcoded check for demo purposes
        if username == 'admin' and password == 'admin':
            return redirect(url_for('admin_dashboard'))
        else:
            return render_template('admin/login.html', error="Invalid username or password (hint: admin/admin)")
    return render_template('admin/login.html')

@app.get('/admin/dashboard')
def admin_dashboard():
    # Keep old route for backward compatibility, redirect to new dashboard
    return redirect(url_for('admin_dashboard_full'))

@app.get('/admin/dashboard-full')
def admin_dashboard_full():
    return render_template('admin/dashboard.html', module='dashboard')
# module use to sidebar
@app.get('/admin/products')
def admin_products():
    return render_template('admin/products.html', module='products')

@app.get('/admin/orders')
def admin_orders():
    return render_template('admin/orders.html', module='orders')

@app.get('/admin/list-user')
def admin_user_list():
    users = User.query.all()
    return render_template('admin/users/index.html', module='users', users=users)

@app.route('/admin/user/add', methods=['GET', 'POST'])
def admin_user_add():
    if request.method == 'POST':
        username = request.form.get('username', '').strip()
        name = request.form.get('name', '').strip()
        email = request.form.get('email', '').strip()
        phone = request.form.get('phone', '').strip()
        password = request.form.get('password', '')
        if username and email and password:
            existing = User.query.filter_by(email=email).first()
            if existing:
                return render_template('admin/users/add.html', module='add_user', error='Email already exists.')
            user = User(username=username, name=name, email=email, phone=phone, password=password)
            db.session.add(user)
            db.session.commit()
            return redirect(url_for('admin_user_list'))
        return render_template('admin/users/add.html', module='add_user', error='Please fill in all required fields.')
    return render_template('admin/users/add.html', module='add_user')

@app.route('/admin/user/edit/<int:id>', methods=['GET', 'POST'])
def admin_user_edit(id):
    user = User.query.get_or_404(id)
    if request.method == 'POST':
        user.username = request.form.get('username', user.username).strip()
        user.name = request.form.get('name', user.name).strip()
        user.email = request.form.get('email', user.email).strip()
        user.phone = request.form.get('phone', user.phone).strip()
        password = request.form.get('password', '').strip()
        if password:
            user.password = password
        db.session.commit()
        return redirect(url_for('admin_user_list'))
    return render_template('admin/users/edit.html', module='users', user=user)

@app.post('/admin/user/delete/<int:id>')
def admin_user_delete(id):
    user = User.query.get_or_404(id)
    db.session.delete(user)
    db.session.commit()
    return redirect(url_for('admin_user_list'))

@app.get('/admin/roles')
def admin_roles():
    return render_template('admin/roles/index.html', module='roles')

@app.get('/admin/permissions')
def admin_permissions():
    return render_template('admin/permissions/index.html', module='permissions')

with app.app_context():
    db.create_all()

if __name__ == '__main__':
    app.run(debug=True)
