import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  UtensilsCrossed, 
  QrCode, 
  ShoppingBag, 
  Users, 
  DollarSign, 
  Award, 
  Plus, 
  Trash2, 
  LogOut, 
  Clock, 
  CheckCircle, 
  ExternalLink,
  Printer,
  X,
  UploadCloud,
  Image as ImageIcon,
  Loader2,
  Pencil,
  Search,
  Volume2
} from 'lucide-react';
import { managerApi, ttsApi, ApiError } from '../../services/api.js';
import { useStaffAuth } from '../../context/StaffAuthContext.js';
import { useTenant } from '../../context/TenantContext.js';
import { ThemeToggle } from '../../components/ThemeToggle.js';
import { ReceiptModal, ReceiptData } from '../../components/ReceiptModal.js';

export const ManagerDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useStaffAuth();
  const { restaurant } = useTenant();

  const [activeTab, setActiveTab] = useState<'overview' | 'menu' | 'tables' | 'sales' | 'staff' | 'loyalty' | 'voice'>('overview');

  // Overview / Sales Data
  const [salesData, setSalesData] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);

  // Menu State
  const [categories, setCategories] = useState<any[]>([]);
  const [menuSearch, setMenuSearch] = useState('');
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [isSavingItem, setIsSavingItem] = useState(false);
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [catForm, setCatForm] = useState({
    name: '',
    description: '',
    sort_order: '0',
    is_active: true
  });
  const [itemForm, setItemForm] = useState<{
    name: string;
    category_id: string;
    description: string;
    base_price_rupees: string;
    image_url: string;
    dietary_type: string;
    preparation_time_minutes: string;
    is_available: boolean;
    sort_order: string;
    variants: Array<{ name: string; price_rupees: string }>;
    modifier_groups: Array<{
      name: string;
      is_required: boolean;
      min_selection: number;
      max_selection: number;
      modifiers: Array<{ name: string; price_rupees: string }>;
    }>;
  }>({
    name: '',
    category_id: '',
    description: '',
    base_price_rupees: '',
    image_url: '',
    dietary_type: 'veg',
    preparation_time_minutes: '15',
    is_available: true,
    sort_order: '0',
    variants: [],
    modifier_groups: []
  });
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [imageUploadError, setImageUploadError] = useState<string | null>(null);
  const [imagePreviewError, setImagePreviewError] = useState(false);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Tables State
  const [tables, setTables] = useState<any[]>([]);
  const [newTableNum, setNewTableNum] = useState('');
  const [newTableCap, setNewTableCap] = useState('4');
  const [activeQrModal, setActiveQrModal] = useState<any>(null);
  const [activeReceipt, setActiveReceipt] = useState<ReceiptData | null>(null);

  // Staff State
  const [staffList, setStaffList] = useState<any[]>([]);
  const [isAddStaffModalOpen, setIsAddStaffModalOpen] = useState(false);
  const [staffForm, setStaffForm] = useState({
    full_name: '',
    email: '',
    password: '',
    role: 'waiter'
  });

  // Voice savings State
  const [voiceStats, setVoiceStats] = useState<any>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  // Loyalty State
  const [customers, setCustomers] = useState<any[]>([]);
  const [loyaltyLedger, setLoyaltyLedger] = useState<any[]>([]);

  const handleAuthError = (err: any) => {
    if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
      navigate('/s/login');
      return true;
    }
    return false;
  };

  const loadMenu = async () => {
    try {
      const data = await managerApi.getMenu();
      setCategories(data.categories || []);
      if (data.categories && data.categories.length > 0 && !itemForm.category_id) {
        setItemForm((prev) => ({ ...prev, category_id: data.categories[0].id }));
      }
    } catch (err) {
      if (!handleAuthError(err)) {
        console.error(err);
      }
    }
  };

  const loadTables = async () => {
    try {
      const data = await managerApi.getTables();
      setTables(data.tables || []);
    } catch (err) {
      if (!handleAuthError(err)) {
        console.error(err);
      }
    }
  };

  const loadSalesAndOrders = async () => {
    try {
      const [sRes, oRes] = await Promise.all([
        managerApi.getSales(),
        managerApi.getOrders()
      ]);
      setSalesData(sRes);
      setOrders(oRes.orders || []);
    } catch (err) {
      if (!handleAuthError(err)) {
        console.error(err);
      }
    }
  };

  const loadStaff = async () => {
    try {
      const data = await managerApi.getStaff();
      setStaffList(data.staff || []);
    } catch (err) {
      if (!handleAuthError(err)) {
        console.error(err);
      }
    }
  };

  const loadVoiceStats = async () => {
    try {
      setVoiceError(null);
      setVoiceStats(await ttsApi.stats());
    } catch (err: any) {
      setVoiceError(err?.message || 'Could not load voice statistics.');
    }
  };

  const loadLoyalty = async () => {
    try {
      const [cRes, lRes] = await Promise.all([
        managerApi.getCustomers(),
        managerApi.getLoyaltyLedger()
      ]);
      setCustomers(cRes.customers || []);
      setLoyaltyLedger(lRes.ledger || []);
    } catch (err) {
      if (!handleAuthError(err)) {
        console.error(err);
      }
    }
  };

  useEffect(() => {
    loadMenu();
    loadTables();
    loadSalesAndOrders();
    loadStaff();
    loadLoyalty();
    loadVoiceStats();
  }, []);

  // Handlers
  const openCreateCategoryModal = () => {
    setEditingCategoryId(null);
    setCatForm({
      name: '',
      description: '',
      sort_order: String(categories.length + 1),
      is_active: true
    });
    setIsCatModalOpen(true);
  };

  const openEditCategoryModal = (cat: any) => {
    setEditingCategoryId(cat.id);
    setCatForm({
      name: cat.name || '',
      description: cat.description || '',
      sort_order: String(cat.sort_order ?? 0),
      is_active: cat.is_active !== false
    });
    setIsCatModalOpen(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catForm.name.trim()) return;
    try {
      const sortOrderNum = parseInt(catForm.sort_order, 10);
      if (editingCategoryId) {
        await managerApi.updateCategory(editingCategoryId, {
          name: catForm.name.trim(),
          description: catForm.description.trim() || null,
          sort_order: Number.isNaN(sortOrderNum) ? 0 : sortOrderNum,
          is_active: catForm.is_active
        });
      } else {
        await managerApi.createCategory(
          catForm.name.trim(),
          catForm.description.trim() || undefined,
          Number.isNaN(sortOrderNum) ? 0 : sortOrderNum,
          catForm.is_active
        );
      }
      setIsCatModalOpen(false);
      loadMenu();
    } catch (err: any) {
      if (!handleAuthError(err)) {
        alert(err.message || 'Failed to save category.');
      }
    }
  };

  const handleDeleteCategory = async (cat: any) => {
    const itemCount = cat.items?.length || 0;
    const msg = itemCount > 0
      ? `Delete category "${cat.name}" and its ${itemCount} dishes?`
      : `Delete category "${cat.name}"?`;
    if (!window.confirm(msg)) return;
    try {
      await managerApi.deleteCategory(cat.id);
      loadMenu();
    } catch (err: any) {
      if (!handleAuthError(err)) {
        alert(err.message || 'Failed to delete category.');
      }
    }
  };

  const handleImageFile = async (file: File) => {
    if (!file) return;

    // Validate type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
    if (!validTypes.includes(file.type)) {
      setImageUploadError('Please select a JPG, PNG, WEBP, or GIF image.');
      return;
    }

    // Validate size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      setImageUploadError('Image size exceeds 5MB limit. Please choose a smaller file.');
      return;
    }

    setImageUploadError(null);
    setIsUploadingImage(true);

    try {
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve, reject) => {
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(new Error('Failed to read image file.'));
      });
      reader.readAsDataURL(file);

      const base64Data = await base64Promise;
      const res = await managerApi.uploadItemImage({
        base64Data,
        fileName: file.name,
        contentType: file.type
      });

      if (res.url) {
        setImagePreviewError(false);
        setItemForm((prev) => ({ ...prev, image_url: res.url }));
      }
    } catch (err: any) {
      if (!handleAuthError(err)) {
        setImageUploadError(err.message || 'Failed to upload image.');
      }
    } finally {
      setIsUploadingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const openCreateItemModal = (defaultCategoryId?: string) => {
    setEditingItemId(null);
    setImageUploadError(null);
    setImagePreviewError(false);
    setItemForm({
      name: '',
      category_id: defaultCategoryId || categories[0]?.id || '',
      description: '',
      base_price_rupees: '',
      image_url: '',
      dietary_type: 'veg',
      preparation_time_minutes: '15',
      is_available: true,
      sort_order: '0',
      variants: [],
      modifier_groups: []
    });
    setIsItemModalOpen(true);
  };

  const openEditItemModal = (item: any) => {
    setEditingItemId(item.id);
    setImageUploadError(null);
    setImagePreviewError(false);
    setItemForm({
      name: item.name || '',
      category_id: item.category_id || categories[0]?.id || '',
      description: item.description || '',
      base_price_rupees: String(((item.base_price_paise || 0) / 100)),
      image_url: item.image_url || '',
      dietary_type: item.dietary_type || 'veg',
      preparation_time_minutes: String(item.preparation_time_minutes || 15),
      is_available: item.is_available !== false,
      sort_order: String(item.sort_order ?? 0),
      variants: (item.variants || []).map((v: any) => ({
        name: v.name || '',
        price_rupees: String((v.price_paise || 0) / 100)
      })),
      modifier_groups: (item.modifier_groups || []).map((mg: any) => ({
        name: mg.name || '',
        is_required: Boolean(mg.is_required),
        min_selection: mg.min_selection ?? 0,
        max_selection: mg.max_selection ?? 1,
        modifiers: (mg.modifiers || []).map((m: any) => ({
          name: m.name || '',
          price_rupees: String((m.price_paise || 0) / 100)
        }))
      }))
    });
    setIsItemModalOpen(true);
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingItem(true);
    try {
      const pricePaise = Math.round(parseFloat(itemForm.base_price_rupees || '0') * 100);
      const variants = itemForm.variants
        .filter((v) => v.name.trim() && v.price_rupees !== '')
        .map((v) => ({
          name: v.name.trim(),
          price_paise: Math.max(0, Math.round(parseFloat(v.price_rupees) * 100))
        }));

      const modifier_groups = itemForm.modifier_groups
        .filter((mg) => mg.name.trim())
        .map((mg) => ({
          name: mg.name.trim(),
          is_required: mg.is_required,
          min_selection: mg.is_required ? 1 : 0,
          max_selection: Math.max(1, mg.modifiers.filter((m) => m.name.trim()).length || 1),
          modifiers: mg.modifiers
            .filter((m) => m.name.trim())
            .map((m) => ({
              name: m.name.trim(),
              price_paise: Math.max(0, Math.round(parseFloat(m.price_rupees || '0') * 100))
            }))
        }));

      const payload = {
        name: itemForm.name.trim(),
        category_id: itemForm.category_id,
        description: itemForm.description.trim() || null,
        base_price_paise: Number.isNaN(pricePaise) ? 0 : pricePaise,
        image_url: itemForm.image_url.trim() || null,
        dietary_type: itemForm.dietary_type,
        preparation_time_minutes: Math.max(1, parseInt(itemForm.preparation_time_minutes, 10) || 15),
        is_available: itemForm.is_available,
        sort_order: parseInt(itemForm.sort_order, 10) || 0,
        variants,
        modifier_groups
      };

      if (editingItemId) {
        await managerApi.updateItem(editingItemId, payload);
      } else {
        await managerApi.createItem(payload);
      }

      setIsItemModalOpen(false);
      setEditingItemId(null);
      loadMenu();
    } catch (err: any) {
      if (!handleAuthError(err)) {
        alert(err.message || 'Failed to save menu item.');
      }
    } finally {
      setIsSavingItem(false);
    }
  };

  const handleOpenReceipt = (o: any) => {
    setActiveReceipt({
      orderNumber: o.order_number,
      roundNumber: o.round_number,
      tableNumber: o.table_number,
      orderType: o.order_type,
      createdAt: o.created_at,
      subtotal_paise: o.subtotal_paise || 0,
      tax_paise: Math.round((o.subtotal_paise || 0) * 0.05),
      grand_total_paise: Math.round((o.subtotal_paise || 0) * 1.05),
      paymentMethod: o.bill_status === 'paid' ? 'Paid' : 'Settled',
      items: o.items || []
    });
  };

  const handleToggleAvailability = async (id: string, current: boolean) => {
    try {
      await managerApi.toggleItemAvailability(id, !current);
      loadMenu();
    } catch (err: any) {
      if (!handleAuthError(err)) {
        alert(err.message || 'Failed to toggle item.');
      }
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this menu item?')) return;
    try {
      await managerApi.deleteItem(id);
      loadMenu();
    } catch (err: any) {
      if (!handleAuthError(err)) {
        alert(err.message || 'Failed to delete item.');
      }
    }
  };

  const handleCreateTable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTableNum) return;
    try {
      await managerApi.createTable(newTableNum, parseInt(newTableCap, 10));
      setNewTableNum('');
      loadTables();
    } catch (err: any) {
      if (!handleAuthError(err)) {
        alert(err.message || 'Failed to create table.');
      }
    }
  };

  const handleViewQr = async (tableId: string) => {
    try {
      const data = await managerApi.generateQr(tableId);
      setActiveQrModal(data);
    } catch (err: any) {
      if (!handleAuthError(err)) {
        alert(err.message || 'Failed to generate QR.');
      }
    }
  };

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await managerApi.createStaff(staffForm);
      setIsAddStaffModalOpen(false);
      setStaffForm({ full_name: '', email: '', password: '', role: 'waiter' });
      loadStaff();
    } catch (err: any) {
      if (!handleAuthError(err)) {
        alert(err.message || 'Failed to create staff member.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col md:flex-row font-sans transition-colors">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between shrink-0">
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            {restaurant?.logo_url ? (
              <img src={restaurant.logo_url} alt="" className="w-10 h-10 rounded-xl object-cover border border-slate-200 dark:border-slate-800" />
            ) : (
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white text-base"
                style={{ backgroundColor: restaurant?.primary_color || '#e11d48' }}
              >
                {restaurant?.name?.charAt(0) || 'M'}
              </div>
            )}
            <div>
              <h1 className="font-bold text-sm text-slate-900 dark:text-white">{restaurant?.name}</h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Manager Console</p>
            </div>
          </div>

          <nav className="space-y-1 text-xs font-semibold">
            <button
              onClick={() => setActiveTab('overview')}
              className={`w-full p-3 rounded-xl flex items-center gap-3 transition-colors ${
                activeTab === 'overview' ? 'bg-rose-600 text-white' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Overview &amp; Analytics
            </button>
            <button
              onClick={() => setActiveTab('menu')}
              className={`w-full p-3 rounded-xl flex items-center gap-3 transition-colors ${
                activeTab === 'menu' ? 'bg-rose-600 text-white' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <UtensilsCrossed className="w-4 h-4" />
              Menu &amp; Recipes
            </button>
            <button
              onClick={() => setActiveTab('tables')}
              className={`w-full p-3 rounded-xl flex items-center gap-3 transition-colors ${
                activeTab === 'tables' ? 'bg-rose-600 text-white' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <QrCode className="w-4 h-4" />
              Dining Tables &amp; QR
            </button>
            <button
              onClick={() => setActiveTab('sales')}
              className={`w-full p-3 rounded-xl flex items-center gap-3 transition-colors ${
                activeTab === 'sales' ? 'bg-rose-600 text-white' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <DollarSign className="w-4 h-4" />
              Verified Sales Reports
            </button>
            <button
              onClick={() => setActiveTab('staff')}
              className={`w-full p-3 rounded-xl flex items-center gap-3 transition-colors ${
                activeTab === 'staff' ? 'bg-rose-600 text-white' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <Users className="w-4 h-4" />
              Staff Accounts
            </button>
            <button
              onClick={() => setActiveTab('loyalty')}
              className={`w-full p-3 rounded-xl flex items-center gap-3 transition-colors ${
                activeTab === 'loyalty' ? 'bg-rose-600 text-white' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <Award className="w-4 h-4" />
              Customers &amp; Loyalty
            </button>
            <button
              onClick={() => { setActiveTab('voice'); loadVoiceStats(); }}
              className={`w-full p-3 rounded-xl flex items-center gap-3 transition-colors ${
                activeTab === 'voice' ? 'bg-rose-600 text-white' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <Volume2 className="w-4 h-4" />
              Voice Savings
            </button>
          </nav>
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 dark:text-slate-400">Theme</span>
            <ThemeToggle />
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Manager: <span className="text-slate-900 dark:text-white font-semibold">{user?.fullName}</span>
          </div>
          <button
            onClick={logout}
            className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold flex items-center justify-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-6 md:p-8 overflow-y-auto bg-slate-50 dark:bg-slate-950">
        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Operations &amp; Sales Overview</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Paid Gross Revenue</div>
                <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-2">
                  ₹{((salesData?.summary?.total_gross_sales_paise || 0) / 100).toFixed(2)}
                </div>
                <div className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">From verified paid bills</div>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">GST Tax Collected</div>
                <div className="text-2xl font-black text-slate-900 dark:text-white mt-2">
                  ₹{((salesData?.summary?.total_tax_collected_paise || 0) / 100).toFixed(2)}
                </div>
                <div className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">Audit ready records</div>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Bills Settled</div>
                <div className="text-2xl font-black text-slate-900 dark:text-white mt-2">
                  {salesData?.summary?.total_bills_paid || 0}
                </div>
                <div className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">Transactions completed</div>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Active Tables</div>
                <div className="text-2xl font-black text-slate-900 dark:text-white mt-2">
                  {tables.filter((t) => t.status === 'occupied').length} / {tables.length}
                </div>
                <div className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">Currently dining guests</div>
              </div>
            </div>

            {/* Recent Orders Table */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6">
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">Recent Restaurant Orders</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-950/80 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="py-3 px-4">Order #</th>
                      <th className="py-3 px-4">Type</th>
                      <th className="py-3 px-4">Customer Phone</th>
                      <th className="py-3 px-4">Subtotal</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {orders.slice(0, 10).map((o) => (
                      <tr key={o.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{o.order_number}</td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{o.order_type === 'dine_in' ? `Table ${o.table_number ? String(o.table_number).replace(/^T-0?/, '') : ''}` : 'Takeaway'}</td>
                        <td className="py-3 px-4 font-mono text-slate-500 dark:text-slate-400">{o.customer_phone_snapshot}</td>
                        <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">₹{(o.subtotal_paise / 100).toFixed(0)}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              o.status === 'cancelled'
                                ? 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/30'
                                : o.status === 'ready'
                                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                                : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                            }`}
                          >
                            {o.status === 'cancelled' ? 'Void / Cancelled' : o.status}
                          </span>
                          {o.notes && o.notes.includes('[VOID]') && (
                            <div className="text-[10px] text-red-500 dark:text-red-400 font-medium mt-0.5 truncate max-w-[140px]" title={o.notes}>
                              {o.notes}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => handleOpenReceipt(o)}
                            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-[11px] inline-flex items-center gap-1 transition-colors"
                            title="Print / View Receipt"
                          >
                            <Printer className="w-3.5 h-3.5 text-rose-500" />
                            Receipt
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: MENU MANAGEMENT */}
        {activeTab === 'menu' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Menu &amp; Recipe Builder</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Edit any category, dish recipe, price, prep time, image URL, variants &amp; modifiers
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={menuSearch}
                    onChange={(e) => setMenuSearch(e.target.value)}
                    placeholder="Search dishes..."
                    className="pl-8 pr-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 w-44 sm:w-52"
                  />
                </div>
                <button
                  onClick={openCreateCategoryModal}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors"
                >
                  + Add Category
                </button>
                <button
                  onClick={() => openCreateItemModal()}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-lg shadow-rose-900/30 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add Menu Item
                </button>
              </div>
            </div>

            {/* Categories & Items List */}
            <div className="space-y-6">
              {categories
                .map((cat) => {
                  const q = menuSearch.trim().toLowerCase();
                  if (!q) return cat;
                  const catMatches = cat.name?.toLowerCase().includes(q);
                  const matchedItems = (cat.items || []).filter(
                    (it: any) =>
                      it.name?.toLowerCase().includes(q) ||
                      it.description?.toLowerCase().includes(q)
                  );
                  if (!catMatches && matchedItems.length === 0) return null;
                  return catMatches ? cat : { ...cat, items: matchedItems };
                })
                .filter(Boolean)
                .map((cat: any) => (
                  <div key={cat.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-4 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-base font-bold text-slate-900 dark:text-white">{cat.name}</h3>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                            {cat.items?.length || 0} dishes
                          </span>
                          {cat.is_active === false && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                              Hidden
                            </span>
                          )}
                        </div>
                        {cat.description && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{cat.description}</p>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openCreateItemModal(cat.id)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-semibold flex items-center gap-1 transition-colors"
                        >
                          <Plus className="w-3 h-3" />
                          Dish
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditCategoryModal(cat)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-semibold flex items-center gap-1 transition-colors"
                          title="Edit Category"
                        >
                          <Pencil className="w-3 h-3" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(cat)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                          title="Delete Category"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {cat.items?.map((item: any) => (
                        <div key={item.id} className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-4 flex flex-col justify-between gap-3">
                          <div className="flex gap-3 justify-between">
                            <div className="space-y-1 flex-1 min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className={`w-2 h-2 rounded-full shrink-0 ${item.dietary_type === 'veg' || item.dietary_type === 'vegan' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                                <span className="font-bold text-xs text-slate-900 dark:text-white truncate">{item.name}</span>
                              </div>
                              {item.description && (
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">{item.description}</p>
                              )}
                              <div className="flex items-center gap-2.5 pt-0.5">
                                <span className="text-xs font-black text-rose-600 dark:text-rose-400">
                                  ₹{(item.base_price_paise / 100).toFixed(0)}
                                </span>
                                <span className="text-[10px] text-slate-400 dark:text-slate-500 flex items-center gap-1">
                                  <Clock className="w-3 h-3" /> {item.preparation_time_minutes} mins
                                </span>
                              </div>
                            </div>

                            {item.image_url ? (
                              <img src={item.image_url} alt={item.name} className="w-16 h-16 rounded-xl object-cover shrink-0 border border-slate-200 dark:border-slate-800" />
                            ) : (
                              <div className="w-16 h-16 rounded-xl bg-slate-200/70 dark:bg-slate-800/70 border border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center shrink-0 text-slate-400">
                                <ImageIcon className="w-4 h-4" />
                                <span className="text-[9px] mt-0.5 font-medium">No Image</span>
                              </div>
                            )}
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-slate-200/70 dark:border-slate-800/70">
                            <button
                              type="button"
                              onClick={() => handleToggleAvailability(item.id, item.is_available)}
                              className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase transition-all ${
                                item.is_available ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                              }`}
                            >
                              {item.is_available ? 'Available' : 'Sold Out'}
                            </button>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditItemModal(item)}
                                className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-rose-400 dark:hover:border-rose-500 text-slate-700 dark:text-slate-200 text-[11px] font-semibold flex items-center gap-1 transition-colors"
                              >
                                <Pencil className="w-3 h-3 text-rose-500" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteItem(item.id)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                                title="Delete Dish"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* TAB 3: TABLES & QR MANAGEMENT */}
        {activeTab === 'tables' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Dining Tables &amp; QR Codes</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">Generate, test, and print high-resolution opaque QR tokens</p>
              </div>

              {/* Add Table Form */}
              <form onSubmit={handleCreateTable} className="flex items-center gap-2">
                <input
                  type="text"
                  required
                  placeholder="Table # (e.g. T-06)"
                  value={newTableNum}
                  onChange={(e) => setNewTableNum(e.target.value)}
                  className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400"
                />
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={newTableCap}
                  onChange={(e) => setNewTableCap(e.target.value)}
                  className="w-16 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl px-2 py-2 text-xs text-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  className="bg-rose-600 hover:bg-rose-500 text-white font-bold px-4 py-2 rounded-xl text-xs transition-colors"
                >
                  Add Table
                </button>
              </form>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {tables.map((t) => (
                <div key={t.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 flex flex-col justify-between space-y-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-black text-slate-900 dark:text-white">Table {t.table_number ? String(t.table_number).replace(/^T-0?/, '') : ''}</span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">{t.capacity} Guests</span>
                  </div>

                  <div className="text-xs text-slate-500">
                    Status: <span className="text-slate-700 dark:text-slate-300 font-semibold">{t.status}</span>
                  </div>

                  <button
                    onClick={() => handleViewQr(t.id)}
                    className="w-full bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 border border-slate-200 dark:border-slate-800 transition-colors"
                  >
                    <QrCode className="w-4 h-4 text-rose-500" />
                    Generate &amp; Print QR
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: VERIFIED SALES */}
        {activeTab === 'sales' && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Verified Accounting &amp; Sales</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Payment Methods Breakdown */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-4 shadow-sm">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Settlement by Payment Method</h3>
                <div className="space-y-3">
                  {salesData?.payment_methods?.map((pm: any) => (
                    <div key={pm.method} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 text-xs">
                      <span className="font-bold text-slate-900 dark:text-white uppercase">{pm.method.replace('_', ' ')}</span>
                      <div className="text-right">
                        <div className="font-black text-emerald-600 dark:text-emerald-400">₹{(pm.total_amount_paise / 100).toFixed(2)}</div>
                        <div className="text-[10px] text-slate-500">{pm.payment_count} transactions</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Top Selling Items */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-4 shadow-sm">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Top 10 Selling Dishes</h3>
                <div className="space-y-3">
                  {salesData?.top_items?.map((item: any, idx: number) => (
                    <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 text-xs">
                      <span className="font-bold text-slate-900 dark:text-white">{item.item_name}</span>
                      <div className="text-right">
                        <div className="font-semibold text-slate-800 dark:text-white">{item.total_quantity_sold} sold</div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">₹{(item.total_revenue_paise / 100).toFixed(0)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: STAFF MANAGEMENT */}
        {activeTab === 'staff' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Staff Account Management</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">Control staff roles, floor captains, and kitchen chefs</p>
              </div>

              <button
                onClick={() => setIsAddStaffModalOpen(true)}
                className="bg-rose-600 hover:bg-rose-500 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add Staff Member
              </button>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-950/80 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-3.5 px-6">Staff Member</th>
                    <th className="py-3.5 px-6">Email</th>
                    <th className="py-3.5 px-6">Role</th>
                    <th className="py-3.5 px-6">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {staffList.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                      <td className="py-4 px-6 font-bold text-slate-900 dark:text-white">{s.full_name}</td>
                      <td className="py-4 px-6 font-mono text-slate-600 dark:text-slate-300">{s.email}</td>
                      <td className="py-4 px-6 font-semibold uppercase text-rose-600 dark:text-rose-400">{s.role}</td>
                      <td className="py-4 px-6">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                          Active
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 6: CUSTOMERS & LOYALTY */}
        {activeTab === 'loyalty' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Customer Loyalty Ledger</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Rule: 1 point earned per ₹1 eligible spend on net item subtotal (Redemption disabled)
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Customers & Balances */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-4 shadow-sm">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Customer Directory</h3>
                <div className="space-y-3">
                  {customers.map((c) => (
                    <div key={c.id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">{c.name || 'Dine-In Guest'}</div>
                        <div className="font-mono text-slate-500 dark:text-slate-400">{c.phone_e164}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-black text-amber-500 dark:text-amber-400">{c.loyalty_balance} Points</div>
                        <div className="text-[10px] text-slate-500">{c.total_orders} orders</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Auditable Ledger Stream */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-4 shadow-sm">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Ledger Accrual Stream</h3>
                <div className="space-y-2 max-h-96 overflow-y-auto pr-1 text-xs">
                  {loyaltyLedger.map((l) => (
                    <div key={l.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800/80 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white">+{l.points_delta} Pts</span>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">{l.customer_name || l.phone_e164}</div>
                      </div>
                      <div className="text-right text-[10px] text-slate-500">
                        Spend: ₹{(l.eligible_spend_paise / 100).toFixed(0)}<br />
                        Balance: {l.balance_after}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: VOICE ANNOUNCEMENT SAVINGS */}
        {activeTab === 'voice' && (
          <div className="space-y-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Voice Announcement Savings</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Each statement is recorded once, then replayed from our database instead of calling the speech API again.
                </p>
              </div>
              <button
                onClick={loadVoiceStats}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Refresh
              </button>
            </div>

            {voiceError && (
              <div className="text-xs text-rose-600 dark:text-rose-400">{voiceError}</div>
            )}

            {voiceStats && (() => {
              const total = voiceStats.api_calls + voiceStats.db_replays;
              const savedPct = total > 0 ? Math.round((voiceStats.db_replays / total) * 100) : 0;
              const mb = (voiceStats.total_bytes / (1024 * 1024)).toFixed(2);
              return (
                <>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
                      <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Saved in DB</div>
                      <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">{voiceStats.statements}</div>
                      <div className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">statements &middot; {mb} MB</div>
                    </div>
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
                      <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">API Calls Made</div>
                      <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">{voiceStats.api_calls}</div>
                      <div className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">new recordings</div>
                    </div>
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
                      <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Served From DB</div>
                      <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">{voiceStats.db_replays}</div>
                      <div className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">API calls avoided</div>
                    </div>
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
                      <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Share Saved</div>
                      <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">{savedPct}%</div>
                      <div className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">of {total} announcements</div>
                    </div>
                  </div>

                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 overflow-x-auto">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">Recorded Statements</h3>
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                          <th className="py-2 px-3 font-semibold">Statement</th>
                          <th className="py-2 px-3 font-semibold text-right">Replayed</th>
                          <th className="py-2 px-3 font-semibold">Recorded</th>
                          <th className="py-2 px-3 font-semibold">Last Used</th>
                        </tr>
                      </thead>
                      <tbody>
                        {voiceStats.items.map((it: any) => (
                          <tr key={it.id} className="border-b border-slate-100 dark:border-slate-800/60">
                            <td className="py-2 px-3 text-slate-800 dark:text-slate-200">{it.statement_text}</td>
                            <td className="py-2 px-3 text-right font-bold text-emerald-600 dark:text-emerald-400">{it.hit_count}</td>
                            <td className="py-2 px-3 text-slate-500 dark:text-slate-400 whitespace-nowrap">{new Date(it.created_at).toLocaleString()}</td>
                            <td className="py-2 px-3 text-slate-500 dark:text-slate-400 whitespace-nowrap">{new Date(it.last_used_at).toLocaleString()}</td>
                          </tr>
                        ))}
                        {voiceStats.items.length === 0 && (
                          <tr>
                            <td colSpan={4} className="py-6 text-center text-slate-400">No announcements recorded yet.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </>
              );
            })()}
          </div>
        )}
      </main>

      {/* MODAL: ADD / EDIT MENU ITEM & RECIPE */}
      {isItemModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {editingItemId ? 'Edit Dish & Recipe' : 'Add New Menu Item'}
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {editingItemId
                    ? 'Modify dish info, recipe description, manual image URL, price, portions & modifiers'
                    : 'Publish a new dish to your restaurant menu'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsItemModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveItem} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1">Dish Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Paneer Tikka"
                  value={itemForm.name}
                  onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-white placeholder:text-slate-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1">Category *</label>
                  <select
                    value={itemForm.category_id}
                    onChange={(e) => setItemForm({ ...itemForm, category_id: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1">Dietary Tag *</label>
                  <select
                    value={itemForm.dietary_type}
                    onChange={(e) => setItemForm({ ...itemForm, dietary_type: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-white"
                  >
                    <option value="veg">Pure Veg</option>
                    <option value="non_veg">Non-Veg</option>
                    <option value="egg">Contains Egg</option>
                    <option value="vegan">Vegan</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1">Base Price (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    placeholder="250"
                    value={itemForm.base_price_rupees}
                    onChange={(e) => setItemForm({ ...itemForm, base_price_rupees: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-white placeholder:text-slate-400"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1">Prep Time (Mins) *</label>
                  <input
                    type="number"
                    min="1"
                    max="180"
                    required
                    value={itemForm.preparation_time_minutes}
                    onChange={(e) => setItemForm({ ...itemForm, preparation_time_minutes: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1">Display Order</label>
                  <input
                    type="number"
                    value={itemForm.sort_order}
                    onChange={(e) => setItemForm({ ...itemForm, sort_order: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1">Recipe &amp; Description</label>
                <textarea
                  rows={3}
                  placeholder="Ingredients, spices, cooking style, allergens..."
                  value={itemForm.description}
                  onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-white placeholder:text-slate-400 resize-y"
                />
              </div>

              {/* Dish Image: Manual Image URL + File Upload */}
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-slate-700 dark:text-slate-300 uppercase">Dish Image URL / Upload</label>
                  {itemForm.image_url && (
                    <button
                      type="button"
                      onClick={() => {
                        setImagePreviewError(false);
                        setItemForm((prev) => ({ ...prev, image_url: '' }));
                      }}
                      className="text-[11px] font-semibold text-rose-600 hover:text-rose-500"
                    >
                      Clear Image
                    </button>
                  )}
                </div>

                {/* Direct Manual Image URL Input */}
                <input
                  type="url"
                  placeholder="Paste image URL manually (https://...)"
                  value={itemForm.image_url}
                  onChange={(e) => {
                    setImagePreviewError(false);
                    setItemForm({ ...itemForm, image_url: e.target.value });
                  }}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400"
                />

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleImageFile(file);
                  }}
                />

                {itemForm.image_url ? (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2 flex items-center gap-3">
                    {!imagePreviewError ? (
                      <img
                        src={itemForm.image_url}
                        alt="Dish Preview"
                        onError={() => setImagePreviewError(true)}
                        className="w-16 h-16 rounded-lg object-cover shrink-0 border border-slate-200 dark:border-slate-800"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-lg bg-rose-50 dark:bg-rose-950/30 text-rose-500 flex items-center justify-center shrink-0 text-[10px] font-semibold text-center px-1">
                        Invalid URL
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] font-semibold text-slate-800 dark:text-slate-200 truncate">
                        {itemForm.image_url}
                      </p>
                      <p className="text-[10px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1 mt-0.5 font-medium">
                        <CheckCircle className="w-3 h-3" /> {imagePreviewError ? 'URL could not be previewed' : 'Image preview ready'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingOver(true);
                    }}
                    onDragLeave={(e) => {
                      e.preventDefault();
                      setIsDraggingOver(false);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDraggingOver(false);
                      const file = e.dataTransfer.files?.[0];
                      if (file) handleImageFile(file);
                    }}
                    onClick={() => {
                      if (!isUploadingImage) fileInputRef.current?.click();
                    }}
                    className={`cursor-pointer rounded-xl border-2 border-dashed p-3 flex items-center justify-center gap-3 text-center transition-all ${
                      isDraggingOver
                        ? 'border-rose-500 bg-rose-500/5'
                        : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/60 hover:border-rose-500/50'
                    }`}
                  >
                    {isUploadingImage ? (
                      <div className="py-1 flex items-center gap-2">
                        <Loader2 className="w-4 h-4 text-rose-500 animate-spin" />
                        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Uploading...</span>
                      </div>
                    ) : (
                      <>
                        <UploadCloud className="w-4 h-4 text-rose-500 shrink-0" />
                        <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                          Or click / drag an image file to upload to Supabase Storage
                        </span>
                      </>
                    )}
                  </div>
                )}

                {imageUploadError && (
                  <p className="text-[11px] text-rose-600 dark:text-rose-400 font-medium">
                    {imageUploadError}
                  </p>
                )}
              </div>

              {/* Portions / Variants Editor */}
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-700 dark:text-slate-300 uppercase">Portions / Variants</span>
                  <button
                    type="button"
                    onClick={() =>
                      setItemForm((prev) => ({
                        ...prev,
                        variants: [...prev.variants, { name: '', price_rupees: prev.base_price_rupees || '' }]
                      }))
                    }
                    className="text-[11px] font-bold text-rose-600 hover:text-rose-500 flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Add Portion
                  </button>
                </div>

                {itemForm.variants.length === 0 ? (
                  <p className="text-[11px] text-slate-400">No portions configured (uses Base Price).</p>
                ) : (
                  <div className="space-y-2">
                    {itemForm.variants.map((v, vIdx) => (
                      <div key={vIdx} className="flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="e.g. Half / Full"
                          value={v.name}
                          onChange={(e) => {
                            const updated = [...itemForm.variants];
                            updated[vIdx] = { ...updated[vIdx], name: e.target.value };
                            setItemForm({ ...itemForm, variants: updated });
                          }}
                          className="flex-1 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-900 dark:text-white"
                        />
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="₹ Price"
                          value={v.price_rupees}
                          onChange={(e) => {
                            const updated = [...itemForm.variants];
                            updated[vIdx] = { ...updated[vIdx], price_rupees: e.target.value };
                            setItemForm({ ...itemForm, variants: updated });
                          }}
                          className="w-24 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-900 dark:text-white"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setItemForm({
                              ...itemForm,
                              variants: itemForm.variants.filter((_, idx) => idx !== vIdx)
                            })
                          }
                          className="p-1.5 text-slate-400 hover:text-rose-500"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Recipe Add-ons / Modifier Groups */}
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-700 dark:text-slate-300 uppercase">Customization &amp; Add-on Groups</span>
                  <button
                    type="button"
                    onClick={() =>
                      setItemForm((prev) => ({
                        ...prev,
                        modifier_groups: [
                          ...prev.modifier_groups,
                          { name: '', is_required: false, min_selection: 0, max_selection: 1, modifiers: [{ name: '', price_rupees: '0' }] }
                        ]
                      }))
                    }
                    className="text-[11px] font-bold text-rose-600 hover:text-rose-500 flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Add Group
                  </button>
                </div>

                {itemForm.modifier_groups.length === 0 ? (
                  <p className="text-[11px] text-slate-400">No spice/topping modifier groups.</p>
                ) : (
                  <div className="space-y-3">
                    {itemForm.modifier_groups.map((mg, gIdx) => (
                      <div key={gIdx} className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            placeholder="Group name (e.g. Spice Level)"
                            value={mg.name}
                            onChange={(e) => {
                              const groups = [...itemForm.modifier_groups];
                              groups[gIdx] = { ...groups[gIdx], name: e.target.value };
                              setItemForm({ ...itemForm, modifier_groups: groups });
                            }}
                            className="flex-1 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-900 dark:text-white"
                          />
                          <label className="flex items-center gap-1 text-[11px] text-slate-600 dark:text-slate-300 shrink-0">
                            <input
                              type="checkbox"
                              checked={mg.is_required}
                              onChange={(e) => {
                                const groups = [...itemForm.modifier_groups];
                                groups[gIdx] = { ...groups[gIdx], is_required: e.target.checked };
                                setItemForm({ ...itemForm, modifier_groups: groups });
                              }}
                            />
                            Required
                          </label>
                          <button
                            type="button"
                            onClick={() =>
                              setItemForm({
                                ...itemForm,
                                modifier_groups: itemForm.modifier_groups.filter((_, idx) => idx !== gIdx)
                              })
                            }
                            className="p-1 text-slate-400 hover:text-rose-500"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="space-y-1.5 pl-2 border-l-2 border-slate-200 dark:border-slate-700">
                          {mg.modifiers.map((m, mIdx) => (
                            <div key={mIdx} className="flex items-center gap-2">
                              <input
                                type="text"
                                placeholder="Option (e.g. Extra Cheese)"
                                value={m.name}
                                onChange={(e) => {
                                  const groups = [...itemForm.modifier_groups];
                                  const mods = [...groups[gIdx].modifiers];
                                  mods[mIdx] = { ...mods[mIdx], name: e.target.value };
                                  groups[gIdx] = { ...groups[gIdx], modifiers: mods };
                                  setItemForm({ ...itemForm, modifier_groups: groups });
                                }}
                                className="flex-1 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-[11px] text-slate-900 dark:text-white"
                              />
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                placeholder="+₹"
                                value={m.price_rupees}
                                onChange={(e) => {
                                  const groups = [...itemForm.modifier_groups];
                                  const mods = [...groups[gIdx].modifiers];
                                  mods[mIdx] = { ...mods[mIdx], price_rupees: e.target.value };
                                  groups[gIdx] = { ...groups[gIdx], modifiers: mods };
                                  setItemForm({ ...itemForm, modifier_groups: groups });
                                }}
                                className="w-20 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-[11px] text-slate-900 dark:text-white"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const groups = [...itemForm.modifier_groups];
                                  groups[gIdx] = {
                                    ...groups[gIdx],
                                    modifiers: groups[gIdx].modifiers.filter((_, idx) => idx !== mIdx)
                                  };
                                  setItemForm({ ...itemForm, modifier_groups: groups });
                                }}
                                className="text-slate-400 hover:text-rose-500 p-1"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                          <button
                            type="button"
                            onClick={() => {
                              const groups = [...itemForm.modifier_groups];
                              groups[gIdx] = {
                                ...groups[gIdx],
                                modifiers: [...groups[gIdx].modifiers, { name: '', price_rupees: '0' }]
                              };
                              setItemForm({ ...itemForm, modifier_groups: groups });
                            }}
                            className="text-[10px] font-bold text-rose-600 hover:text-rose-500"
                          >
                            + Add Option
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={itemForm.is_available}
                  onChange={(e) => setItemForm({ ...itemForm, is_available: e.target.checked })}
                />
                Available for ordering
              </label>

              <div className="pt-3 flex justify-end gap-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsItemModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUploadingImage || isSavingItem}
                  className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white font-bold transition-colors flex items-center gap-1.5"
                >
                  {(isUploadingImage || isSavingItem) && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {editingItemId ? 'Save Changes' : 'Save & Publish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD / EDIT CATEGORY */}
      {isCatModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-sm w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {editingCategoryId ? 'Edit Category' : 'Add Menu Category'}
              </h3>
              <button
                type="button"
                onClick={() => setIsCatModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveCategory} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Category Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Starters"
                  value={catForm.name}
                  onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-white placeholder:text-slate-400"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Short description shown under category heading..."
                  value={catForm.description}
                  onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-white placeholder:text-slate-400 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 items-center">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Display Order</label>
                  <input
                    type="number"
                    value={catForm.sort_order}
                    onChange={(e) => setCatForm({ ...catForm, sort_order: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-white"
                  />
                </div>
                <label className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-300 pt-4">
                  <input
                    type="checkbox"
                    checked={catForm.is_active}
                    onChange={(e) => setCatForm({ ...catForm, is_active: e.target.checked })}
                  />
                  Visible on Menu
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCatModalOpen(false)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button type="submit" className="px-4 py-1.5 rounded-xl bg-rose-600 text-white font-bold hover:bg-rose-500 transition-colors">
                  {editingCategoryId ? 'Save Changes' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: VIEW & PRINT QR CODE */}
      {activeQrModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 rounded-3xl max-w-xs w-full p-6 text-center shadow-2xl">
            <h3 className="text-lg font-black">{restaurant?.name}</h3>
            <p className="text-xs text-slate-500 mb-4">Official Dining Table QR</p>

            <img src={activeQrModal.qr_image} alt="QR Code" className="w-56 h-56 mx-auto mb-4 border border-slate-200 rounded-2xl" />

            <div className="text-[11px] text-slate-500 mb-4 break-all font-mono">
              {activeQrModal.qr_url}
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => window.print()}
                className="flex-1 bg-slate-900 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 hover:bg-slate-800 transition-colors"
              >
                <Printer className="w-4 h-4" /> Print QR
              </button>
              <button
                onClick={() => setActiveQrModal(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-100 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ADD STAFF */}
      {isAddStaffModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-sm w-full p-6 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">Add Staff Account</h3>
            <form onSubmit={handleCreateStaff} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Kumar"
                  value={staffForm.full_name}
                  onChange={(e) => setStaffForm({ ...staffForm, full_name: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-white placeholder:text-slate-400"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Email *</label>
                <input
                  type="email"
                  required
                  placeholder="staff@royalspice.com"
                  value={staffForm.email}
                  onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-white placeholder:text-slate-400"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Password *</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={staffForm.password}
                  onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-white placeholder:text-slate-400"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Role *</label>
                <select
                  value={staffForm.role}
                  onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-white"
                >
                  <option value="waiter">Floor Waiter / Captain</option>
                  <option value="kitchen">Kitchen Chef (KDS)</option>
                  <option value="manager">Restaurant Manager</option>
                </select>
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddStaffModalOpen(false)}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-rose-600 text-white font-bold hover:bg-rose-500 transition-colors">
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: BROWSER RECEIPT MAKER / PRINT */}
      <ReceiptModal
        isOpen={!!activeReceipt}
        onClose={() => setActiveReceipt(null)}
        receipt={activeReceipt}
      />
    </div>
  );
};
