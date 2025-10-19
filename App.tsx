







import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { Inventory } from './components/Inventory';
import { Sales } from './components/Sales';
import { Customers } from './components/Customers';
import { Reports } from './components/Reports';
import { Users } from './components/Users';
import { Login } from './components/Login';
import { Transactions } from './components/Transactions';
import { Procurement } from './components/Procurement';
import { SettingsView } from './components/Settings';
import { CustomerDetail } from './components/CustomerDetail';
import { SupplierDetail } from './components/SupplierDetail';
import { ProductDetail } from './components/ProductDetail';
import { StockHistory } from './components/StockHistory';
import { Expenses } from './components/Expenses';
import { Accounts } from './components/Accounts';
import { Billing } from './components/Billing';
import { Modal } from './components/common/Modal';
import { Icon } from './components/common/Icon';
import { ProductForm } from './components/ProductForm';
import { PaymentForm } from './components/PaymentForm';
import { Receipt } from './components/Receipt';
import { ConfirmationModal } from './components/common/ConfirmationModal';
import { ReturnSaleModal } from './components/ReturnSaleModal';
import { StockAdjustmentModal } from './components/StockAdjustmentModal';
import { PrintLabelModal } from './components/PrintLabelModal';
import { ImportProductsModal } from './components/ImportProductsModal';
import { ImportCustomersModal } from './components/ImportCustomersModal';
import { ChangePasswordForm } from './components/ChangePasswordForm';
import { BarcodeScannerModal } from './components/BarcodeScannerModal';
import { MOCK_PRODUCTS, MOCK_CUSTOMERS, MOCK_SALES, MOCK_USERS, MOCK_PURCHASE_ORDERS, MOCK_SUPPLIERS, GUEST_USER, MOCK_CURRENCIES } from './constants';
import type { ViewType, Product, Customer, Sale, User, Payment, PurchaseOrder, Supplier, ToastMessage, Settings, StockAdjustment, Expense, Notification, ProductToAdd, CustomerToAdd, ProductToUpsert, CustomerToUpsert, CapitalAdjustment, UserToAdd, SupplierToAdd, PurchaseOrderToAdd, ExpenseToAdd, CapitalAdjustmentToAdd, LoyaltyAdjustment } from './types';
import { UserRole } from './types';
import { ToastContainer } from './components/Toast';
import { initGoogleDrive, handleAuthClick, handleSignoutClick, loadDataFromDrive, saveDataToDrive, getUserProfile, getFileMetadata } from './services/googleDriveService';
import { validateLicenseKey } from './utils/license';
import { formatCurrency } from './utils/formatting';
import { LicenseModal } from './components/LicenseModal';

const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY;
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const DEMO_LICENSE_KEY = "HIER-ERP-DEMO-LICENSE";

type SyncStatus = 'offline' | 'syncing' | 'synced' | 'error' | 'conflict';

