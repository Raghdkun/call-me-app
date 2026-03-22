-- 003_seed_roles_permissions.up.sql

-- Default roles
INSERT INTO roles (name, display_name, description, is_system) VALUES
('super_admin', 'Super Administrator', 'Full system access', TRUE),
('admin', 'Administrator', 'Administrative access', TRUE),
('store_manager', 'Store Manager', 'Manage store operations', TRUE),
('cashier', 'Cashier', 'POS operations', TRUE),
('inventory_manager', 'Inventory Manager', 'Manage inventory', TRUE),
('content_manager', 'Content Manager', 'Manage CMS content', TRUE),
('support_agent', 'Support Agent', 'Customer support', TRUE),
('customer', 'Customer', 'Regular customer', TRUE);

-- Default permissions (grouped)
INSERT INTO permissions (name, display_name, group_name) VALUES
-- Dashboard
('dashboard.view', 'View Dashboard', 'Dashboard'),
('dashboard.analytics', 'View Analytics', 'Dashboard'),
-- Products
('products.list', 'List Products', 'Products'),
('products.view', 'View Product', 'Products'),
('products.create', 'Create Product', 'Products'),
('products.update', 'Update Product', 'Products'),
('products.delete', 'Delete Product', 'Products'),
('products.import', 'Import Products', 'Products'),
('products.export', 'Export Products', 'Products'),
-- Orders
('orders.list', 'List Orders', 'Orders'),
('orders.view', 'View Order', 'Orders'),
('orders.create', 'Create Order', 'Orders'),
('orders.update', 'Update Order Status', 'Orders'),
('orders.cancel', 'Cancel Order', 'Orders'),
('orders.refund', 'Refund Order', 'Orders'),
-- Inventory
('inventory.view', 'View Inventory', 'Inventory'),
('inventory.update', 'Update Stock', 'Inventory'),
('inventory.alerts', 'Manage Alerts', 'Inventory'),
-- Users
('users.list', 'List Users', 'Users'),
('users.view', 'View User', 'Users'),
('users.create', 'Create User', 'Users'),
('users.update', 'Update User', 'Users'),
('users.delete', 'Delete User', 'Users'),
-- Roles
('roles.list', 'List Roles', 'Roles'),
('roles.create', 'Create Role', 'Roles'),
('roles.update', 'Update Role', 'Roles'),
('roles.delete', 'Delete Role', 'Roles'),
('roles.assign', 'Assign Roles', 'Roles'),
-- CMS
('cms.pages', 'Manage Pages', 'CMS'),
('cms.banners', 'Manage Banners', 'CMS'),
('cms.menus', 'Manage Menus', 'CMS'),
('cms.media', 'Manage Media', 'CMS'),
-- Settings
('settings.general', 'General Settings', 'Settings'),
('settings.payment', 'Payment Settings', 'Settings'),
('settings.shipping', 'Shipping Settings', 'Settings'),
('settings.theme', 'Theme Settings', 'Settings'),
('settings.notifications', 'Notification Settings', 'Settings'),
-- POS
('pos.sell', 'POS Sell', 'POS'),
('pos.refund', 'POS Refund', 'POS'),
('pos.shift', 'Manage Shifts', 'POS'),
('pos.reports', 'POS Reports', 'POS'),
-- Reports
('reports.sales', 'Sales Reports', 'Reports'),
('reports.products', 'Product Reports', 'Reports'),
('reports.customers', 'Customer Reports', 'Reports'),
('reports.financial', 'Financial Reports', 'Reports');

-- Assign all permissions to super_admin
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r CROSS JOIN permissions p
WHERE r.name = 'super_admin';

-- Assign admin permissions (everything except settings.*)
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r CROSS JOIN permissions p
WHERE r.name = 'admin'
  AND p.group_name NOT IN ('Settings');

-- Assign store_manager permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r CROSS JOIN permissions p
WHERE r.name = 'store_manager'
  AND p.name IN (
    'dashboard.view', 'dashboard.analytics',
    'products.list', 'products.view', 'products.create', 'products.update',
    'orders.list', 'orders.view', 'orders.update', 'orders.cancel',
    'inventory.view', 'inventory.update', 'inventory.alerts',
    'users.list', 'users.view',
    'reports.sales', 'reports.products', 'reports.customers'
  );

-- Assign cashier permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r CROSS JOIN permissions p
WHERE r.name = 'cashier'
  AND p.name IN ('pos.sell', 'pos.refund', 'pos.shift', 'orders.create', 'orders.view', 'products.list', 'products.view');

-- Assign inventory_manager permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r CROSS JOIN permissions p
WHERE r.name = 'inventory_manager'
  AND p.name IN ('inventory.view', 'inventory.update', 'inventory.alerts', 'products.list', 'products.view', 'products.update', 'dashboard.view');

-- Assign content_manager permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r CROSS JOIN permissions p
WHERE r.name = 'content_manager'
  AND p.name IN ('cms.pages', 'cms.banners', 'cms.menus', 'cms.media', 'products.list', 'products.view', 'dashboard.view');

-- Assign support_agent permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r CROSS JOIN permissions p
WHERE r.name = 'support_agent'
  AND p.name IN ('users.list', 'users.view', 'orders.list', 'orders.view', 'orders.update', 'dashboard.view');

-- Assign customer permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r CROSS JOIN permissions p
WHERE r.name = 'customer'
  AND p.name IN ('orders.view', 'orders.create');
