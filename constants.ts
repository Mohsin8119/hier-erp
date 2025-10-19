import type { Product, User, Customer, Sale, PurchaseOrder, Payment, Supplier, Currency } from './types';
import { UserRole } from './types';

export const MOCK_CURRENCIES: Currency[] = [
    { code: 'PKR', symbol: 'Rs', name: 'Pakistani Rupee' },
    { code: 'USD', symbol: '$', name: 'US Dollar' },
    { code: 'EUR', symbol: '€', name: 'Euro' },
    { code: 'AED', symbol: 'Dhs', name: 'UAE Dirham' },
    { code: 'GBP', symbol: '£', name: 'British Pound' },
    { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
    { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
    { code: 'SAR', symbol: 'SR', name: 'Saudi Riyal' },
    { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
];

export const MOCK_SUPPLIERS: Supplier[] = [
    { id: 'supp-1', name: 'Hier Displays', email: 'sales@hierdisplays.com', phone: '111-222-3333' },
    { id: 'supp-2', name: 'Sonic Masters', email: 'contact@sonicmasters.com', phone: '222-333-4444' },
    { id: 'supp-3', name: 'ComputeCorp', email: 'orders@computecorp.io', phone: '333-444-5555' },
    { id: 'supp-4', name: 'Wearable Tech Inc.', email: 'info@wearabletech.com', phone: '444-555-6666' },
    { id: 'supp-5', name: 'Aero Dynamics', email: 'support@aerodynamics.com', phone: '555-666-7777' },
];

export const MOCK_PRODUCTS: Product[] = [
  { id: 'prod-1', name: 'HierVision Pro 8K TV', category: 'Televisions', description: 'Experience breathtaking clarity and vibrant colors with the HierVision Pro 8K TV. Featuring a stunning edge-to-edge display and smart AI-powered upscaling for an unparalleled viewing experience.', stock: 25, reorderPoint: 10, price: 249999.00, cost: 180000.00, supplierId: 'supp-1', imageUrl: 'https://picsum.photos/seed/tv/400/300', barcode: '8901234567890', taxable: true },
  { id: 'prod-2', name: 'HierSound Max Headphones', category: 'Audio', description: 'Immerse yourself in pure, high-fidelity audio with the HierSound Max noise-cancelling headphones. All-day comfort and crystal-clear calls make these the perfect audio companion.', stock: 78, reorderPoint: 20, price: 34900.00, cost: 22050.00, supplierId: 'supp-2', imageUrl: 'https://picsum.photos/seed/headphones/400/300', discount: 15, barcode: '8901234567891', taxable: true },
  { id: 'prod-3', name: 'HierBook Ultra Laptop', category: 'Computers', description: 'Unleash your productivity with the HierBook Ultra. A powerful processor, stunning display, and all-day battery life in a sleek, lightweight design for professionals on the go.', stock: 45, reorderPoint: 15, price: 179950.00, cost: 125000.00, supplierId: 'supp-3', imageUrl: 'https://picsum.photos/seed/laptop/400/300', discount: 10, barcode: '8901234567892', taxable: true },
  { id: 'prod-4', name: 'HierWatch Series 9', category: 'Wearables', description: 'Stay connected and track your fitness with the elegant HierWatch Series 9. Features advanced health sensors, a vibrant always-on display, and seamless integration with your devices.', stock: 120, reorderPoint: 30, price: 49900.00, cost: 35000.00, supplierId: 'supp-4', imageUrl: 'https://picsum.photos/seed/watch/400/300', barcode: '8901234567893', taxable: true },
  { id: 'prod-5', name: 'HierCam 4K Drone', category: 'Cameras', description: 'Capture stunning aerial shots with the HierCam 4K Drone. Its intelligent flight modes and stabilized camera make it easy for beginners to shoot professional-quality video.', stock: 5, reorderPoint: 5, price: 125000.00, cost: 90000.00, supplierId: 'supp-5', imageUrl: 'https://picsum.photos/seed/drone/400/300', barcode: '8901234567894', taxable: true },
  { id: 'prod-6', name: 'HierPad Air Tablet', category: 'Computers', description: 'Discover a world of creativity and entertainment with the HierPad Air. A beautiful liquid retina display and powerful chip make it perfect for work, play, and everything in between.', stock: 60, reorderPoint: 20, price: 89900.00, cost: 65000.00, supplierId: 'supp-3', imageUrl: 'https://picsum.photos/seed/tablet/400/300', barcode: '8901234567895', taxable: false },
];

export const MOCK_SALES: Sale[] = [
    { id: 'sale-1', customerId: 'cust-1', items: [{ productId: 'prod-3', quantity: 1, price: 179950.00, cost: 125000.00 }], subtotal: 179950.00, taxAmount: 0, total: 179950.00, profit: 54950.00, date: new Date('2023-10-26T10:00:00Z'), status: 'Paid', amountPaid: 179950.00, balanceDue: 0, currencyCode: 'PKR', exchangeRate: 1 },
    { id: 'sale-2', customerId: 'cust-2', items: [{ productId: 'prod-2', quantity: 2, price: 34900.00, cost: 22050.00 }, { productId: 'prod-4', quantity: 1, price: 49900.00, cost: 35000.00 }], subtotal: 119700.00, taxAmount: 0, total: 119700.00, profit: 40600.00, date: new Date('2023-01-25T14:30:00Z'), status: 'Unpaid', amountPaid: 0, balanceDue: 119700.00, currencyCode: 'PKR', exchangeRate: 1 },
    { id: 'sale-3', customerId: 'cust-1', items: [{ productId: 'prod-1', quantity: 1, price: 249999.00, cost: 180000.00 }], subtotal: 249999.00, taxAmount: 0, total: 249999.00, profit: 69999.00, date: new Date('2023-10-24T18:45:00Z'), status: 'Partially Paid', amountPaid: 150000.00, balanceDue: 99999.00, currencyCode: 'PKR', exchangeRate: 1 },
];

export const MOCK_PAYMENTS: Payment[] = [
    { id: 'pay-1', saleId: 'sale-3', amount: 150000.00, date: new Date('2023-10-24T18:45:00Z'), method: 'Card' },
];


export const MOCK_CUSTOMERS: Customer[] = [
    { id: 'cust-1', name: 'John Doe', email: 'john.d@example.com', phone: '555-1234', purchaseHistory: [MOCK_SALES[0], MOCK_SALES[2]], loyaltyPoints: 250 },
    { id: 'cust-2', name: 'Jane Smith', email: 'jane.s@example.com', phone: '555-5678', purchaseHistory: [MOCK_SALES[1]], loyaltyPoints: 120 },
];

export const MOCK_PURCHASE_ORDERS: PurchaseOrder[] = [
    {
        id: 'po-1',
        supplierId: 'supp-1',
        items: [{ productId: 'prod-1', quantity: 10, cost: 180000.00 }],
        totalCost: 1800000.00,
        status: 'Received',
        orderDate: new Date('2023-10-15T09:00:00Z'),
        receivedDate: new Date('2023-10-22T14:00:00Z'),
        currencyCode: 'PKR',
        exchangeRate: 1,
    },
    {
        id: 'po-2',
        supplierId: 'supp-3',
        items: [
            { productId: 'prod-3', quantity: 20, cost: 125000.00 },
            { productId: 'prod-6', quantity: 30, cost: 65000.00 }
        ],
        totalCost: 4450000.00,
        status: 'Ordered',
        orderDate: new Date('2023-10-28T11:30:00Z'),
        currencyCode: 'PKR',
        exchangeRate: 1,
    },
    {
        id: 'po-3',
        supplierId: 'supp-2',
        items: [{ productId: 'prod-2', quantity: 50, cost: 22050.00 }],
        totalCost: 1102500.00,
        status: 'Draft',
        orderDate: new Date('2023-11-01T10:00:00Z'),
        currencyCode: 'PKR',
        exchangeRate: 1,
    }
];

// FIX: The provided file was truncated, causing a syntax error. Restoring the full file content.
export const MOCK_USERS: (User & { password?: string })[] = [
    {
        id: 'admin@hier.erp',
        name: 'Admin User',
        email: 'admin@hier.erp',
        role: UserRole.Admin,
        avatarUrl: `https://i.pravatar.cc/150?u=admin@hier.erp`,
        password: 'admin'
    },
    {
        id: 'sales@hier.erp',
        name: 'Sales Person',
        email: 'sales@hier.erp',
        role: UserRole.Sales,
        avatarUrl: `https://i.pravatar.cc/150?u=sales@hier.erp`,
        password: 'sales'
    },
    {
        id: 'inventory@hier.erp',
        name: 'Inventory Manager',
        email: 'inventory@hier.erp',
        role: UserRole.Inventory,
        avatarUrl: `https://i.pravatar.cc/150?u=inventory@hier.erp`,
        password: 'inventory'
    }
];

export const GUEST_USER: User = {
    id: 'guest@hier.erp',
    name: 'Guest User',
    email: 'guest@hier.erp',
    role: UserRole.Admin,
    avatarUrl: `https://i.pravatar.cc/150?u=guest@hier.erp`,
};
