const express = require('express');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Cart = require('../models/Cart');

const router = express.Router();

// Shop home page
router.get('/', async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true, parentCategory: null }).limit(6);
    const featuredProducts = await Product.find({ isActive: true }).populate('category').limit(8);
    
    res.render('shop/index', {
      title: 'Shopping Cart - Home',
      categories: categories,
      featuredProducts: featuredProducts
    });
  } catch (error) {
    res.render('shop/index', {
      title: 'Shopping Cart - Home',
      categories: [],
      featuredProducts: [],
      error: 'Error loading shop data'
    });
  }
});

// Admin panel
router.get('/admin', (req, res) => {
  res.render('shop/admin/login', {
    title: 'Admin Login - Shopping Cart',
    error: req.session.error || null
  });
  delete req.session.error;
});

// Handle admin login
router.post('/admin/login', (req, res) => {
  const { username, password } = req.body;
  
  if (username === 'admin' && password === 'admin123') {
    req.session.adminLoggedIn = true;
    res.redirect('/shop/admin/dashboard');
  } else {
    req.session.error = 'Invalid admin credentials';
    res.redirect('/shop/admin');
  }
});

// Admin dashboard
router.get('/admin/dashboard', (req, res) => {
  if (!req.session.adminLoggedIn) {
    return res.redirect('/shop/admin');
  }
  
  res.render('shop/admin/dashboard', {
    title: 'Admin Dashboard - Shopping Cart'
  });
});

// Categories management
router.get('/admin/categories', async (req, res) => {
  if (!req.session.adminLoggedIn) {
    return res.redirect('/shop/admin');
  }
  
  try {
    const categories = await Category.find().populate('parentCategory').sort({ createdAt: -1 });
    res.render('shop/admin/categories', {
      title: 'Manage Categories',
      categories: categories
    });
  } catch (error) {
    res.render('shop/admin/categories', {
      title: 'Manage Categories',
      categories: [],
      error: 'Error loading categories'
    });
  }
});

// Add category
router.post('/admin/categories', async (req, res) => {
  if (!req.session.adminLoggedIn) {
    return res.redirect('/shop/admin');
  }
  
  try {
    const { name, description, parentCategory } = req.body;
    const category = new Category({
      name,
      description,
      parentCategory: parentCategory || null
    });
    await category.save();
    res.redirect('/shop/admin/categories');
  } catch (error) {
    req.session.error = 'Error adding category';
    res.redirect('/shop/admin/categories');
  }
});

// Products management
router.get('/admin/products', async (req, res) => {
  if (!req.session.adminLoggedIn) {
    return res.redirect('/shop/admin');
  }
  
  try {
    const products = await Product.find().populate('category').populate('subcategory').sort({ createdAt: -1 });
    const categories = await Category.find({ isActive: true });
    res.render('shop/admin/products', {
      title: 'Manage Products',
      products: products,
      categories: categories
    });
  } catch (error) {
    res.render('shop/admin/products', {
      title: 'Manage Products',
      products: [],
      categories: [],
      error: 'Error loading products'
    });
  }
});

// Add product
router.post('/admin/products', async (req, res) => {
  if (!req.session.adminLoggedIn) {
    return res.redirect('/shop/admin');
  }
  
  try {
    const { name, description, price, category, subcategory, stock } = req.body;
    const product = new Product({
      name,
      description,
      price: parseFloat(price),
      category,
      subcategory: subcategory || null,
      stock: parseInt(stock)
    });
    await product.save();
    res.redirect('/shop/admin/products');
  } catch (error) {
    req.session.error = 'Error adding product';
    res.redirect('/shop/admin/products');
  }
});

// User shop pages
router.get('/products', async (req, res) => {
  try {
    const { category } = req.query;
    let products;
    
    if (category) {
      products = await Product.find({ category, isActive: true }).populate('category').populate('subcategory');
    } else {
      products = await Product.find({ isActive: true }).populate('category').populate('subcategory');
    }
    
    const categories = await Category.find({ isActive: true, parentCategory: null });
    
    res.render('shop/products', {
      title: 'Products - Shopping Cart',
      products: products,
      categories: categories,
      selectedCategory: category
    });
  } catch (error) {
    res.render('shop/products', {
      title: 'Products - Shopping Cart',
      products: [],
      categories: [],
      error: 'Error loading products'
    });
  }
});

// Cart management
router.get('/cart', async (req, res) => {
  const userId = req.session.userId || 'guest';
  
  try {
    let cart = await Cart.findOne({ userId }).populate('items.product');
    if (!cart) {
      cart = new Cart({ userId, items: [], totalAmount: 0 });
    }
    
    res.render('shop/cart', {
      title: 'Shopping Cart',
      cart: cart
    });
  } catch (error) {
    res.render('shop/cart', {
      title: 'Shopping Cart',
      cart: { items: [], totalAmount: 0 },
      error: 'Error loading cart'
    });
  }
});

// Add to cart
router.post('/cart/add', async (req, res) => {
  const userId = req.session.userId || 'guest';
  const { productId, quantity = 1 } = req.body;
  
  try {
    let cart = await Cart.findOne({ userId });
    if (!cart) {
      cart = new Cart({ userId, items: [], totalAmount: 0 });
    }
    
    const existingItem = cart.items.find(item => item.product.toString() === productId);
    if (existingItem) {
      existingItem.quantity += parseInt(quantity);
    } else {
      cart.items.push({ product: productId, quantity: parseInt(quantity) });
    }
    
    // Calculate total
    const products = await Product.find({ _id: { $in: cart.items.map(item => item.product) } });
    cart.totalAmount = cart.items.reduce((total, item) => {
      const product = products.find(p => p._id.toString() === item.product.toString());
      return total + (product ? product.price * item.quantity : 0);
    }, 0);
    
    await cart.save();
    res.redirect('/shop/cart');
  } catch (error) {
    res.redirect('/shop/cart');
  }
});

// Admin logout
router.post('/admin/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Session destruction error:', err);
    }
    res.redirect('/shop/admin');
  });
});

module.exports = router;
