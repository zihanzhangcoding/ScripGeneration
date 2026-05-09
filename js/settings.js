// ===== 设置 & 邮件推送模块 =====

const SETTINGS_STORAGE_KEY = 'scriptai_settings';
const PUSH_LOG_KEY = 'scriptai_push_log';

const AppSettings = {
  // 默认设置
  defaults: {
    email: '',
    emailServiceId: 'service_default',
    emailTemplateId: 'template_default',
    emailUserId: '',
    pushEnabled: true,
    pushTime: '09:30',
    emailjsPublicKey: ''
  },

  // 获取设置
  get() {
    try {
      const data = localStorage.getItem(SETTINGS_STORAGE_KEY);
      return data ? { ...this.defaults, ...JSON.parse(data) } : { ...this.defaults };
    } catch (e) {
      return { ...this.defaults };
    }
  },

  // 保存设置
  save(settings) {
    const current = this.get();
    const updated = { ...current, ...settings };
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(updated));
    return updated;
  },

  // 发送测试邮件
  async sendTestEmail(settings) {
    const s = settings || this.get();

    if (!s.email || !s.emailUserId || !s.emailjsPublicKey) {
      throw new Error('请先配置邮箱、EmailJS Public Key 和 User ID');
    }

    // 初始化 EmailJS（如果已加载）
    if (typeof emailjs !== 'undefined') {
      emailjs.init(s.emailjsPublicKey);

      const templateParams = {
        to_email: s.email,
        subject: 'SCRIPT_AI - 测试邮件',
        message: '这是一封来自 SCRIPT_AI 的测试邮件。如果你收到此邮件，说明推送配置成功！',
        date: new Date().toLocaleDateString('zh-CN'),
        script_content: '【1分钟口播】\n这是一个测试脚本内容...\n\n【15秒产品展示】\n这是另一个测试脚本...'
      };

      try {
        await emailjs.send(s.emailServiceId, s.emailTemplateId, templateParams);
        return true;
      } catch (err) {
        throw new Error('邮件发送失败：' + (err.message || '未知错误'));
      }
    } else {
      throw new Error('EmailJS 库未加载，请检查网络连接');
    }
  },

  // 发送每日推送
  async sendDailyPush() {
    const settings = this.get();
    if (!settings.pushEnabled || !settings.email) return false;

    const today = new Date().toDateString();
    const log = this._getPushLog();

    // 检查今天是否已推送
    if (log.lastPushDate === today) {
      console.log('今日已推送过，跳过');
      return false;
    }

    // 获取今日爆款脚本（每个类型随机选一条，或生成示例）
    const scripts = this._getDailyScripts();

    if (scripts.length === 0) {
      console.log('没有可推送的脚本');
      return false;
    }

    if (typeof emailjs !== 'undefined' && settings.emailjsPublicKey) {
      emailjs.init(settings.emailjsPublicKey);

      const scriptContent = scripts.map(s =>
        `【${s.typeName}】(${s.duration})\n${s.content}\n`
      ).join('\n---\n\n');

      const templateParams = {
        to_email: settings.email,
        subject: `SCRIPT_AI 每日爆款脚本推送 - ${new Date().toLocaleDateString('zh-CN')}`,
        message: '以下是你今日的爆款脚本推送，祝创作顺利！',
        date: new Date().toLocaleDateString('zh-CN'),
        script_content: scriptContent
      };

      try {
        await emailjs.send(settings.emailServiceId, settings.emailTemplateId, templateParams);
        this._setPushLog({ lastPushDate: today, lastPushTime: Date.now() });
        return true;
      } catch (err) {
        console.error('邮件推送失败:', err);
        return false;
      }
    }
    return false;
  },

  // 检查是否应该推送（登录时检查）
  checkAndPush() {
    const settings = this.get();
    if (!settings.pushEnabled) return;

    const log = this._getPushLog();
    const today = new Date().toDateString();

    if (log.lastPushDate === today) return;

    // 检查当前时间是否过了推送时间
    const now = new Date();
    const [h, m] = (settings.pushTime || '09:30').split(':').map(Number);
    const pushTarget = new Date();
    pushTarget.setHours(h, m, 0, 0);

    if (now >= pushTarget) {
      this.sendDailyPush().catch(console.error);
    }
  },

  _getDailyScripts() {
    // 从脚本库取每种类型最近保存的一条
    const library = ScriptLibrary.getAll();
    if (library.length === 0) return [];

    const byType = {};
    library.forEach(s => {
      if (!byType[s.type] || (s.savedAt || s.createdAt) > (byType[s.type].savedAt || byType[s.type].createdAt)) {
        byType[s.type] = s;
      }
    });

    return Object.values(byType).slice(0, 10);
  },

  _getPushLog() {
    try {
      const data = localStorage.getItem(PUSH_LOG_KEY);
      return data ? JSON.parse(data) : {};
    } catch (e) {
      return {};
    }
  },

  _setPushLog(log) {
    localStorage.setItem(PUSH_LOG_KEY, JSON.stringify(log));
  }
};
