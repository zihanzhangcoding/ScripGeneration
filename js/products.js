// ===== 产品信息管理模块 =====
// 使用 localStorage 存储产品数据

const PRODUCTS_STORAGE_KEY = 'scriptai_products';

const ProductManager = {
  // 获取所有产品
  getAll() {
    try {
      const data = localStorage.getItem(PRODUCTS_STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  },

  // 获取单个产品
  getById(id) {
    const products = this.getAll();
    return products.find(p => p.id === id) || null;
  },

  // 保存产品（新增或更新）
  save(product) {
    const products = this.getAll();
    if (product.id) {
      const idx = products.findIndex(p => p.id === product.id);
      if (idx >= 0) {
        products[idx] = { ...products[idx], ...product, updatedAt: Date.now() };
      } else {
        product.id = this._generateId();
        product.createdAt = Date.now();
        products.push(product);
      }
    } else {
      product.id = this._generateId();
      product.createdAt = Date.now();
      products.push(product);
    }
    localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
    return product;
  },

  // 删除产品
  delete(id) {
    const products = this.getAll();
    const filtered = products.filter(p => p.id !== id);
    localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(filtered));
    return filtered;
  },

  // 获取默认选中的产品ID
  getDefaultId() {
    const products = this.getAll();
    if (products.length === 0) return null;
    const stored = localStorage.getItem('scriptai_selected_product');
    if (stored && products.find(p => p.id === stored)) return stored;
    return products[0].id;
  },

  // 设置默认选中
  setDefaultId(id) {
    localStorage.setItem('scriptai_selected_product', id);
  },

  _generateId() {
    return 'p_' + Date.now().toString(36) + '_' + Math.random().toString(36).substr(2, 5);
  }
};
