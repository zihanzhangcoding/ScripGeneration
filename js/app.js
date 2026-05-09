// ===== SCRIPT_AI 主应用逻辑 =====

const App = {
  currentPage: 'workbench',

  init() {
    this.currentPage = this._detectPage();
    this._initNavigation();
    this._checkDailyPush();
    this._initPageSpecific();
  },

  // 检测当前页面
  _detectPage() {
    const path = window.location.pathname.toLowerCase();
    if (path.includes('results')) return 'results';
    if (path.includes('knowledge')) return 'knowledge';
    if (path.includes('library')) return 'library';
    if (path.includes('settings')) return 'settings';
    return 'workbench';
  },

  // 导航初始化
  _initNavigation() {
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const page = link.dataset.page;
        if (page) this.navigate(page);
      });
    });

    // 高亮当前页
    const activeLink = document.querySelector(`.nav-link[data-page="${this.currentPage}"]`);
    if (activeLink) activeLink.classList.add('active');
  },

  // 页面跳转
  navigate(page) {
    const routes = {
      'workbench': 'index.html',
      'results': 'results.html',
      'knowledge': 'knowledge.html',
      'library': 'library.html',
      'settings': 'settings.html'
    };
    const url = routes[page];
    if (url) window.location.href = url;
  },

  // 检查每日推送
  _checkDailyPush() {
    if (typeof AppSettings !== 'undefined') {
      AppSettings.checkAndPush();
    }
  },

  // 页面特定的初始化
  _initPageSpecific() {
    switch (this.currentPage) {
      case 'workbench':
        this._initWorkbench();
        break;
      case 'results':
        this._initResults();
        break;
      case 'knowledge':
        // 知识库页面自带初始化逻辑
        break;
      case 'library':
        this._initLibrary();
        break;
      case 'settings':
        this._initSettings();
        break;
    }
  },

  // ===== Toast 通知 =====
  showToast(message, type = '') {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(40px)';
      toast.style.transition = 'all 0.25s ease-out';
      setTimeout(() => toast.remove(), 250);
    }, 2500);
  },

  // 时间格式化
  formatTime(ts) {
    const now = Date.now();
    const diff = now - ts;
    if (diff < 60000) return '刚刚';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`;
    if (diff < 604800000) return `${Math.floor(diff / 86400000)}天前`;
    return new Date(ts).toLocaleDateString('zh-CN');
  },

  // ===== 工作台初始化 =====
  _initWorkbench() {
    const productSelect = document.getElementById('productSelect');
    const nameInput = document.getElementById('productName');
    const priceInput = document.getElementById('productPrice');
    const sellingPointsInput = document.getElementById('sellingPoints');
    const audienceInput = document.getElementById('targetAudience');
    const generateBtn = document.getElementById('generateBtn');
    if (!generateBtn) return;

    // 加载产品列表到下拉框
    this._populateProductSelect(productSelect);

    // 产品选择变更
    if (productSelect) {
      productSelect.addEventListener('change', () => {
        const id = productSelect.value;
        if (id === '__add_new__') {
          this._clearProductForm(nameInput, priceInput, sellingPointsInput, audienceInput);
          ProductManager.setDefaultId('');
          return;
        }
        const product = ProductManager.getById(id);
        if (product) {
          this._fillProductForm(product, nameInput, priceInput, sellingPointsInput, audienceInput);
          ProductManager.setDefaultId(id);
        }
      });

      // 默认选中最近使用的产品
      const defaultId = ProductManager.getDefaultId();
      if (defaultId && [...productSelect.options].some(o => o.value === defaultId)) {
        productSelect.value = defaultId;
        productSelect.dispatchEvent(new Event('change'));
      }
    }

    // 生成按钮
    generateBtn.addEventListener('click', () => {
      const name = nameInput?.value.trim();
      if (!name) {
        this.showToast('请先填写产品名称', 'error');
        nameInput?.focus();
        return;
      }

      const product = {
        name: name,
        price: priceInput?.value.trim() || '',
        sellingPoints: sellingPointsInput?.value.trim() || '',
        targetAudience: audienceInput?.value.trim() || '',
        category: this._guessCategory(name)
      };

      // 保存产品
      const saved = ProductManager.save(product);
      ProductManager.setDefaultId(saved.id);

      // 保存到 sessionStorage 传递给结果页
      sessionStorage.setItem('scriptai_generate_product', JSON.stringify(saved));

      // 跳转到结果页
      this.navigate('results');
    });
  },

  _populateProductSelect(select) {
    if (!select) return;
    select.innerHTML = '';

    const products = ProductManager.getAll();
    if (products.length === 0) {
      select.innerHTML = '<option value="">-- 首次使用，请填写下方产品信息 --</option>';
    } else {
      select.innerHTML = '<option value="">-- 选择已配置的产品 --</option>';
      products.forEach(p => {
        const option = document.createElement('option');
        option.value = p.id;
        option.textContent = p.name + (p.price ? ` (${p.price})` : '');
        select.appendChild(option);
      });
    }
    select.innerHTML += '<option value="__add_new__">+ 添加新产品</option>';
  },

  _fillProductForm(product, nameEl, priceEl, pointsEl, audienceEl) {
    if (nameEl) nameEl.value = product.name || '';
    if (priceEl) priceEl.value = product.price || '';
    if (pointsEl) pointsEl.value = product.sellingPoints || '';
    if (audienceEl) audienceEl.value = product.targetAudience || '';
  },

  _clearProductForm(nameEl, priceEl, pointsEl, audienceEl) {
    if (nameEl) nameEl.value = '';
    if (priceEl) priceEl.value = '';
    if (pointsEl) pointsEl.value = '';
    if (audienceEl) audienceEl.value = '';
  },

  _guessCategory(name) {
    const map = {
      '护肤': '护肤品', '精华': '护肤品', '面霜': '护肤品', '面膜': '护肤品',
      '椅': '家居', '桌': '家居', '灯': '家居', '沙发': '家居',
      '耳机': '数码', '手机': '数码', '手表': '数码', '音箱': '数码',
      '茶': '食品', '咖啡': '食品', '零食': '食品',
      '衣': '服装', '鞋': '服装', '包': '服装',
    };
    for (const [key, val] of Object.entries(map)) {
      if (name.includes(key)) return val;
    }
    return '好物';
  },

  // ===== 结果页初始化 =====
  async _initResults() {
    const container = document.getElementById('scriptsGrid');
    if (!container) return;

    // 从 sessionStorage 获取产品
    const productData = sessionStorage.getItem('scriptai_generate_product');
    if (!productData) {
      container.innerHTML = '<p class="body-lg" style="text-align:center;padding:4rem;">未找到产品信息，请从工作台开始</p>';
      return;
    }

    const product = JSON.parse(productData);
    document.getElementById('resultProductName').textContent = product.name;
    window._currentProduct = product;

    // 显示加载动画
    const sourceLabel = document.getElementById('sourceLabel');
    this._showLoading(container);

    // 优先尝试 API 生成，失败则回退到本地
    let scripts;
    try {
      scripts = await DoubaoAPI.generateScripts(product);
      if (sourceLabel) {
        sourceLabel.textContent = 'AI 智能生成';
        sourceLabel.style.color = 'var(--primary)';
      }
    } catch (apiErr) {
      console.warn('API 生成失败，使用本地模板:', apiErr.message);
      scripts = ScriptGenerator.generate(product);
      this.showToast('云端生成超时，已切换为本地模板生成');
      if (sourceLabel) {
        sourceLabel.textContent = '本地模板生成';
        sourceLabel.style.color = 'var(--text-tertiary)';
      }
    }

    window._currentScripts = scripts;
    this._renderScriptCards(scripts, container);

    // 重新生成按钮（全部）
    const regenerateAllBtn = document.getElementById('regenerateAll');
    if (regenerateAllBtn) {
      regenerateAllBtn.addEventListener('click', async () => {
        regenerateAllBtn.disabled = true;
        regenerateAllBtn.innerHTML = '<span class="spinner"></span> 生成中...';
        this._showLoading(container);

        let newScripts;
        try {
          newScripts = await DoubaoAPI.generateScripts(product);
          if (sourceLabel) {
            sourceLabel.textContent = 'AI 智能生成';
            sourceLabel.style.color = 'var(--primary)';
          }
        } catch (e) {
          newScripts = ScriptGenerator.generate(product);
          if (sourceLabel) {
            sourceLabel.textContent = '本地模板生成';
            sourceLabel.style.color = 'var(--text-tertiary)';
          }
          this.showToast('已切换为本地模板重新生成');
        }

        window._currentScripts = newScripts;
        this._renderScriptCards(newScripts, container);
        regenerateAllBtn.disabled = false;
        regenerateAllBtn.innerHTML = '<span class="material-symbols-outlined">refresh</span> 全部重新生成';
      });
    }

    // 保存全部按钮
    const saveAllBtn = document.getElementById('saveAllScripts');
    if (saveAllBtn) {
      saveAllBtn.addEventListener('click', () => {
        ScriptLibrary.saveAll(window._currentScripts);
        this.showToast('全部脚本已保存到脚本库', 'success');
      });
    }

    // 调整参数按钮
    const adjustBtn = document.getElementById('adjustParams');
    if (adjustBtn) {
      adjustBtn.addEventListener('click', () => {
        this.navigate('workbench');
      });
    }
  },

  _showLoading(container) {
    container.innerHTML = `
      <div style="grid-column:1/-1;display:flex;flex-direction:column;align-items:center;padding:3rem;">
        <div class="loading-dots">
          <span></span><span></span><span></span>
        </div>
        <p class="body-md" style="color:var(--text-secondary);margin-top:1rem;">AI 正在为你生成爆款脚本...</p>
        <p class="body-md" style="color:var(--text-tertiary);font-size:12px;margin-top:0.25rem;">预计需要60秒</p>
      </div>
    `;
  },

  _renderScriptCards(scripts, container) {
    container.innerHTML = '';

    scripts.forEach((script, idx) => {
      const card = document.createElement('div');
      card.className = 'card card--script fade-in';
      card.style.animationDelay = `${idx * 0.05}s`;

      const categoryLabel = {
        'oral': '口播类',
        'product': '产品展示',
        'drama': '剧情演绎',
        'cta': '高压转化',
        'storytelling': '故事营销',
        'educational': '知识科普'
      }[script.category] || '脚本';

      card.innerHTML = `
        <div class="flex justify-between items-start">
          <div>
            <span class="tag">${categoryLabel}</span>
            <span class="label" style="margin-left:0.5rem;color:var(--text-secondary);">${script.typeName}</span>
          </div>
          <span class="label" style="color:var(--text-tertiary);">${script.duration}</span>
        </div>
        <div class="flex" style="gap:0.75rem;flex:1;min-height:0;">
          <div class="scene-line"></div>
          <div class="script-content script-text-${idx}" style="flex:1;overflow-y:auto;max-height:200px;">${this._escapeHtml(script.content)}</div>
        </div>
        <div class="flex" style="justify-content:space-between;align-items:center;padding-top:1rem;border-top:1px solid var(--border-light);">
          <button class="btn-ghost btn-edit-script" data-idx="${idx}" title="编辑">
            <span class="material-symbols-outlined">edit</span>
          </button>
          <div class="flex" style="gap:0.5rem;">
            <button class="btn-secondary btn-regenerate-one" data-idx="${idx}" style="height:36px;padding:0 0.75rem;font-size:11px;">
              <span class="material-symbols-outlined" style="font-size:16px;">refresh</span> 换一条
            </button>
            <button class="btn-primary btn-save-script" data-idx="${idx}" style="height:36px;padding:0 0.75rem;font-size:11px;">
              <span class="material-symbols-outlined" style="font-size:16px;">bookmark</span> 保存
            </button>
          </div>
        </div>
      `;

      container.appendChild(card);
    });

    // 绑定事件
    container.querySelectorAll('.btn-save-script').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.idx);
        const script = window._currentScripts[idx];
        ScriptLibrary.save(script);
        this.showToast(`「${script.typeName}」已保存到脚本库`, 'success');
        btn.textContent = '已保存';
        btn.disabled = true;
        btn.style.opacity = '0.6';
      });
    });

    container.querySelectorAll('.btn-regenerate-one').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.idx);
        const oldScript = window._currentScripts[idx];
        const newScript = ScriptGenerator.regenerateOne(
          window._currentProduct,
          oldScript.type,
          oldScript.content
        );
        if (newScript) {
          window._currentScripts[idx] = newScript;
          const card = btn.closest('.card');
          const textEl = card.querySelector('.script-content');
          textEl.textContent = newScript.content;
          textEl.classList.add('fade-in');
          setTimeout(() => textEl.classList.remove('fade-in'), 300);
          this.showToast(`「${newScript.typeName}」已刷新`);
        }
      });
    });

    container.querySelectorAll('.btn-edit-script').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.idx);
        const script = window._currentScripts[idx];
        const textEl = btn.closest('.card').querySelector('.script-content');

        if (textEl.contentEditable === 'true') {
          // 退出编辑模式
          textEl.contentEditable = 'false';
          textEl.classList.remove('editing');
          btn.style.color = '';
          script.content = textEl.textContent;
          this.showToast('编辑完成');
        } else {
          // 进入编辑模式
          textEl.contentEditable = 'true';
          textEl.classList.add('editing');
          textEl.focus();
          btn.style.color = 'var(--primary)';
        }
      });
    });
  },

  _escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML.replace(/\n/g, '<br>');
  },

  // ===== 脚本库页初始化 =====
  _initLibrary() {
    const container = document.getElementById('libraryGrid');
    const searchInput = document.getElementById('librarySearch');
    const sortBtn = document.getElementById('librarySort');

    if (!container) return;

    const render = (filter) => {
      const scripts = ScriptLibrary.getAll(filter);
      this._renderLibraryCards(scripts, container);
    };

    render();

    if (searchInput) {
      let searchTimer;
      searchInput.addEventListener('input', () => {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(() => {
          render({ query: searchInput.value.trim() });
        }, 200);
      });
    }

    if (sortBtn) {
      sortBtn.addEventListener('click', () => {
        render();
        this.showToast('已按最近保存排序');
      });
    }
  },

  _renderLibraryCards(scripts, container) {
    if (scripts.length === 0) {
      container.innerHTML = `
        <div class="empty-state" onclick="App.navigate('workbench')" style="grid-column:1/-1;">
          <div class="empty-state__icon">
            <span class="material-symbols-outlined" style="font-size:32px;">add</span>
          </div>
          <h3 class="h2" style="margin-bottom:0.5rem;">还没有保存的脚本</h3>
          <p class="body-md" style="color:var(--text-secondary);max-width:240px;">前往工作台生成第一个高转化脚本吧</p>
        </div>
      `;
      return;
    }

    container.innerHTML = scripts.map(script => {
      const categoryLabel = {
        'oral': '口播类', 'product': '产品展示', 'drama': '剧情演绎',
        'cta': '高压转化', 'storytelling': '故事营销', 'educational': '知识科普'
      }[script.category] || '脚本';

      return `
        <div class="card card--script fade-in">
          <div class="flex justify-between items-start">
            <div>
              <div class="flex items-center" style="gap:0.5rem;margin-bottom:0.25rem;">
                <span class="tag">${categoryLabel}</span>
                <span class="label-sm" style="color:var(--text-tertiary);">${App.formatTime(script.savedAt || script.createdAt)}保存</span>
              </div>
              <h3 class="h2" style="font-size:16px;">${script.productName || '未命名'} · ${script.typeName}</h3>
            </div>
            <div class="flex" style="gap:0.25rem;">
              <button class="btn-ghost btn-copy" data-id="${script.id}" title="复制"><span class="material-symbols-outlined" style="font-size:18px;">content_copy</span></button>
              <button class="btn-ghost btn-lib-edit" data-id="${script.id}" title="编辑"><span class="material-symbols-outlined" style="font-size:18px;">edit_note</span></button>
              <button class="btn-ghost danger btn-lib-delete" data-id="${script.id}" title="删除"><span class="material-symbols-outlined" style="font-size:18px;">delete</span></button>
            </div>
          </div>
          <div class="flex" style="gap:0.75rem;flex:1;">
            <div class="scene-line"></div>
            <p class="script-content" style="display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;">${this._escapeHtml(script.content)}</p>
          </div>
          <div class="flex flex-wrap" style="gap:0.5rem;">
            ${(script.tags || []).map(t => `<span class="tag">${t}</span>`).join('')}
          </div>
        </div>
      `;
    }).join('');

    // 绑定事件
    container.querySelectorAll('.btn-copy').forEach(btn => {
      btn.addEventListener('click', () => {
        const script = ScriptLibrary.getAll().find(s => s.id === btn.dataset.id);
        if (script) {
          navigator.clipboard.writeText(script.content).then(() => {
            App.showToast('已复制到剪贴板', 'success');
          }).catch(() => {
            App.showToast('复制失败，请手动选择文本', 'error');
          });
        }
      });
    });

    container.querySelectorAll('.btn-lib-edit').forEach(btn => {
      btn.addEventListener('click', () => {
        const script = ScriptLibrary.getAll().find(s => s.id === btn.dataset.id);
        if (!script) return;
        const textEl = btn.closest('.card').querySelector('.script-content');

        if (textEl.contentEditable === 'true') {
          textEl.contentEditable = 'false';
          textEl.classList.remove('editing');
          script.content = textEl.textContent;
          ScriptLibrary.update(script.id, { content: script.content });
          App.showToast('已保存修改', 'success');
        } else {
          textEl.contentEditable = 'true';
          textEl.classList.add('editing');
          textEl.focus();
        }
      });
    });

    container.querySelectorAll('.btn-lib-delete').forEach(btn => {
      btn.addEventListener('click', () => {
        if (confirm('确定要删除这个脚本吗？此操作不可恢复。')) {
          ScriptLibrary.delete(btn.dataset.id);
          App.showToast('脚本已删除');
          // 重新渲染
          const scripts = ScriptLibrary.getAll();
          App._renderLibraryCards(scripts, container);
        }
      });
    });
  },

  // ===== 设置页初始化 =====
  _initSettings() {
    const form = document.getElementById('settingsForm');
    if (!form) return;

    const settings = AppSettings.get();

    // 填充表单
    const fields = ['email', 'emailjsPublicKey', 'emailUserId', 'emailServiceId', 'emailTemplateId'];
    fields.forEach(f => {
      const el = document.getElementById(f);
      if (el) el.value = settings[f] || '';
    });

    const pushEnabledEl = document.getElementById('pushEnabled');
    if (pushEnabledEl) pushEnabledEl.checked = settings.pushEnabled;

    // 保存按钮
    const saveBtn = document.getElementById('saveSettings');
    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        const updated = {};
        fields.forEach(f => {
          const el = document.getElementById(f);
          if (el) updated[f] = el.value.trim();
        });
        updated.pushEnabled = pushEnabledEl?.checked ?? true;

        AppSettings.save(updated);
        App.showToast('设置已保存', 'success');
      });
    }

    // 测试邮件按钮
    const testBtn = document.getElementById('testEmail');
    if (testBtn) {
      testBtn.addEventListener('click', async () => {
        testBtn.disabled = true;
        testBtn.textContent = '发送中...';
        try {
          // 先保存当前设置
          const current = {};
          fields.forEach(f => {
            const el = document.getElementById(f);
            if (el) current[f] = el.value.trim();
          });
          await AppSettings.sendTestEmail(current);
          App.showToast('测试邮件发送成功！请检查收件箱', 'success');
        } catch (err) {
          App.showToast(err.message, 'error');
        } finally {
          testBtn.disabled = false;
          testBtn.textContent = '发送测试邮件';
        }
      });
    }

    // 立即推送按钮
    const pushNowBtn = document.getElementById('pushNow');
    if (pushNowBtn) {
      pushNowBtn.addEventListener('click', async () => {
        pushNowBtn.disabled = true;
        pushNowBtn.textContent = '推送中...';
        try {
          const sent = await AppSettings.sendDailyPush();
          if (sent) {
            App.showToast('每日推送已发送！', 'success');
          } else {
            App.showToast('今日已推送过，或没有可推送的脚本', 'error');
          }
        } catch (err) {
          App.showToast(err.message, 'error');
        } finally {
          pushNowBtn.disabled = false;
          pushNowBtn.textContent = '立即推送';
        }
      });
    }
  }
};

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => App.init());
