// ===== 脚本生成引擎 =====
// 核心逻辑：模板填充 + AI仿写随机化 + 同质化规避

const SCRIPT_HISTORY_KEY = 'scriptai_generation_history';

const ScriptGenerator = {

  // 主入口：为指定产品生成7-10类爆款脚本
  generate(product) {
    if (!product || !product.name) {
      throw new Error('请先填写产品信息');
    }

    const usedStructures = this._getHistory(product.id);
    const results = [];
    const types = this._shuffleArray([...ALL_SCRIPT_TYPES]);

    // 生成7-10个（实际尽量覆盖所有类型）
    const count = Math.min(types.length, 8 + Math.floor(Math.random() * 3)); // 8-10

    for (let i = 0; i < count; i++) {
      const typeKey = types[i];
      const typeDef = SCRIPT_TEMPLATES[typeKey];
      if (!typeDef) continue;

      // 选一个未被该产品用过的结构，如果都用过则重新开始
      const structure = this._pickStructure(typeDef, usedStructures, typeKey);
      const content = this._fillTemplate(structure.template, product, typeKey);

      const script = {
        id: 's_' + Date.now().toString(36) + '_' + i,
        productId: product.id,
        productName: product.name,
        type: typeKey,
        typeName: typeDef.name,
        duration: typeDef.duration,
        category: typeDef.category,
        structureName: structure.name,
        content: content,
        tags: this._generateTags(product, typeKey),
        createdAt: Date.now()
      };

      results.push(script);

      // 记录已使用的结构
      if (!usedStructures[typeKey]) usedStructures[typeKey] = [];
      usedStructures[typeKey].push(structure.name);
    }

    // 保存生成历史
    this._saveHistory(product.id, usedStructures);

    return results;
  },

  // 重新生成单个脚本
  regenerateOne(product, scriptType, previousContent) {
    const typeDef = SCRIPT_TEMPLATES[scriptType];
    if (!typeDef) return null;

    const usedStructures = this._getHistory(product.id);
    const structure = this._pickStructure(typeDef, usedStructures, scriptType);
    let content = this._fillTemplate(structure.template, product, scriptType);

    // 确保不与之前内容相同
    let attempts = 0;
    while (content === previousContent && attempts < 5) {
      const altStructure = this._pickStructure(typeDef, usedStructures, scriptType);
      content = this._fillTemplate(altStructure.template, product, scriptType);
      attempts++;
    }

    if (!usedStructures[scriptType]) usedStructures[scriptType] = [];
    usedStructures[scriptType].push(structure.name);
    this._saveHistory(product.id, usedStructures);

    return {
      id: 's_' + Date.now().toString(36),
      productId: product.id,
      productName: product.name,
      type: scriptType,
      typeName: typeDef.name,
      duration: typeDef.duration,
      category: typeDef.category,
      structureName: structure.name,
      content: content,
      tags: this._generateTags(product, scriptType),
      createdAt: Date.now()
    };
  },

  // 模板填充
  _fillTemplate(template, product, typeKey) {
    const price = product.price || '惊喜价';
    const name = product.name || '这款产品';
    const sellingPoints = this._parseSellingPoints(product.sellingPoints);
    const targetAudience = product.targetAudience || '追求品质的你';
    const style = product.style || '高转化';
    const category = product.category || '好物';

    let result = template;

    // 构建替换映射
    const replacements = {
      '{产品名}': name,
      '{价格}': price,
      '{时间}': sellingPoints.time || '两周',
      '{目标人群}': targetAudience,
      '{目标人群描述}': targetAudience,
      '{目标人群标签}': targetAudience,
      '{品类}': category,
      '{痛点描述}': sellingPoints.painPoint || '还在用传统方式解决这个问题',
      '{行业痛点}': sellingPoints.industryPain || '市面上大多数产品只注重表面，不解决根本问题',
      '{卖点1}': sellingPoints.point1 || '卓越的品质与设计',
      '{卖点2}': sellingPoints.point2 || '超乎想象的使用体验',
      '{卖点3}': sellingPoints.point3 || '经得起时间考验的耐用性',
      '{核心卖点}': sellingPoints.core || '重新定义了品类的标准',
      '{一句话卖点}': sellingPoints.oneLiner || '用了就回不去的品质好物',
      '{核心卖点一句话}': sellingPoints.oneLiner || '用了就回不去的品质好物',
      '{用户获益}': sellingPoints.benefit || '省时省心，效果立竿见影',
      '{使用场景}': sellingPoints.scene || '日常使用中',
      '{真实感受}': sellingPoints.feeling || '确实比之前用过的好太多了',
      '{数据化卖点}': sellingPoints.dataPoint || '好评率高达98%，复购率是行业平均的3倍',
      '{常见误解}': sellingPoints.misconception || '价格贵的就是好的',
      '{事实反转}': sellingPoints.truth || '真正的好产品是看效果而非价格',
      '{验证方式}': sellingPoints.validation || '300位真实用户28天实测',
      '{效果数据}': sellingPoints.effectData || '满意率达到97.6%',
      '{附加卖点}': sellingPoints.extra || '售后无忧，30天无理由退换',
      '{错误做法}': sellingPoints.wrongWay || '花冤枉钱买不实用的替代品',
      '{研发时间}': sellingPoints.rdTime || '18个月',
      '{核心痛点}': sellingPoints.corePain || '产品效果与宣传不符',
      '{信任背书}': sellingPoints.trust || '我们自己的团队每天都在用',
      '{价值总结}': sellingPoints.value || '一次投入，长期受益的品质升级',
      '{视觉描述}': sellingPoints.visual || '极简设计，放在哪里都是一件艺术品',
      '{功能亮点}': sellingPoints.feature || '一键操作，不需要任何学习成本',
      '{行动号召}': sellingPoints.cta || '赶紧点击下方链接，这价格不会持续太久',
      '{产品细节}': sellingPoints.detail || '这做工，这材质',
      '{质感描述}': sellingPoints.texture || '拿在手里的那一刻你就懂了',
      '{使用效果}': sellingPoints.effect || '用了一次就再也回不去了',
      '{标签}': this._randomTag(),
      '{普通缺点}': sellingPoints.competitorWeakness || '用几次就坏了，或者效果微乎其微',
      '{差异化卖点}': sellingPoints.differentiation || '从根源上解决了这个问题',
      '{研发角度}': sellingPoints.rdAngle || '底层技术',
      '{技术亮点}': sellingPoints.techHighlight || '专利技术',
      '{效果对比}': sellingPoints.comparison || '差距一目了然',
      '{购买引导}': sellingPoints.purchaseGuide || '点击下方链接，自己看看评价',
      '{预期}': sellingPoints.expectation || '没有抱太大期望',
      '{实际感受}': sellingPoints.actualFeeling || '打开后确实被惊艳到了',
      '{外观印象}': sellingPoints.appearance || '包装质感非常好',
      '{使用感受}': sellingPoints.usageFeel || '手感扎实，细节到位',
      '{惊喜点}': sellingPoints.surprise || '居然还有这个隐藏功能',
      '{场景描述}': this._randomScene(),
      '{角色设定}': this._randomCharacter(),
      '{痛点台词}': this._randomPainLine(product),
      '{解决方案台词}': this._randomSolutionLine(product),
      '{痛点总结}': sellingPoints.painSummary || '每天都要面对这个问题',
      '{slogan}': sellingPoints.slogan || '品质生活，触手可及',
      '{对比台词}': '用了才知道差距有多大。',
      '{核心数据}': sellingPoints.coreData || '好评率98% · 复购率85%',
      '{生活场景描述}': this._randomLifeScene(),
      '{内心台词}': this._randomInnerLine(product),
      '{关键卖点逐条展示}': `✨ ${sellingPoints.point1 || '顶级品质'}\n✨ ${sellingPoints.point2 || '极致体验'}\n✨ ${sellingPoints.point3 || '持久耐用'}`,
      '{悬念问题}': this._randomSuspense(product),
      '{数据支撑}': sellingPoints.dataSupport || '超过50,000名用户的实际使用数据证明了这一点',
      '{行业/品类}': category,
      '{限时/限量信息}': '限时特惠',
      '{社会证明数据}': sellingPoints.socialProof || '50,000+',
      '{失败经历}': this._randomFailure(),
      '{洞察}': sellingPoints.insight || '真正的问题不在表面，而在于底层逻辑',
      '{使命/愿景}': sellingPoints.mission || '让每个人都能享受高品质的体验',
      '{差异化}': sellingPoints.differentiation || '和市面上所有同类产品都不一样',
      '{用户原话型痛点}': this._randomUserQuote(product),
      '{用户反馈}': sellingPoints.userFeedback || '这是我这几年买过最值的东西，后悔没早点知道',
      '{行业常见问题}': sellingPoints.industryQuestion || '为什么护肤品越用皮肤越差',
      '{专业知识}': sellingPoints.expertKnowledge || '皮肤屏障的健康才是护肤的根基',
      '{技术原理简释}': sellingPoints.techBrief || '通过生物活性肽技术修复皮肤屏障',
      '{卖点1的技术解读}': sellingPoints.tech1 || '三重分子量透明质酸，分层渗透补水',
      '{卖点2的技术解读}': sellingPoints.tech2 || '专利屏障修复因子，28天重建健康角质层',
      '{卖点3的技术解读}': sellingPoints.tech3 || '抗氧化复合物，抵御环境自由基伤害',
      '{一句话通俗总结}': sellingPoints.plainSummary || '让皮肤从底层恢复健康，而不是表面遮盖问题',
    };

    // 执行替换
    for (const [key, value] of Object.entries(replacements)) {
      // 支持 {产品名} 和可能的变体
      result = result.split(key).join(value);
    }

    // 清理未替换的占位符
    result = result.replace(/\{[^}]+\}/g, (match) => {
      // 尝试用产品名或通用词替换
      if (match.includes('卖点')) return sellingPoints.core || '卓越品质';
      if (match.includes('产品')) return name;
      if (match.includes('人群') || match.includes('受众')) return targetAudience;
      if (match.includes('价格')) return price;
      if (match.includes('标签')) return this._randomTag();
      return '';
    });

    return result.trim();
  },

  // 解析卖点文本为结构化数据
  _parseSellingPoints(text) {
    if (!text || !text.trim()) return {};
    const parts = text.split(/[,，、\n]/).map(s => s.trim()).filter(Boolean);
    return {
      point1: parts[0] || '',
      point2: parts[1] || '',
      point3: parts[2] || '',
      core: parts[0] || '',
      oneLiner: parts[0] || '',
    };
  },

  // 选一个未用过的结构模板
  _pickStructure(typeDef, history, typeKey) {
    const structures = typeDef.structures;
    const usedNames = history[typeKey] || [];

    // 优先选没用过的
    const fresh = structures.filter(s => !usedNames.includes(s.name));
    if (fresh.length > 0) {
      return fresh[Math.floor(Math.random() * fresh.length)];
    }

    // 都用过了，清空历史重新来
    history[typeKey] = [];
    return structures[Math.floor(Math.random() * structures.length)];
  },

  // 生成随机标签
  _generateTags(product, typeKey) {
    const tagPools = {
      oral: ['口播', '推荐', '测评'],
      product: ['好物推荐', '开箱', '种草'],
      drama: ['剧情', '反转', '日常'],
      cta: ['限时', '福利', '必入'],
      storytelling: ['故事', '真实分享', '心得'],
      educational: ['科普', '干货', '涨知识']
    };

    const categoryTags = tagPools[SCRIPT_TEMPLATES[typeKey]?.category] || ['推荐'];
    const productTag = product.category || '好物';
    const styleTag = product.style || '';

    const tags = [productTag, ...categoryTags];
    if (styleTag) tags.push(styleTag);
    return [...new Set(tags)].slice(0, 4);
  },

  _randomTag() {
    const tags = ['好物推荐', '抖音爆款', '种草', '必入', '生活好物', '品质生活', '性价比', '真香'];
    return tags[Math.floor(Math.random() * tags.length)];
  },

  _randomScene() {
    const scenes = ['客厅 - 下午', '办公室 - 午休', '卧室 - 清晨', '工作室 - 夜晚', '咖啡厅 - 午后', '户外 - 黄昏'];
    return scenes[Math.floor(Math.random() * scenes.length)];
  },

  _randomCharacter() {
    const chars = ['忙碌的上班族', '精打细算的宝妈', '追求品质的年轻人', '资深好物达人', '谨慎的消费者'];
    return chars[Math.floor(Math.random() * chars.length)];
  },

  _randomPainLine(product) {
    const lines = [
      `又来了，${product.category || '这个东西'}又让我失望了。`,
      `我真的受够了${product.category || '这种情况'}！`,
      `为什么找个靠谱的${product.category || '产品'}这么难？`,
      `你说我花了这么多钱，怎么还是这样？`
    ];
    return lines[Math.floor(Math.random() * lines.length)];
  },

  _randomSolutionLine(product) {
    const name = product.name || '这个';
    const lines = [
      `你试试${name}，我已经用了两周了。`,
      `早就该换${name}了，你看这个效果。`,
      `${name}了解一下？我保证你用了就回不去。`
    ];
    return lines[Math.floor(Math.random() * lines.length)];
  },

  _randomLifeScene() {
    const scenes = ['早上匆忙出门的上班族', '深夜还在加班的创业者', '周末在家收拾的精致妈妈', '正在为约会准备的年轻人'];
    return scenes[Math.floor(Math.random() * scenes.length)];
  },

  _randomInnerLine(product) {
    const name = product.name || '这个东西';
    const lines = [
      `每天都是这样，我真的累了。直到发现了${name}。`,
      `以前我觉得${product.category || '这类产品'}都差不多，直到遇到了${name}。`,
      `这是我这个月最明智的决定。`
    ];
    return lines[Math.floor(Math.random() * lines.length)];
  },

  _randomSuspense(product) {
    const questions = [
      `为什么有的人${product.category || '护肤'}效果这么好？`,
      `${product.name || '它'}到底有什么秘密？`,
      `你确定你用的${product.category || '产品'}真的有效吗？`
    ];
    return questions[Math.floor(Math.random() * questions.length)];
  },

  _randomFailure() {
    const failures = [
      '花了三年时间试遍了市面上所有的产品，每次都是失望',
      '连续创业两次都失败了，直到我发现了这个市场空白',
      '在行业里做了十年，看够了各种以次充好'
    ];
    return failures[Math.floor(Math.random() * failures.length)];
  },

  _randomUserQuote(product) {
    const quotes = [
      `我买过不下20款${product.category || '产品'}，没一个能打的。`,
      `${product.category || '这东西'}到底有没有真正好用的？我都快放弃了。`,
      `每次看到广告都很心动，买回来全是智商税。`
    ];
    return quotes[Math.floor(Math.random() * quotes.length)];
  },

  // 获取/保存生成历史（用于同质化规避）
  _getHistory(productId) {
    try {
      const data = localStorage.getItem(SCRIPT_HISTORY_KEY);
      const all = data ? JSON.parse(data) : {};
      return all[productId] || {};
    } catch (e) {
      return {};
    }
  },

  _saveHistory(productId, history) {
    try {
      const data = localStorage.getItem(SCRIPT_HISTORY_KEY);
      const all = data ? JSON.parse(data) : {};
      all[productId] = history;
      // 只保留最近20个产品的历史
      const keys = Object.keys(all);
      if (keys.length > 20) {
        keys.slice(0, keys.length - 20).forEach(k => delete all[k]);
      }
      localStorage.setItem(SCRIPT_HISTORY_KEY, JSON.stringify(all));
    } catch (e) {
      // localStorage 可能满了，忽略
    }
  },

  _shuffleArray(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
};