export const App: React.FC = () => {
    // Authentication State
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [authMode, setAuthMode] = useState<'local' | 'google' | 'guest' | null>(null);
    const [isInitializing, setIsInitializing] = useState(true);
    const [isGoogleReady, setIsGoogleReady] = useState(false);

    // Data State
    const [products, setProducts] = useState<Product[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [sales, setSales] = useState<Sale[]>([]);
    const [users, setUsers] = useState<(User & { password?: string })[]>([]);
    const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
    const [suppliers, setSuppliers] = useState<Supplier[]>([]);
    const [payments, setPayments] = useState<Payment[]>([]);
    const [stockAdjustments, setStockAdjustments] = useState<StockAdjustment[]>([]);
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [capitalAdjustments, setCapitalAdjustments] = useState<CapitalAdjustment[]>([]);
    const [loyaltyAdjustments, setLoyaltyAdjustments] = useState<LoyaltyAdjustment[]>([]);
    const [settings, setSettings] = useState<Settings>({ 
        shopName: 'Shan Electronics', 
        shopAddress: 'Shaheed Chowk Kotli AJK', 
        bankBalance: 500000, 
        taxRate: 0,
        loyaltyEnabled: true,
        rupeesPerPoint: 100,
        pointValue: 1,
        plan: 'trial',
        baseCurrencyCode: 'PKR',
        currencies: MOCK_CURRENCIES,
        exchangeRates: { PKR: 1, USD: 278, EUR: 300, AED: 75, GBP: 355, CAD: 203, JPY: 1.77, SAR: 74, INR: 3.33 },
    });
    
    // UI State
    const [currentView, setCurrentView] = useState<ViewType>('dashboard');
    const [viewPayload, setViewPayload] = useState<any>(null); // For passing data to detailed views
    const [isSidebarOpen, setSidebarOpen] = useState(false);
    
    // Modal State
    const [isProductModalOpen, setIsProductModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | undefined>();
    const [saleForReceipt, setSaleForReceipt] = useState<Sale | null>(null);
    const [saleForPayment, setSaleForPayment] = useState<Sale | null>(null);
    const [saleToReturn, setSaleToReturn] = useState<Sale | null>(null);
    const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
    const [productToAdjust, setProductToAdjust] = useState<Product | undefined>();
    const [productToPrint, setProductToPrint] = useState<Product | null>(null);
    const [isImportProductsModalOpen, setIsImportProductsModalOpen] = useState(false);
    const [isImportCustomersModalOpen, setIsImportCustomersModalOpen] = useState(false);
    const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] = useState(false);
    const [isLicenseModalOpen, setIsLicenseModalOpen] = useState(false);
    const [isConflictModalOpen, setIsConflictModalOpen] = useState(false);
    const [dataToImport, setDataToImport] = useState<any | null>(null);
    const [isImportConfirmModalOpen, setIsImportConfirmModalOpen] = useState(false);
    const [isBarcodeScannerOpen, setIsBarcodeScannerOpen] = useState(false);
    const [onBarcodeScanned, setOnBarcodeScanned] = useState<((barcode: string) => void) | null>(null);

    // Deletion Confirmation State
    const [productToDelete, setProductToDelete] = useState<Product | null>(null);
    const [customerToDelete, setCustomerToDelete] = useState<Customer | null>(null);
    const [saleToDelete, setSaleToDelete] = useState<Sale | null>(null);
    const [poToDelete, setPoToDelete] = useState<PurchaseOrder | null>(null);
    const [supplierToDelete, setSupplierToDelete] = useState<Supplier | null>(null);

    // Toast State
    const [toasts, setToasts] = useState<ToastMessage[]>([]);

    // Global AI loading state
    const [isAiLoading, setIsAiLoading] = useState(false);
    
    // License State
    const [isLicensed, setIsLicensed] = useState(false);
    const [trialStartDate, setTrialStartDate] = useState<number | null>(null);
    const isTrialExpired = trialStartDate && (Date.now() - trialStartDate > 14 * 24 * 60 * 60 * 1000);
    const showLicenseModal = !isLicensed && isTrialExpired;

    // Google Drive Sync State
    const [syncStatus, setSyncStatus] = useState<SyncStatus>('offline');
    const [lastSyncTime, setLastSyncTime] = useState<string | null>(null);
    const [cloudData, setCloudData] = useState<{ data: any; modifiedTime: string } | null>(null);
    const hasUnsyncedChanges = useRef(false);

    useEffect(() => {
        setSettings(prev => ({ ...prev, plan: isLicensed ? 'pro' : 'trial' }));
    }, [isLicensed]);

    const addToast = useCallback((message: string, type: ToastMessage['type']) => {
        const id = Date.now();
        setToasts(prevToasts => [...prevToasts, { id, message, type }]);
        setTimeout(() => {
            setToasts(prevToasts => prevToasts.filter(toast => toast.id !== id));
        }, 5000);
    }, []);

    const setView = (view: ViewType, payload?: any) => {
        setCurrentView(view);
        setViewPayload(payload);
    };

    // Data persistence logic
    const saveDataToLocalStorage = useCallback(() => {
        try {
            const appData = {
                products, customers, sales, users, purchaseOrders, suppliers, payments, stockAdjustments, expenses, notifications, capitalAdjustments, loyaltyAdjustments, settings, trialStartDate, isLicensed
            };
            // Avoid saving initial empty state
            if (products.length > 0 || customers.length > 0 || sales.length > 0) {
                 localStorage.setItem('hier-erp-data', JSON.stringify(appData));
                 if (authMode === 'google') {
                     hasUnsyncedChanges.current = true;
                     setSyncStatus('offline');
                 }
            }
        } catch (error) {
            console.error("Error saving data to local storage:", error);
            addToast("Could not save data. Your browser may be in private mode or storage is full.", 'error');
        }
    }, [products, customers, sales, users, purchaseOrders, suppliers, payments, stockAdjustments, expenses, notifications, capitalAdjustments, loyaltyAdjustments, settings, authMode, trialStartDate, isLicensed, addToast]);
    
    // Generate notifications for low stock
    useEffect(() => {
        const lowStockProducts = products.filter(p => p.stock > 0 && p.stock <= p.reorderPoint);
        const newNotifications = lowStockProducts.map(p => {
            const existingNotification = notifications.find(n => n.type === 'low_stock' && n.referenceId === p.id);
            if (existingNotification) return null; // Don't create a new one if it exists
            return {
                id: `notif-${Date.now()}-${p.id}`,
                type: 'low_stock' as const,
                message: `Low stock alert: "${p.name}" has only ${p.stock} units left.`,
                date: new Date(),
                referenceId: p.id,
                read: false,
            };
        }).filter(Boolean) as Notification[];

        if (newNotifications.length > 0) {
            setNotifications(prev => [...prev, ...newNotifications]);
        }
    }, [products, notifications]);
    
    // Generate notifications for overdue invoices
    useEffect(() => {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        
        const overdueSales = sales.filter(s => s.balanceDue > 0 && new Date(s.date) < thirtyDaysAgo);
        const newNotifications = overdueSales.map(s => {
             const existingNotification = notifications.find(n => n.type === 'overdue_invoice' && n.referenceId === s.id);
            if (existingNotification) return null;
            return {
                id: `notif-${Date.now()}-${s.id}`,
                type: 'overdue_invoice' as const,
                message: `Invoice #${s.id.slice(-6)} is more than 30 days overdue.`,
                date: new Date(),
                referenceId: s.id,
                read: false,
            };
        }).filter(Boolean) as Notification[];
        
         if (newNotifications.length > 0) {
            setNotifications(prev => [...prev, ...newNotifications]);
        }

    }, [sales, notifications]);


    // Debounced save to local storage
    useEffect(() => {
        if (isInitializing) return; // Don't save initial empty state
        const handler = setTimeout(() => {
            saveDataToLocalStorage();
        }, 1000);
        return () => clearTimeout(handler);
    }, [saveDataToLocalStorage, isInitializing]);


    const loadDataFromLocalStorage = useCallback(() => {
        try {
            const data = localStorage.getItem('hier-erp-data');
            if (data) {
                const parsedData = JSON.parse(data);
                if (parsedData.products) setProducts(parsedData.products.map((p:Product) => ({...p, price: Number(p.price), cost: Number(p.cost)})));
                if (parsedData.customers) setCustomers(parsedData.customers.map((c:Customer) => ({...c, purchaseHistory: c.purchaseHistory.map((s:Sale) => ({...s, date: new Date(s.date)}))})));
                if (parsedData.sales) setSales(parsedData.sales.map((s:Sale) => ({...s, date: new Date(s.date)})));
                if (parsedData.users) setUsers(parsedData.users);
                if (parsedData.purchaseOrders) setPurchaseOrders(parsedData.purchaseOrders.map((p:PurchaseOrder) => ({...p, orderDate: new Date(p.orderDate), receivedDate: p.receivedDate ? new Date(p.receivedDate) : undefined })));
                if (parsedData.suppliers) setSuppliers(parsedData.suppliers);
                if (parsedData.payments) setPayments(parsedData.payments.map((p:Payment) => ({...p, date: new Date(p.date)})));
                if (parsedData.stockAdjustments) setStockAdjustments(parsedData.stockAdjustments.map((s:StockAdjustment) => ({...s, date: new Date(s.date)})));
                if (parsedData.expenses) setExpenses(parsedData.expenses.map((e:Expense) => ({...e, date: new Date(e.date)})));
                if (parsedData.notifications) setNotifications(parsedData.notifications.map((n:Notification) => ({...n, date: new Date(n.date)})));
                if (parsedData.capitalAdjustments) setCapitalAdjustments(parsedData.capitalAdjustments.map((c:CapitalAdjustment) => ({...c, date: new Date(c.date)})));
                if (parsedData.loyaltyAdjustments) setLoyaltyAdjustments(parsedData.loyaltyAdjustments.map((l:LoyaltyAdjustment) => ({...l, date: new Date(l.date)})));
                if (parsedData.settings) setSettings(parsedData.settings);
                if (parsedData.isLicensed) setIsLicensed(parsedData.isLicensed);
                if (parsedData.trialStartDate) setTrialStartDate(parsedData.trialStartDate);
                return true;
            }
        } catch (error) {
            console.error("Error loading data from local storage:", error);
            addToast("Could not load local data. It may be corrupted.", 'error');
        }
        return false;
    }, [addToast]);
    
     const loadMockData = () => {
        setProducts(MOCK_PRODUCTS);
        setCustomers(MOCK_CUSTOMERS);
        setSales(MOCK_SALES.map(s => ({...s, date: new Date(s.date)})));
        setUsers(MOCK_USERS);
        setPurchaseOrders(MOCK_PURCHASE_ORDERS.map(p => ({...p, orderDate: new Date(p.orderDate), receivedDate: p.receivedDate ? new Date(p.receivedDate) : undefined })));
        setSuppliers(MOCK_SUPPLIERS);
        addToast("Demo data loaded. Changes will not be saved.", 'info');
    };

    const applyImportedData = useCallback((data: any) => {
        if (!data || typeof data !== 'object') {
            addToast("Invalid data file format.", 'error');
            return;
        }
        
        // Cautiously apply data
        if (data.products) setProducts(data.products.map((p:Product) => ({...p, price: Number(p.price), cost: Number(p.cost)})));
        if (data.customers) setCustomers(data.customers.map((c:Customer) => ({...c, purchaseHistory: c.purchaseHistory.map((s:Sale) => ({...s, date: new Date(s.date)}))})));
        if (data.sales) setSales(data.sales.map((s:Sale) => ({...s, date: new Date(s.date)})));
        if (data.users) setUsers(data.users);
        if (data.purchaseOrders) setPurchaseOrders(data.purchaseOrders.map((p:PurchaseOrder) => ({...p, orderDate: new Date(p.orderDate), receivedDate: p.receivedDate ? new Date(p.receivedDate) : undefined })));
        if (data.suppliers) setSuppliers(data.suppliers);
        if (data.payments) setPayments(data.payments.map((p:Payment) => ({...p, date: new Date(p.date)})));
        if (data.stockAdjustments) setStockAdjustments(data.stockAdjustments.map((s:StockAdjustment) => ({...s, date: new Date(s.date)})));
        if (data.expenses) setExpenses(data.expenses.map((e:Expense) => ({...e, date: new Date(e.date)})));
        if (data.notifications) setNotifications(data.notifications.map((n:Notification) => ({...n, date: new Date(n.date)})));
        if (data.capitalAdjustments) setCapitalAdjustments(data.capitalAdjustments.map((c:CapitalAdjustment) => ({...c, date: new Date(c.date)})));
        if (data.loyaltyAdjustments) setLoyaltyAdjustments(data.loyaltyAdjustments.map((l:LoyaltyAdjustment) => ({...l, date: new Date(l.date)})));
        if (data.settings) setSettings(data.settings);
        if (data.isLicensed) setIsLicensed(data.isLicensed);
        if (data.trialStartDate) setTrialStartDate(data.trialStartDate);
        
        addToast("Data imported successfully!", 'success');
        hasUnsyncedChanges.current = true;
    }, [addToast]);
    
    // --- AUTHENTICATION ---
    const handlePasswordLogin = async (email: string, password: string): Promise<boolean> => {
        const user = users.find(u => u.email === email && u.password === password);
        if (user) {
            setCurrentUser(user);
            setAuthMode('local');
            return true;
        }
        return false;
    };
    
    const handleGoogleLogin = async () => {
        try {
            await handleAuthClick();
            const profile = await getUserProfile();
            if (profile) {
                const user = { id: profile.email, name: profile.name, email: profile.email, role: UserRole.Admin, avatarUrl: profile.avatarUrl };
                setCurrentUser(user);
                setUsers(prev => prev.some(u => u.id === user.id) ? prev.map(u => u.id === user.id ? {...u, ...user} : u) : [...prev, user]);
                setAuthMode('google');
                
                // After successful login, check for cloud data
                setSyncStatus('syncing');
                const cloudFile = await loadDataFromDrive();
                if (cloudFile) {
                    setLastSyncTime(cloudFile.modifiedTime);
                    const localDataTimestamp = localStorage.getItem('hier-erp-timestamp');
                    
                    if (localDataTimestamp && new Date(localDataTimestamp) > new Date(cloudFile.modifiedTime)) {
                        setSyncStatus('conflict');
                        setCloudData({ data: cloudFile.data, modifiedTime: cloudFile.modifiedTime });
                        setIsConflictModalOpen(true);
                    } else {
                        applyImportedData(cloudFile.data);
                        setSyncStatus('synced');
                    }
                } else {
                    addToast('No cloud data found. Saving current state to Google Drive.', 'info');
                    await syncNow();
                }

            } else {
                addToast("Could not retrieve Google profile.", 'error');
            }
        } catch (error: any) {
            console.error("Google login error:", error);
            if(error?.result?.error?.message) {
                 addToast(`Google login failed: ${error.result.error.message}`, 'error');
            } else {
                 addToast("Google login failed. Please try again.", 'error');
            }
        }
    };
    
    const handleDataConflict = (choice: 'local' | 'cloud') => {
        if (choice === 'cloud' && cloudData) {
            applyImportedData(cloudData.data);
            localStorage.setItem('hier-erp-timestamp', cloudData.modifiedTime);
        }
        // If 'local', we do nothing to the data, just prepare to overwrite cloud
        hasUnsyncedChanges.current = true;
        setIsConflictModalOpen(false);
        setCloudData(null);
        syncNow(); // Immediately sync the chosen version
    }

    const handleGuestLogin = () => {
        setCurrentUser(GUEST_USER);
        setAuthMode('guest');
        loadMockData();
    };

    const handleLogout = () => {
        if (authMode === 'google') {
            handleSignoutClick();
        }
        setCurrentUser(null);
        setAuthMode(null);
        // Reset state to avoid data leakage between sessions
        setProducts([]);
        setCustomers([]);
        setSales([]);
        setUsers(MOCK_USERS);
        // ... reset all other data states
    };
    
    const handleActivateLicense = (key: string) => {
        if (key.trim() === DEMO_LICENSE_KEY || validateLicenseKey(key.trim())) {
            setIsLicensed(true);
            addToast('Software activated successfully!', 'success');
            setIsLicenseModalOpen(false);
        } else {
            addToast('Invalid license key.', 'error');
        }
    };
    
    const changePassword = (currentPassword: string, newPassword: string): boolean => {
        const user = users.find(u => u.id === currentUser!.id);
        if (user && user.password === currentPassword) {
            const updatedUsers = users.map(u => u.id === currentUser!.id ? { ...u, password: newPassword } : u);
            setUsers(updatedUsers);
            return true;
        }
        addToast('Incorrect current password.', 'error');
        return false;
    }
    
    const adminChangePassword = (userId: string, newPassword: string) => {
        setUsers(users.map(u => u.id === userId ? { ...u, password: newPassword } : u));
        addToast("Password changed successfully.", 'success');
    }

    // --- GOOGLE DRIVE SYNC ---
    const syncNow = async () => {
        if (authMode !== 'google') return;
        setSyncStatus('syncing');
        try {
            const appData = { products, customers, sales, users, purchaseOrders, suppliers, payments, stockAdjustments, expenses, notifications, capitalAdjustments, loyaltyAdjustments, settings, trialStartDate, isLicensed };
            const result = await saveDataToDrive(appData);
            if (result) {
                setLastSyncTime(result.modifiedTime);
                localStorage.setItem('hier-erp-timestamp', result.modifiedTime);
                hasUnsyncedChanges.current = false;
                setSyncStatus('synced');
                addToast('Data synced with Google Drive.', 'success');
            } else {
                throw new Error("Save operation failed.");
            }
        } catch (error) {
            console.error("Sync error:", error);
            setSyncStatus('error');
            addToast("Failed to sync data with Google Drive.", 'error');
        }
    };

    // Auto-sync every 5 minutes if there are changes
    useEffect(() => {
        const interval = setInterval(() => {
            if (authMode === 'google' && hasUnsyncedChanges.current) {
                syncNow();
            }
        }, 5 * 60 * 1000); // 5 minutes
        return () => clearInterval(interval);
    }, [authMode, syncNow]);


    // Initialization Effect
    useEffect(() => {
        const loaded = loadDataFromLocalStorage();
        if (!loaded) {
            setUsers(MOCK_USERS);
        }
        if (!trialStartDate) {
            setTrialStartDate(Date.now());
        }

        if (GOOGLE_API_KEY && GOOGLE_CLIENT_ID) {
            initGoogleDrive(GOOGLE_API_KEY, GOOGLE_CLIENT_ID, (success) => {
                setIsGoogleReady(success);
                if (!success) {
                    addToast("Could not initialize Google Drive Sync.", 'warning');
                }
                 setIsInitializing(false);
            });
        } else {
            addToast("Google Drive credentials not configured.", 'warning');
            setIsInitializing(false);
        }

    }, [loadDataFromLocalStorage, addToast, trialStartDate]);

    // --- CRUD OPERATIONS ---

    // Products
    const addProduct = (productData: ProductToAdd) => {
        const newProduct: Product = {
            id: `prod-${Date.now()}`,
            name: productData.name,
            category: productData.category,
            description: productData.description,
            stock: productData.stock,
            reorderPoint: productData.reorderPoint,
            price: productData.price,
            cost: productData.cost,
            supplierId: productData.supplierId,
            imageUrl: productData.imageUrl,
            discount: productData.discount,
            barcode: productData.barcode,
            taxable: productData.taxable ?? true,
        };
        setProducts(prev => [...prev, newProduct]);
        addToast(`Product "${newProduct.name}" added successfully.`, 'success');
    };

    const updateProduct = (productToUpdate: Product) => {
        setProducts(prev => prev.map(p => p.id === productToUpdate.id ? productToUpdate : p));
        addToast(`Product "${productToUpdate.name}" updated successfully.`, 'success');
    };
    
    const bulkAddProducts = (productsToUpsert: ProductToUpsert[]) => {
        let addedCount = 0;
        let updatedCount = 0;
        
        setProducts(prevProducts => {
            const productsMap = new Map(prevProducts.map(p => [p.id, p]));
            
            productsToUpsert.forEach((p: ProductToUpsert) => {
                if (p.id && productsMap.has(p.id)) {
                    // Update
                    const existingProduct = productsMap.get(p.id);
                    if (existingProduct) {
                        productsMap.set(p.id, { ...existingProduct, ...p });
                        updatedCount++;
                    }
                } else {
                    // Add
                    const newId = `prod-${Date.now()}-${addedCount}`;
                    const newProduct: Product = {
                        id: newId,
                        name: p.name,
                        category: p.category,
                        description: p.description,
                        stock: p.stock,
                        reorderPoint: p.reorderPoint,
                        price: p.price,
                        cost: p.cost,
                        supplierId: p.supplierId,
                        imageUrl: p.imageUrl || `https://picsum.photos/seed/${p.name}/400/300`,
                        discount: p.discount,
                        barcode: p.barcode,
                        taxable: p.taxable ?? true,
                    };
                    productsMap.set(newId, newProduct);
                    addedCount++;
                }
            });
            return Array.from(productsMap.values());
        });
        
        addToast(`Successfully added ${addedCount} and updated ${updatedCount} products.`, 'success');
    };

    const confirmDeleteProduct = () => {
        if (!productToDelete) return;
        setProducts(prev => prev.filter(p => p.id !== productToDelete.id));
        addToast(`Product "${productToDelete.name}" has been deleted.`, 'success');
        setProductToDelete(null);
    };

    // Customers
    const addCustomer = (customerData: CustomerToAdd): Customer => {
        const newCustomer: Customer = {
            id: `cust-${Date.now()}`,
            name: customerData.name,
            email: customerData.email,
            phone: customerData.phone,
            purchaseHistory: [],
            loyaltyPoints: 0,
        };
        setCustomers(prev => [...prev, newCustomer]);
        addToast(`Customer "${newCustomer.name}" added successfully.`, 'success');
        return newCustomer;
    };
    
    const addUser = (userData: UserToAdd) => {
        const newUser: User & { password?: string } = {
            id: userData.email, // Use email as ID for simplicity
            name: userData.name,
            email: userData.email,
            role: userData.role,
            avatarUrl: userData.avatarUrl || `https://i.pravatar.cc/150?u=${userData.email}`,
            password: userData.password,
        };
        setUsers(prev => [...prev, newUser]);
        addToast(`User "${newUser.name}" created successfully.`, 'success');
    };
    
    const bulkUpsertCustomers = (customersToUpsert: CustomerToUpsert[]) => {
        let addedCount = 0;
        let updatedCount = 0;
        setCustomers(prev => {
            const customerMap = new Map(prev.map(c => [c.id, c]));
            customersToUpsert.forEach((c: CustomerToUpsert) => {
                if(c.id && customerMap.has(c.id)) {
                    // Update
                    const existing = customerMap.get(c.id);
                    if (existing) {
                        customerMap.set(c.id, { ...existing, ...c });
                        updatedCount++;
                    }
                } else {
                    // Add
                    const newId = `cust-${Date.now()}-${addedCount}`;
                    const newCustomer: Customer = {
                        id: newId,
                        name: c.name,
                        email: c.email,
                        phone: c.phone,
                        purchaseHistory: [],
                        loyaltyPoints: 0,
                    };
                    customerMap.set(newId, newCustomer);
                    addedCount++;
                }
            });
            return Array.from(customerMap.values());
        });
        addToast(`Successfully added ${addedCount} and updated ${updatedCount} customers.`, 'success');
    }

    const updateCustomer = (customerToUpdate: Customer) => {
        setCustomers(prev => prev.map(c => c.id === customerToUpdate.id ? customerToUpdate : c));
        addToast(`Customer "${customerToUpdate.name}" updated successfully.`, 'success');
    };

    const confirmDeleteCustomer = () => {
        if (!customerToDelete) return;
        setCustomers(prev => prev.filter(c => c.id !== customerToDelete.id));
        addToast(`Customer "${customerToDelete.name}" has been deleted.`, 'success');
        setCustomerToDelete(null);
    };
    
    // Sales
    const processSale = (
        cart: (Product & { quantity: number; appliedDiscount: number, unitPriceOverride?: number })[], 
        customerId: string | undefined, 
        payment: { amount: number; method: Payment['method'] },
        loyaltyRedemption: { points: number, value: number } | undefined,
        currencyInfo: { code: string, rate: number }
    ) => {
        const { code: currencyCode, rate: exchangeRate } = currencyInfo;

        const subtotalInBase = cart.reduce((total, item) => {
            const basePrice = item.unitPriceOverride !== undefined ? item.unitPriceOverride : item.price;
            const finalPriceInBase = basePrice * (1 - (item.appliedDiscount || 0) / 100);
            return total + finalPriceInBase * item.quantity;
        }, 0);

        const taxableAmountInBase = cart.reduce((total, item) => {
            if(item.taxable) {
                const basePrice = item.unitPriceOverride !== undefined ? item.unitPriceOverride : item.price;
                const finalPriceInBase = basePrice * (1 - (item.appliedDiscount || 0) / 100);
                return total + finalPriceInBase * item.quantity;
            }
            return total;
        }, 0);
        
        const taxAmountInBase = (taxableAmountInBase * settings.taxRate) / 100;
        const loyaltyDiscountInBase = loyaltyRedemption?.value || 0;
        
        const totalCostInBase = cart.reduce((acc, item) => acc + item.cost * item.quantity, 0);
        const profit = subtotalInBase - totalCostInBase;

        const grandTotalInTxn = (subtotalInBase + taxAmountInBase - loyaltyDiscountInBase) * exchangeRate;

        const newSale: Sale = {
            id: `sale-${Date.now()}`,
            customerId,
            items: cart.map(item => {
                const basePrice = item.unitPriceOverride !== undefined ? item.unitPriceOverride : item.price;
                const finalPriceInBase = basePrice * (1 - (item.appliedDiscount || 0) / 100);
                return { 
                    productId: item.id, 
                    quantity: item.quantity, 
                    price: finalPriceInBase * exchangeRate,
                    cost: item.cost,
                    discountApplied: item.appliedDiscount
                }
            }),
            subtotal: subtotalInBase * exchangeRate,
            taxAmount: taxAmountInBase * exchangeRate,
            loyaltyDiscount: loyaltyDiscountInBase * exchangeRate,
            total: grandTotalInTxn,
            profit,
            date: new Date(),
            status: payment.amount >= grandTotalInTxn ? 'Paid' : (payment.amount > 0 ? 'Partially Paid' : 'Unpaid'),
            amountPaid: payment.amount,
            balanceDue: grandTotalInTxn - payment.amount,
            currencyCode,
            exchangeRate,
        };
        
        const stockUpdates: StockAdjustment[] = [];
        const updatedProducts = products.map(p => {
            const itemInCart = cart.find(item => item.id === p.id);
            if (itemInCart) {
                stockUpdates.push({
                    id: `sa-${Date.now()}-${p.id}`,
                    productId: p.id,
                    date: new Date(),
                    quantityChange: -itemInCart.quantity,
                    reason: 'Sale',
                    referenceId: newSale.id
                });
                return { ...p, stock: p.stock - itemInCart.quantity };
            }
            return p;
        });

        if (payment.amount > 0) {
            const newPayment: Payment = {
                id: `pay-${Date.now()}`,
                saleId: newSale.id,
                amount: payment.amount,
                date: new Date(),
                method: payment.method,
            };
            setPayments(prev => [...prev, newPayment]);
            const paymentInBase = payment.amount / exchangeRate;
            setSettings(prev => ({ ...prev, bankBalance: prev.bankBalance + paymentInBase }));
        }
        
        let pointsEarned = 0;
        const loyaltyUpdates: LoyaltyAdjustment[] = [];
        if (settings.loyaltyEnabled && customerId) {
            pointsEarned = Math.floor(subtotalInBase / settings.rupeesPerPoint);
            newSale.pointsEarned = pointsEarned;
            
            if (loyaltyRedemption) {
                 loyaltyUpdates.push({
                    id: `la-${Date.now()}-redeem`,
                    customerId: customerId,
                    date: new Date(),
                    pointsChange: -loyaltyRedemption.points,
                    reason: 'Sale Redeemed',
                    referenceId: newSale.id
                });
            }
            if (pointsEarned > 0) {
                loyaltyUpdates.push({
                    id: `la-${Date.now()}-earn`,
                    customerId: customerId,
                    date: new Date(),
                    pointsChange: pointsEarned,
                    reason: 'Sale Earned',
                    referenceId: newSale.id
                });
            }
            
            setCustomers(prev => prev.map(c => {
                if (c.id === customerId) {
                    const pointsChange = pointsEarned - (loyaltyRedemption?.points || 0);
                    return {
                        ...c,
                        purchaseHistory: [...c.purchaseHistory, newSale],
                        loyaltyPoints: c.loyaltyPoints + pointsChange
                    };
                }
                return c;
            }));

            if(loyaltyUpdates.length > 0) {
                setLoyaltyAdjustments(prev => [...prev, ...loyaltyUpdates]);
            }
        }

        setSales(prev => [...prev, newSale]);
        setProducts(updatedProducts);
        setStockAdjustments(prev => [...prev, ...stockUpdates]);

        addToast(`Sale #${newSale.id.slice(-6)} processed successfully.`, 'success');
        setSaleForReceipt(newSale);
    };
    
    const addPayment = (saleId: string, amount: number, method: Payment['method']) => {
        const sale = sales.find(s => s.id === saleId);
        if (!sale) {
            addToast('Sale not found.', 'error');
            return;
        }

        const newPayment: Payment = { id: `pay-${Date.now()}`, saleId, amount, date: new Date(), method };
        setPayments(prev => [...prev, newPayment]);
        
        setSales(prev => prev.map(s => {
            if (s.id === saleId) {
                const newAmountPaid = s.amountPaid + amount;
                const newBalanceDue = s.balanceDue - amount;
                return {
                    ...s,
                    amountPaid: newAmountPaid,
                    balanceDue: newBalanceDue,
                    status: newBalanceDue <= 0 ? 'Paid' : 'Partially Paid'
                };
            }
            return s;
        }));
        
        const amountInBase = amount / sale.exchangeRate;
        setSettings(prev => ({...prev, bankBalance: prev.bankBalance + amountInBase}));
        addToast(`Payment of ${formatCurrency(amount, sale.currencyCode, settings.currencies)} recorded successfully.`, 'success');
    };
    
    const confirmDeleteSale = () => {
        if (!saleToDelete) return;

        const sale = sales.find(s => s.id === saleToDelete.id);
        if (!sale) return;

        // 1. Revert stock adjustments
        const stockUpdates: StockAdjustment[] = [];
        const updatedProducts = products.map(p => {
            const itemInSale = sale.items.find(i => i.productId === p.id);
            if (itemInSale) {
                stockUpdates.push({
                    id: `sa-del-${Date.now()}-${p.id}`,
                    productId: p.id,
                    date: new Date(),
                    quantityChange: itemInSale.quantity, // Add stock back
                    reason: 'Sale Deletion',
                    referenceId: sale.id
                });
                return { ...p, stock: p.stock + itemInSale.quantity };
            }
            return p;
        });
        setProducts(updatedProducts);
        setStockAdjustments(prev => [...prev, ...stockUpdates]);

        // 2. Revert payments and bank balance
        const salePayments = payments.filter(p => p.saleId === sale.id);
        const totalPaidInTxnCurrency = salePayments.reduce((sum, p) => sum + p.amount, 0);
        const totalPaidInBase = totalPaidInTxnCurrency / sale.exchangeRate;
        setSettings(prev => ({ ...prev, bankBalance: prev.bankBalance - totalPaidInBase }));
        setPayments(prev => prev.filter(p => p.saleId !== sale.id));

        // 3. Revert loyalty points
        if (sale.customerId && (sale.pointsEarned || sale.loyaltyDiscount)) {
            const loyaltyRedemptionInPoints = (sale.loyaltyDiscount ? ((sale.loyaltyDiscount / sale.exchangeRate) / settings.pointValue) : 0)
            const loyaltyReversal = loyaltyRedemptionInPoints - (sale.pointsEarned || 0);
            
            if(loyaltyReversal !== 0) {
                 const newLoyaltyAdjustment: LoyaltyAdjustment = {
                    id: `la-del-${Date.now()}`,
                    customerId: sale.customerId,
                    date: new Date(),
                    pointsChange: loyaltyReversal,
                    reason: 'Manual Adjustment',
                    notes: `Reversal for deleted sale #${sale.id.slice(-6)}`
                };
                setLoyaltyAdjustments(prev => [...prev, newLoyaltyAdjustment]);
                setCustomers(prev => prev.map(c => {
                    if(c.id === sale.customerId) {
                        return {...c, loyaltyPoints: c.loyaltyPoints + loyaltyReversal}
                    }
                    return c;
                }));
            }
        }
        
        // 4. Remove sale from customer history
        if (sale.customerId) {
            setCustomers(prev => prev.map(c => {
                if(c.id === sale.customerId) {
                    return {...c, purchaseHistory: c.purchaseHistory.filter(s => s.id !== sale.id)}
                }
                return c;
            }))
        }

        // 5. Remove the sale itself
        setSales(prev => prev.filter(s => s.id !== sale.id));

        addToast(`Sale #${sale.id.slice(-6)} and all related transactions have been deleted.`, 'success');
        setSaleToDelete(null);
    };

    const handleReturnSale = (originalSale: Sale, returnedItems: { [productId: string]: number }) => {
        const itemsToReturn = Object.entries(returnedItems)
            .filter(([, qty]) => qty > 0)
            .map(([productId, quantity]) => {
                const originalItem = originalSale.items.find(i => i.productId === productId)!;
                return { ...originalItem, quantity };
            });

        if (itemsToReturn.length === 0) return;

        const returnSubtotal = itemsToReturn.reduce((sum, item) => sum + item.price * item.quantity, 0);
        
        const subtotalProportion = returnSubtotal / originalSale.subtotal;
        const taxToReturn = (originalSale.taxAmount || 0) * subtotalProportion;
        
        const returnTotal = returnSubtotal + taxToReturn;
        const returnCostInBase = itemsToReturn.reduce((sum, item) => sum + item.cost * item.quantity, 0);
        const returnSubtotalInBase = returnSubtotal / originalSale.exchangeRate;
        const returnProfitInBase = returnSubtotalInBase - returnCostInBase;
        
        const returnSale: Sale = {
            id: `ret-${Date.now()}`,
            customerId: originalSale.customerId,
            items: itemsToReturn,
            subtotal: -returnSubtotal,
            taxAmount: -taxToReturn,
            total: -returnTotal,
            profit: -returnProfitInBase,
            date: new Date(),
            status: 'Returned',
            amountPaid: -returnTotal,
            balanceDue: 0,
            originalSaleId: originalSale.id,
            currencyCode: originalSale.currencyCode,
            exchangeRate: originalSale.exchangeRate,
        };

        setSales(prev => [...prev, returnSale]);
        
        const refundInBase = returnTotal / returnSale.exchangeRate;
        setSettings(prev => ({...prev, bankBalance: prev.bankBalance - refundInBase}));

        const stockUpdates: StockAdjustment[] = [];
        const updatedProducts = products.map(p => {
            const returnedItem = itemsToReturn.find(item => item.productId === p.id);
            if (returnedItem) {
                 stockUpdates.push({
                    id: `sa-ret-${Date.now()}-${p.id}`,
                    productId: p.id,
                    date: new Date(),
                    quantityChange: returnedItem.quantity,
                    reason: 'Sale Return',
                    referenceId: returnSale.id
                });
                return { ...p, stock: p.stock + returnedItem.quantity };
            }
            return p;
        });
        setProducts(updatedProducts);
        setStockAdjustments(prev => [...prev, ...stockUpdates]);

        addToast(`Return for sale #${originalSale.id.slice(-6)} processed.`, 'success');
    };

    // Users
    const updateUser = (userToUpdate: User) => {
        setUsers(prev => prev.map(u => u.id === userToUpdate.id ? userToUpdate : u));
        addToast(`User "${userToUpdate.name}" updated successfully.`, 'success');
    };

    const deleteUser = (userId: string) => {
        setUsers(prev => prev.filter(u => u.id !== userId));
        addToast(`User has been deleted.`, 'success');
    };
    
    // Suppliers
    const addSupplier = (supplierData: SupplierToAdd): Supplier => {
        const newSupplier: Supplier = {
            id: `supp-${Date.now()}`,
            name: supplierData.name,
            contactPerson: supplierData.contactPerson,
            email: supplierData.email,
            phone: supplierData.phone,
        };
        setSuppliers(prev => [...prev, newSupplier]);
        addToast(`Supplier "${newSupplier.name}" added successfully.`, 'success');
        return newSupplier;
    };
    
    const updateSupplier = (supplierToUpdate: Supplier) => {
        setSuppliers(prev => prev.map(s => s.id === supplierToUpdate.id ? supplierToUpdate : s));
        addToast(`Supplier "${supplierToUpdate.name}" updated successfully.`, 'success');
    };
    
    const confirmDeleteSupplier = () => {
        if (!supplierToDelete) return;
        const isUsed = products.some(p => p.supplierId === supplierToDelete.id);
        if (isUsed) {
            addToast(`Cannot delete "${supplierToDelete.name}" as it's linked to existing products.`, 'error');
            setSupplierToDelete(null);
            return;
        }
        setSuppliers(prev => prev.filter(s => s.id !== supplierToDelete.id));
        addToast(`Supplier "${supplierToDelete.name}" deleted.`, 'success');
        setSupplierToDelete(null);
    };

    // Purchase Orders
    const addPurchaseOrder = (poData: PurchaseOrderToAdd) => {
        // FIX: Replaced spread operator with explicit property assignment to resolve "Spread types may only be created from object types" error.
        const newPO: PurchaseOrder = {
            id: `po-${Date.now()}`,
            orderDate: new Date(),
            status: 'Ordered',
            supplierId: poData.supplierId,
            items: poData.items,
            totalCost: poData.totalCost,
            currencyCode: poData.currencyCode,
            exchangeRate: poData.exchangeRate,
        };
        setPurchaseOrders(prev => [...prev, newPO]);
        addToast(`Purchase Order #${newPO.id.slice(-6)} created.`, 'success');
    };
    
    const updatePurchaseOrderStatus = (poId: string, status: PurchaseOrder['status']) => {
        setPurchaseOrders(prev => prev.map(po => {
            if (po.id === poId) {
                const updatedPO = { ...po, status };
                if (status === 'Received' && po.status !== 'Received') {
                    const stockUpdates: StockAdjustment[] = [];
                    const updatedProducts = products.map(p => {
                        const itemInPO = po.items.find(item => item.productId === p.id);
                        if (itemInPO) {
                            stockUpdates.push({
                                id: `sa-po-${Date.now()}-${p.id}`,
                                productId: p.id,
                                date: new Date(),
                                quantityChange: itemInPO.quantity,
                                reason: 'Purchase Order',
                                referenceId: po.id
                            });
                            return { ...p, stock: p.stock + itemInPO.quantity };
                        }
                        return p;
                    });
                    setProducts(updatedProducts);
                    setStockAdjustments(prev => [...prev, ...stockUpdates]);
                    updatedPO.receivedDate = new Date();
                    
                    const costInBase = po.totalCost / po.exchangeRate;
                    setSettings(prev => ({...prev, bankBalance: prev.bankBalance - costInBase }));
                }
                return updatedPO;
            }
            return po;
        }));
        addToast(`PO status updated to "${status}".`, 'success');
    };
    
    const confirmDeletePurchaseOrder = () => {
        if (!poToDelete) return;
        setPurchaseOrders(prev => prev.filter(po => po.id !== poToDelete.id));
        addToast(`Purchase Order #${poToDelete.id.slice(-6)} deleted.`, 'success');
        setPoToDelete(null);
    };
    
    // Stock Adjustments
    const addStockAdjustment = (productId: string, quantityChange: number, notes: string) => {
        const newAdjustment: StockAdjustment = {
            id: `sa-man-${Date.now()}`,
            productId,
            date: new Date(),
            quantityChange,
            reason: 'Manual Adjustment',
            notes,
        };
        setStockAdjustments(prev => [...prev, newAdjustment]);
        setProducts(prev => prev.map(p => p.id === productId ? { ...p, stock: p.stock + quantityChange } : p));
        addToast('Stock adjusted successfully.', 'success');
    };
    
    // Expenses
    const addExpense = (expenseData: ExpenseToAdd) => {
        // FIX: Replaced spread operator with explicit property assignment to resolve "Spread types may only be created from object types" error.
        const newExpense: Expense = {
            id: `exp-${Date.now()}`,
            date: new Date(),
            category: expenseData.category,
            amount: expenseData.amount,
            description: expenseData.description,
            currencyCode: expenseData.currencyCode,
            exchangeRate: expenseData.exchangeRate,
        };
        setExpenses(prev => [...prev, newExpense]);
        const amountInBase = newExpense.amount / newExpense.exchangeRate;
        setSettings(prev => ({ ...prev, bankBalance: prev.bankBalance - amountInBase }));
        addToast('Expense recorded.', 'success');
    };
    
    const updateExpense = (expenseToUpdate: Expense) => {
        const oldExpense = expenses.find(e => e.id === expenseToUpdate.id);
        if (!oldExpense) return;
        
        const oldAmountInBase = oldExpense.amount / oldExpense.exchangeRate;
        const newAmountInBase = expenseToUpdate.amount / expenseToUpdate.exchangeRate;
        const amountDifference = newAmountInBase - oldAmountInBase;
        
        setExpenses(prev => prev.map(e => e.id === expenseToUpdate.id ? { ...expenseToUpdate, date: oldExpense!.date } : e));
        setSettings(prev => ({ ...prev, bankBalance: prev.bankBalance - amountDifference }));
        addToast('Expense updated.', 'success');
    };
    
    const deleteExpense = (expenseId: string) => {
        const expenseToDelete = expenses.find(e => e.id === expenseId);
        if (expenseToDelete) {
            const amountInBase = expenseToDelete.amount / expenseToDelete.exchangeRate;
            setSettings(prev => ({ ...prev, bankBalance: prev.bankBalance + amountInBase }));
            setExpenses(prev => prev.filter(e => e.id !== expenseId));
            addToast('Expense deleted and bank balance adjusted.', 'success');
        }
    };
    
    // Capital
    const capitalAccountBalance = useMemo(() => {
        return capitalAdjustments.reduce((balance, adj) => {
            return balance + (adj.type === 'Injection' ? adj.amount : -adj.amount);
        }, 0);
    }, [capitalAdjustments]);
    
    const addCapitalAdjustment = (data: CapitalAdjustmentToAdd) => {
        // FIX: Replaced spread operator with explicit property assignment to resolve "Spread types may only be created from object types" error.
        const newAdjustment: CapitalAdjustment = {
            id: `cap-${Date.now()}`,
            date: new Date(),
            type: data.type,
            amount: data.amount,
            description: data.description,
        };
        setCapitalAdjustments(prev => [...prev, newAdjustment]);
        const balanceChange = data.type === 'Injection' ? data.amount : -data.amount;
        setSettings(prev => ({...prev, bankBalance: prev.bankBalance + balanceChange}));
        addToast(`Capital ${data.type.toLowerCase()} of ${formatCurrency(data.amount, settings.baseCurrencyCode, settings.currencies)} recorded.`, 'success');
    };

    const handleEditProduct = (product: Product) => {
        setEditingProduct(product);
        setIsProductModalOpen(true);
    };

    // Data Import/Export
    const exportData = () => {
        const appData = { products, customers, sales, users, purchaseOrders, suppliers, payments, stockAdjustments, expenses, notifications, capitalAdjustments, loyaltyAdjustments, settings, trialStartDate, isLicensed };
        const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(appData, null, 2))}`;
        const link = document.createElement("a");
        link.href = jsonString;
        link.download = `hier-erp-backup-${new Date().toISOString().slice(0,10)}.json`;
        link.click();
        addToast('Data exported successfully.', 'success');
    };
    
    const handleDataImport = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const text = e.target?.result;
                    if (typeof text === 'string') {
                        const jsonData = JSON.parse(text);
                        setDataToImport(jsonData);
                        setIsImportConfirmModalOpen(true);
                    }
                } catch (error) {
                    addToast('Failed to parse JSON file.', 'error');
                }
            };
            reader.readAsText(file);
        }
        // Reset file input to allow re-uploading the same file
        event.target.value = '';
    };

    const confirmDataImport = () => {
        applyImportedData(dataToImport);
        setIsImportConfirmModalOpen(false);
        setDataToImport(null);
    }
    
    // UI Navigation Items based on Role
    const getNavItemsForRole = useCallback((role: UserRole) => {
        const allNavItems = [
            { id: 'dashboard' as ViewType, name: 'Dashboard' },
            { id: 'inventory' as ViewType, name: 'Inventory' },
            { id: 'sales' as ViewType, name: 'Sales & Invoicing' },
            { id: 'procurement' as ViewType, name: 'Procurement' },
            { id: 'transactions' as ViewType, name: 'Transactions' },
            { id: 'customers' as ViewType, name: 'Customers' },
            { id: 'expenses' as ViewType, name: 'Expenses' },
            { id: 'stockHistory' as ViewType, name: 'Stock History' },
            { id: 'accounts' as ViewType, name: 'Accounts' },
            { id: 'reports' as ViewType, name: 'Reports' },
            { id: 'users' as ViewType, name: 'Users' },
            { id: 'billing' as ViewType, name: 'Billing' },
            { id: 'settings' as ViewType, name: 'Settings' },
        ];

        const baseIds = ['dashboard'];
        const rolePermissions = {
            [UserRole.Admin]: ['inventory', 'sales', 'procurement', 'transactions', 'customers', 'expenses', 'stockHistory', 'accounts', 'reports', 'users', 'billing', 'settings'],
            [UserRole.Sales]: ['sales', 'transactions', 'customers'],
            [UserRole.Inventory]: ['inventory', 'procurement', 'stockHistory'],
        };
        
        const allowedIds = new Set([...baseIds, ...(rolePermissions[role] || [])]);
        
        return allNavItems.filter(item => allowedIds.has(item.id));
    }, []);

    const openBarcodeScanner = (callback: (barcode: string) => void) => {
        setOnBarcodeScanned(() => callback);
        setIsBarcodeScannerOpen(true);
    };

    if (showLicenseModal) {
        return <LicenseModal onActivate={handleActivateLicense} />;
    }

    if (!currentUser) {
        return <Login onLogin={handleGoogleLogin} onPasswordLogin={handlePasswordLogin} onGuestLogin={handleGuestLogin} isInitializing={isInitializing} isGoogleReady={isGoogleReady} settings={settings} />;
    }
    
    const navItems = getNavItemsForRole(currentUser.role);

    return (
        <div className="flex h-screen bg-gray-100">
            <Sidebar currentView={currentView} setView={setCurrentView} navItems={navItems} settings={settings} isOpen={isSidebarOpen} setIsOpen={setSidebarOpen} />
            <div className="flex-1 flex flex-col overflow-hidden">
                <Header 
                    currentView={currentView} 
                    currentUser={currentUser} 
                    onLogout={handleLogout} 
                    setSidebarOpen={setSidebarOpen} 
                    notifications={notifications}
                    onNavigate={setView}
                    onMarkAsRead={(id) => setNotifications(p => p.map(n => n.id === id ? {...n, read: true} : n))}
                    onMarkAllAsRead={() => setNotifications(p => p.map(n => ({...n, read: true})))}
                    onChangePassword={() => setIsChangePasswordModalOpen(true)}
                    products={products}
                    customers={customers}
                    sales={sales}
                    settings={settings}
                    syncStatus={syncStatus}
                    lastSyncTime={lastSyncTime}
                    onSyncNow={syncNow}
                />
                 <main className="flex-1 overflow-y-auto">
                    {
                    (() => {
                        // Secure view routing by checking permissions
                        if (!navItems.some(item => item.id === currentView)) {
                            setCurrentView('dashboard'); // Redirect to dashboard if view is not permitted
                            return <Dashboard products={products} sales={sales} users={users} customers={customers} currentUser={currentUser!} onNavigate={setView} onViewReceipt={setSaleForReceipt} bankBalance={settings.bankBalance} capitalAccountBalance={capitalAccountBalance} isAiLoading={isAiLoading} setIsAiLoading={setIsAiLoading} settings={settings} />;
                        }

                        switch (currentView) {
                            case 'dashboard':
                                return <Dashboard products={products} sales={sales} users={users} customers={customers} currentUser={currentUser!} onNavigate={setView} onViewReceipt={setSaleForReceipt} bankBalance={settings.bankBalance} capitalAccountBalance={capitalAccountBalance} isAiLoading={isAiLoading} setIsAiLoading={setIsAiLoading} settings={settings} />;
                            case 'inventory':
                                return <Inventory products={products} suppliers={suppliers} settings={settings} deleteProduct={setProductToDelete} currentUser={currentUser!} addToast={addToast} initialFilters={viewPayload} onViewProduct={(productId) => setView('productDetail', { productId })} setIsProductModalOpen={setIsProductModalOpen} setEditingProduct={setEditingProduct} setIsImportModalOpen={setIsImportProductsModalOpen} setIsAdjustModalOpen={setIsAdjustModalOpen} setProductToAdjust={setProductToAdjust} setProductToPrint={setProductToPrint} />;
                            case 'sales':
                                return <Sales products={products} customers={customers} processSale={processSale} addCustomer={addCustomer} addToast={addToast} settings={settings} />;
                            case 'customers':
                                return <Customers customers={customers} settings={settings} addCustomer={addCustomer} updateCustomer={updateCustomer} deleteCustomer={setCustomerToDelete} addToast={addToast} onViewCustomer={(customerId) => setView('customerDetail', { customerId })} setIsImportModalOpen={setIsImportCustomersModalOpen} />;
                            case 'reports':
                                return <Reports sales={sales} products={products} customers={customers} expenses={expenses} currentUser={currentUser!} isAiLoading={isAiLoading} setIsAiLoading={setIsAiLoading} settings={settings} />;
                            case 'users':
                                return <Users users={users} currentUser={currentUser!} addUser={addUser} updateUser={updateUser} deleteUser={deleteUser} adminChangePassword={adminChangePassword} addToast={addToast} />;
                            case 'transactions':
                                return <Transactions sales={sales} customers={customers} settings={settings} onViewReceipt={setSaleForReceipt} onRecordPayment={setSaleForPayment} onDeleteSale={setSaleToDelete} onReturnSale={setSaleToReturn} initialFilters={viewPayload} addToast={addToast} />;
                            case 'procurement':
                                return <Procurement purchaseOrders={purchaseOrders} products={products} suppliers={suppliers} settings={settings} updatePurchaseOrderStatus={updatePurchaseOrderStatus} addSupplier={addSupplier} updateSupplier={updateSupplier} deleteSupplier={setSupplierToDelete} addPurchaseOrder={addPurchaseOrder} deletePurchaseOrder={setPoToDelete} addToast={addToast} onViewSupplier={(supplierId) => setView('supplierDetail', { supplierId })} openBarcodeScanner={openBarcodeScanner} />;
                            case 'settings':
                                return <SettingsView settings={settings} onSave={setSettings} addToast={addToast} isLicensed={isLicensed} trialStartDate={trialStartDate} onOpenLicenseModal={() => setIsLicenseModalOpen(true)} onExportData={exportData} onImportData={handleDataImport} />;
                            case 'billing':
                                return <Billing settings={settings} isLicensed={isLicensed} trialStartDate={trialStartDate} onManageLicense={() => setIsLicenseModalOpen(true)} users={users} products={products} />;
                            case 'customerDetail': {
                                const customer = customers.find(c => c.id === viewPayload.customerId);
                                if (!customer) {
                                    addToast('Could not find the specified customer.', 'error');
                                    setCurrentView('customers');
                                    return null;
                                }
                                const customerLoyaltyAdjustments = loyaltyAdjustments.filter(la => la.customerId === customer.id);
                                return <CustomerDetail customer={customer} products={products} loyaltyAdjustments={customerLoyaltyAdjustments} onBack={() => setCurrentView('customers')} onViewReceipt={setSaleForReceipt} settings={settings} />;
                            }
                            case 'supplierDetail': {
                                const supplier = suppliers.find(s => s.id === viewPayload.supplierId);
                                if (!supplier) {
                                    addToast('Could not find the specified supplier.', 'error');
                                    setCurrentView('procurement');
                                    return null;
                                }
                                const supplierPOs = purchaseOrders.filter(po => po.supplierId === supplier.id);
                                return <SupplierDetail supplier={supplier} purchaseOrders={supplierPOs} onBack={() => setCurrentView('procurement')} settings={settings} />;
                            }
                            case 'productDetail': {
                                const product = products.find(p => p.id === viewPayload.productId);
                                if (!product) {
                                    addToast('Could not find the specified product.', 'error');
                                    setCurrentView('inventory');
                                    return null;
                                }
                                const supplier = suppliers.find(s => s.id === product.supplierId);
                                const adjustments = stockAdjustments.filter(a => a.productId === product.id);
                                return <ProductDetail 
                                    product={product}
                                    supplier={supplier}
                                    adjustments={adjustments}
                                    onBack={() => setCurrentView('inventory')}
                                    onEdit={handleEditProduct}
                                    onAdjustStock={setProductToAdjust}
                                    onPrintLabel={setProductToPrint}
                                    onViewSupplier={(supplierId) => setView('supplierDetail', { supplierId })}
                                    settings={settings}
                                />;
                            }
                            case 'stockHistory':
                                return <StockHistory adjustments={stockAdjustments} products={products} />;
                            case 'expenses':
                                return <Expenses expenses={expenses} settings={settings} addExpense={addExpense} updateExpense={updateExpense} deleteExpense={deleteExpense} addToast={addToast} />;
                            case 'accounts':
                                return <Accounts bankBalance={settings.bankBalance} capitalBalance={capitalAccountBalance} adjustments={capitalAdjustments} addCapitalAdjustment={addCapitalAdjustment} addToast={addToast} settings={settings} />;
                            default:
                                return <div>Not Found</div>;
                        }
                    })()
                    }
                </main>
            </div>
            
            <ToastContainer toasts={toasts} />
            
            {/* Modals */}
            <Modal isOpen={isProductModalOpen} onClose={() => setIsProductModalOpen(false)} title={editingProduct ? 'Edit Product' : 'Add New Product'}>
                <ProductForm
                    onSubmit={(productData) => {
                        if ('id' in productData) {
                            updateProduct(productData as Product);
                        } else {
                            addProduct(productData as ProductToAdd);
                        }
                    }}
                    onClose={() => setIsProductModalOpen(false)}
                    productToEdit={editingProduct}
                    suppliers={suppliers}
                    addSupplier={addSupplier}
                    addToast={addToast}
                    isAiLoading={isAiLoading}
                    setIsAiLoading={setIsAiLoading}
                />
            </Modal>
            
            {saleForReceipt && (
                <Modal isOpen={!!saleForReceipt} onClose={() => setSaleForReceipt(null)} title={`Receipt for Sale #${saleForReceipt.id.slice(-6)}`}>
                    <Receipt 
                        sale={saleForReceipt} 
                        customer={customers.find(c => c.id === saleForReceipt.customerId)} 
                        products={products} 
                        settings={settings}
                        onEmailReceipt={() => addToast('Email functionality is not yet implemented.', 'info')}
                    />
                </Modal>
            )}

            {saleForPayment && (
                 <Modal isOpen={!!saleForPayment} onClose={() => setSaleForPayment(null)} title={`Record Payment for Sale #${saleForPayment.id.slice(-6)}`}>
                    <PaymentForm sale={saleForPayment} onSubmit={addPayment} onClose={() => setSaleForPayment(null)} addToast={addToast} settings={settings} />
                </Modal>
            )}

            {saleToReturn && (
                <Modal isOpen={!!saleToReturn} onClose={() => setSaleToReturn(null)} title={`Process Return for Sale #${saleToReturn.id.slice(-6)}`}>
                    <ReturnSaleModal sale={saleToReturn} products={products} onSubmit={handleReturnSale} onClose={() => setSaleToReturn(null)} addToast={addToast} settings={settings} />
                </Modal>
            )}

             {productToAdjust && (
                <Modal isOpen={!!productToAdjust} onClose={() => setProductToAdjust(undefined)} title="Adjust Stock">
                    <StockAdjustmentModal product={productToAdjust} onAdjust={addStockAdjustment} onClose={() => setProductToAdjust(undefined)} addToast={addToast} />
                </Modal>
            )}
            
            {productToPrint && (
                <Modal isOpen={!!productToPrint} onClose={() => setProductToPrint(null)} title="Print Product Label">
                    <PrintLabelModal product={productToPrint} onClose={() => setProductToPrint(null)} settings={settings} />
                </Modal>
            )}
            
            {isImportProductsModalOpen && (
                <Modal isOpen={isImportProductsModalOpen} onClose={() => setIsImportProductsModalOpen(false)} title="Import Products from CSV">
                    <ImportProductsModal onClose={() => setIsImportProductsModalOpen(false)} suppliers={suppliers} bulkAddProducts={bulkAddProducts} addToast={addToast} />
                </Modal>
            )}
            
            {isImportCustomersModalOpen && (
                 <Modal isOpen={isImportCustomersModalOpen} onClose={() => setIsImportCustomersModalOpen(false)} title="Import Customers from CSV">
                    <ImportCustomersModal onClose={() => setIsImportCustomersModalOpen(false)} bulkUpsertCustomers={bulkUpsertCustomers} addToast={addToast} />
                </Modal>
            )}
            
            {isChangePasswordModalOpen && (
                <Modal isOpen={isChangePasswordModalOpen} onClose={() => setIsChangePasswordModalOpen(false)} title="Change Your Password">
                    <ChangePasswordForm onSubmit={changePassword} onClose={() => setIsChangePasswordModalOpen(false)} addToast={addToast} />
                </Modal>
            )}

            {isConflictModalOpen && (
                 <ConfirmationModal
                    isOpen={isConflictModalOpen}
                    onClose={() => {setIsConflictModalOpen(false); setSyncStatus('offline')}}
                    onConfirm={() => handleDataConflict('cloud')}
                    title="Data Sync Conflict"
                    message="Your local data is newer than the data in Google Drive. Which version would you like to keep? Keeping the cloud version will discard your recent local changes."
                    confirmText="Keep Cloud Version"
                    confirmButtonClass="bg-red-600 hover:bg-red-700"
                    secondaryActionText="Keep Local Version"
                    onSecondaryAction={() => handleDataConflict('local')}
                    secondaryButtonClass="bg-indigo-600 hover:bg-indigo-700"
                />
            )}

             {isImportConfirmModalOpen && (
                 <ConfirmationModal
                    isOpen={isImportConfirmModalOpen}
                    onClose={() => setIsImportConfirmModalOpen(false)}
                    onConfirm={confirmDataImport}
                    title="Confirm Data Import"
                    message="Are you sure you want to import this data? All existing data in the application will be overwritten. This action cannot be undone."
                    confirmText="Yes, Overwrite Data"
                 />
             )}
            
            <BarcodeScannerModal 
                isOpen={isBarcodeScannerOpen}
                onClose={() => setIsBarcodeScannerOpen(false)}
                onScanSuccess={(barcode) => {
                    if(onBarcodeScanned) {
                        onBarcodeScanned(barcode);
                    }
                }}
                addToast={addToast}
            />

            {/* Deletion Modals */}
            {productToDelete && <ConfirmationModal isOpen={!!productToDelete} onClose={() => setProductToDelete(null)} onConfirm={confirmDeleteProduct} title="Delete Product" message={`Are you sure you want to delete "${productToDelete.name}"? This action cannot be undone.`} />}
            {customerToDelete && <ConfirmationModal isOpen={!!customerToDelete} onClose={() => setCustomerToDelete(null)} onConfirm={confirmDeleteCustomer} title="Delete Customer" message={`Are you sure you want to delete "${customerToDelete.name}"? This will not delete their past sales records.`} />}
            {saleToDelete && <ConfirmationModal isOpen={!!saleToDelete} onClose={() => setSaleToDelete(null)} onConfirm={confirmDeleteSale} title="Delete Sale" message={`Are you sure you want to delete Sale #${saleToDelete.id.slice(-6)}? This will reverse stock changes, payments, and loyalty points.`} />}
            {poToDelete && <ConfirmationModal isOpen={!!poToDelete} onClose={() => setPoToDelete(null)} onConfirm={confirmDeletePurchaseOrder} title="Delete Purchase Order" message={`Are you sure you want to delete PO #${poToDelete.id.slice(-6)}? This action is only available for Draft or Cancelled orders.`} />}
            {supplierToDelete && <ConfirmationModal isOpen={!!supplierToDelete} onClose={() => setSupplierToDelete(null)} onConfirm={confirmDeleteSupplier} title="Delete Supplier" message={`Are you sure you want to delete "${supplierToDelete.name}"?`} />}
        </div>
    );
};
