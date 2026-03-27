import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, Navigate } from 'react-router-dom';
import { ShoppingBag, Plus, LogIn, LogOut, Trash2, Package, User, ChevronRight, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---
interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  image_path: string;
}

// --- Components ---

const Navbar = ({ isAdmin, onLogout }: { isAdmin: boolean; onLogout: () => void }) => (
  <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 px-4 md:px-6 py-3 md:py-4 flex items-center justify-between">
    <Link to="/" className="flex items-center gap-2 group">
      <div className="w-8 h-8 md:w-10 md:h-10 bg-black rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
        <ShoppingBag className="text-white w-4 h-4 md:w-5 md:h-5" />
      </div>
      <span className="text-lg md:text-xl font-bold tracking-tighter">VOGUE VAULT</span>
    </Link>
    <div className="flex items-center gap-4 md:gap-6">
      <Link to="/" className="text-xs md:text-sm font-medium hover:text-gray-500 transition-colors">Shop</Link>
      {isAdmin ? (
        <>
          <Link to="/admin" className="text-xs md:text-sm font-medium hover:text-gray-500 transition-colors">Admin</Link>
          <button onClick={onLogout} className="text-xs md:text-sm font-medium text-red-500 hover:text-red-600 transition-colors flex items-center gap-1">
            <LogOut className="w-3 h-3 md:w-4 md:h-4" /> Logout
          </button>
        </>
      ) : (
        <Link to="/login" className="text-xs md:text-sm font-medium hover:text-gray-500 transition-colors flex items-center gap-1">
          <LogIn className="w-3 h-3 md:w-4 md:h-4" /> Login
        </Link>
      )}
    </div>
  </nav>
);

const ProductCard = ({ product }: { product: Product }) => {
  const whatsappUrl = `https://wa.me/message/5OTNULUWXPWMH1?src=qr&text=${encodeURIComponent(`Hello, I'm interested in ordering: ${product.name} ($${product.price.toFixed(2)})`)}`;

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="group cursor-pointer"
    >
      <a 
        href={whatsappUrl} 
        target="_blank" 
        rel="noopener noreferrer"
        className="block"
      >
        <div className="relative aspect-[3/4] overflow-hidden bg-gray-100 rounded-2xl mb-4">
          <img 
            src={product.image_path} 
            alt={product.name} 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            referrerPolicy="no-referrer"
          />
          <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold shadow-sm">
            ${product.price.toFixed(2)}
          </div>
          <div className="absolute bottom-4 left-4 right-4 bg-black text-white py-3 rounded-xl opacity-0 translate-y-4 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0 font-medium text-sm text-center">
            Order on WhatsApp
          </div>
        </div>
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-semibold text-gray-900 mb-1">{product.name}</h3>
            <p className="text-sm text-gray-500 line-clamp-1">{product.description}</p>
          </div>
          <div className="flex items-center gap-1 text-xs text-yellow-500 font-medium">
            <Star className="w-3 h-3 fill-current" />
            4.8
          </div>
        </div>
      </a>
    </motion.div>
  );
};

// --- Pages ---

