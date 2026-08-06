import json
import os

def load_products():
    """Loads product data from a local JSON file."""
    # Get the absolute path to the static directory
    base_dir = os.path.dirname(os.path.abspath(__file__))
    json_path = os.path.join(base_dir, 'static', 'products.json')
    
    try:
        with open(json_path, 'r') as f:
            return json.load(f)
    except Exception as e:
        print(f"Warning: Failed to load products from {json_path} ({e}). Falling back to empty list.")
        return []

# Fetch products once when the module is imported
products = load_products()

def get_product_by_id(product_id):
    for product in products:
        if product["id"] == product_id:
            return product
    return None

def get_product_by_category(category):
    category_products = []
    for product in products:
        if product["category"] == category:
            category_products.append(product)
    return category_products