// ===== 脚本库管理模块 =====
// 使用 localStorage 存储用户保存的脚本

const LIBRARY_STORAGE_KEY = 'scriptai_library';

const ScriptLibrary = {
  // 获取所有已保存脚本
  getAll(filter) {
    try {
      const data = localStorage.getItem(LIBRARY_STORAGE_KEY);
      let scripts = data ? JSON.parse(data) : [];

      if (filter) {
        if (filter.query) {
          const q = filter.query.toLowerCase();
          scripts = scripts.filter(s =>
            (s.productName && s.productName.toLowerCase().includes(q)) ||
            (s.typeName && s.typeName.toLowerCase().includes(q)) ||
            (s.content && s.content.toLowerCase().includes(q))
          );
        }
        if (filter.category) {
          scripts = scripts.filter(s => s.category === filter.category);
        }
        if (filter.productId) {
          scripts = scripts.filter(s => s.productId === filter.productId);
        }
      }

      // 按保存时间倒序
      scripts.sort((a, b) => (b.savedAt || b.createdAt) - (a.savedAt || a.createdAt));
      return scripts;
    } catch (e) {
      return [];
    }
  },

  // 保存脚本到库
  save(script) {
    const scripts = this.getAll();
    // 如果已存在同ID则更新
    const idx = scripts.findIndex(s => s.id === script.id);
    const now = Date.now();

    if (idx >= 0) {
      scripts[idx] = { ...scripts[idx], ...script, savedAt: now, updatedAt: now };
    } else {
      scripts.push({ ...script, savedAt: now, createdAt: script.createdAt || now });
    }

    localStorage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(scripts));
    return script;
  },

  // 批量保存
  saveAll(scriptList) {
    const scripts = this.getAll();
    const now = Date.now();

    scriptList.forEach(script => {
      const idx = scripts.findIndex(s => s.id === script.id);
      if (idx >= 0) {
        scripts[idx] = { ...scripts[idx], ...script, savedAt: now, updatedAt: now };
      } else {
        scripts.push({ ...script, savedAt: now });
      }
    });

    localStorage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(scripts));
  },

  // 删除脚本
  delete(id) {
    const scripts = this.getAll();
    const filtered = scripts.filter(s => s.id !== id);
    localStorage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(filtered));
  },

  // 更新脚本内容
  update(id, updates) {
    const scripts = this.getAll();
    const idx = scripts.findIndex(s => s.id === id);
    if (idx >= 0) {
      scripts[idx] = { ...scripts[idx], ...updates, updatedAt: Date.now() };
      localStorage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(scripts));
      return scripts[idx];
    }
    return null;
  },

  // 检查脚本是否已保存
  isSaved(id) {
    const scripts = this.getAll();
    return scripts.some(s => s.id === id);
  },

  // 获取脚本总数
  count() {
    return this.getAll().length;
  }
};