const HomePage = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/products')
      .then(res => res.json())
      .then(data => {
        setProducts(data);
        setLoading(false);
      });
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12">
      <header className="mb-10 md:mb-16">
        <motion.h1 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-4xl md:text-6xl font-bold tracking-tighter mb-4"
        >
          NEW ARRIVALS
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="text-sm md:text-base text-gray-500 max-w-md"
        >
          Discover our latest collection of premium essentials designed for the modern lifestyle.
        </motion.p>
      </header>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-8">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="animate-pulse">
              <div className="aspect-[3/4] bg-gray-200 rounded-2xl mb-4" />
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
              <div className="h-4 bg-gray-200 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-8">
          {products.map(product => (
            <div key={product.id}>
              <ProductCard product={product} />
            </div>
          ))}
          {products.length === 0 && (
            <div className="col-span-full py-20 text-center border-2 border-dashed border-gray-100 rounded-3xl">
              <Package className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900">No products yet</h3>
              <p className="text-gray-500">Check back later or add some in the admin panel.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const LoginPage = ({ onLogin }: { onLogin: (email: string) => void }) => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    const data = await res.json();
    if (data.success) {
      onLogin(email);
      navigate('/admin');
    } else {
      setError('Invalid admin credentials');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 md:px-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-white p-6 md:p-10 rounded-3xl shadow-2xl shadow-gray-100 border border-gray-100"
      >
        <div className="text-center mb-8 md:mb-10">
          <div className="w-12 h-12 md:w-16 md:h-16 bg-black rounded-2xl flex items-center justify-center mx-auto mb-4 md:mb-6">
            <User className="text-white w-6 h-6 md:w-8 md:h-8" />
          </div>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Admin Access</h2>
          <p className="text-sm md:text-base text-gray-500 mt-2">Enter your credentials to manage the vault.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold mb-2 text-gray-700">Gmail Address</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="amahhee1020e@gmail.com"
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all"
              required
            />
            <p className="text-[10px] text-gray-400 mt-2">Hint: Use the specific email requested.</p>
          </div>
          {error && <p className="text-red-500 text-sm font-medium">{error}</p>}
          <button 
            type="submit"
            className="w-full bg-black text-white py-4 rounded-xl font-bold hover:bg-gray-900 transition-colors flex items-center justify-center gap-2"
          >
            Sign In <ChevronRight className="w-4 h-4" />
          </button>
        </form>
      </motion.div>
    </div>
  );
};

const AdminPage = () => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchProducts = () => {
    fetch('/api/products')
      .then(res => res.json())
      .then(setProducts);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!image) return;

    setIsSubmitting(true);
    const formData = new FormData();
    formData.append('name', name);
    formData.append('description', description);
    formData.append('price', price);
    formData.append('image', image);

    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        body: formData
      });
      if (res.ok) {
        setName('');
        setDescription('');
        setPrice('');
        setImage(null);
        fetchProducts();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      if (res.ok) fetchProducts();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12 grid lg:grid-cols-[400px,1fr] gap-12 lg:gap-16">
      <aside>
        <div className="lg:sticky lg:top-32 mb-12 lg:mb-0">
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-6 md:mb-8">Add Product</h2>
          <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6 bg-gray-50 p-6 md:p-8 rounded-3xl border border-gray-100">
            <div>
              <label className="block text-sm font-semibold mb-2">Product Name</label>
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2 md:py-3 rounded-xl bg-white border border-gray-200 outline-none focus:ring-2 focus:ring-black"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">Description</label>
              <textarea 
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2 md:py-3 rounded-xl bg-white border border-gray-200 outline-none focus:ring-2 focus:ring-black min-h-[80px] md:min-h-[100px]"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">Price ($)</label>
              <input 
                type="number" 
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-4 py-2 md:py-3 rounded-xl bg-white border border-gray-200 outline-none focus:ring-2 focus:ring-black"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">Image</label>
              <div className="relative group">
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={(e) => setImage(e.target.files?.[0] || null)}
                  className="hidden"
                  id="image-upload"
                  required
                />
                <label 
                  htmlFor="image-upload"
                  className="w-full flex flex-col items-center justify-center px-4 py-6 md:py-8 border-2 border-dashed border-gray-300 rounded-2xl cursor-pointer hover:border-black hover:bg-white transition-all group"
                >
                  {image ? (
                    <span className="text-sm font-medium text-black truncate max-w-full px-2">{image.name}</span>
                  ) : (
                    <>
                      <Plus className="w-6 h-6 md:w-8 md:h-8 text-gray-400 group-hover:text-black mb-2" />
                      <span className="text-[10px] md:text-xs text-gray-500 font-medium">Click to upload image</span>
                    </>
                  )}
                </label>
              </div>
            </div>
            <button 
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-black text-white py-3 md:py-4 rounded-xl font-bold hover:bg-gray-900 transition-colors disabled:opacity-50"
            >
              {isSubmitting ? 'Adding...' : 'Publish Product'}
            </button>
          </form>
        </div>
      </aside>

      <main className="overflow-x-auto">
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-6 md:mb-8">Inventory</h2>
        <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden min-w-[600px] lg:min-w-0">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">Product</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">Price</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">Created</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.map(product => (
                <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <img src={product.image_path} className="w-12 h-12 rounded-lg object-cover" alt="" />
                      <div>
                        <div className="font-semibold text-gray-900">{product.name}</div>
                        <div className="text-xs text-gray-500 line-clamp-1">{product.description}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-medium">${product.price.toFixed(2)}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">Just now</td>
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => handleDelete(product.id)}
                      className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-gray-500 italic">
                    No products in inventory.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
};

// --- Root App ---

export default function App() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/auth/status')
      .then(res => res.json())
      .then(data => {
        setIsAdmin(data.isAdmin);
        setLoading(false);
      });
  }, []);

  const handleLogout = async () => {
    await fetch('/api/logout', { method: 'POST' });
    setIsAdmin(false);
  };

  if (loading) return null;

  return (
    <Router>
      <div className="min-h-screen bg-white text-gray-900 font-sans selection:bg-black selection:text-white overflow-x-hidden">
        <Navbar isAdmin={isAdmin} onLogout={handleLogout} />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage onLogin={() => setIsAdmin(true)} />} />
          <Route 
            path="/admin" 
            element={isAdmin ? <AdminPage /> : <Navigate to="/login" />} 
          />
        </Routes>
        
        <footer className="border-t border-gray-100 py-12 px-6 mt-20">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-black rounded-full flex items-center justify-center">
                <ShoppingBag className="text-white w-4 h-4" />
              </div>
              <span className="font-bold tracking-tighter">VOGUE VAULT</span>
            </div>
            <p className="text-sm text-gray-400">© 2026 Vogue Vault. All rights reserved.</p>
            <div className="flex gap-6 text-sm font-medium text-gray-500">
              <a href="#" className="hover:text-black transition-colors">Privacy</a>
              <a href="#" className="hover:text-black transition-colors">Terms</a>
              <a href="#" className="hover:text-black transition-colors">Contact</a>
            </div>
          </div>
        </footer>
      </div>
    </Router>
  );
}
