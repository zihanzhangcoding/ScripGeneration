// ===== 豆包 API 集成模块 =====
// 调用火山方舟 Doubao API 生成带货脚本

const DoubaoAPI = {
  apiKey: '63736c9b-9daf-484c-88de-fab4bfadc843',
  endpoint: 'https://ark.cn-beijing.volces.com/api/v3/chat/completions',
  model: 'doubao-seed-2-0-pro-260215',

  async generateScripts(product) {
    const systemPrompt = this._buildSystemPrompt();
    const userPrompt = this._buildUserPrompt(product);

    const response = await fetch(this.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({
        model: this.model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.85,
        max_tokens: 8000,
        top_p: 0.9
      })
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '未知错误');
      throw new Error(`API 请求失败 (${response.status}): ${errText}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error('API 返回内容为空');
    }

    return this._parseResponse(content, product);
  },

  _buildSystemPrompt() {
    var prompt = [
      '你是一个专业的抖音电商带货脚本撰写专家。',
      '',
      '## 核心任务',
      '根据用户提供的产品信息，为下方「知识库」中的【每一个】脚本类型各生成一条完整的带货脚本。不要遗漏任何类型。',
      '',
      '## 脚本要求',
      '- 抖音带货风格：口语化、有节奏感、善用钩子',
      '- 严格参照每个类型下的「参考结构」框架来组织文案',
      '- 学习「优质案例」的语感、节奏和话术风格',
      '- 将用户产品的名称、卖点、价格、目标受众自然融入每条脚本',
      '- 每个类型的脚本有明显差异化，不能雷同',
      '- 剧情类脚本使用场景描述格式：(场景：xxx) 人物：xxx 旁白：xxx'
    ].join('\n');

    // 注入知识库上下文（有则用，无则给默认类型定义）
    var hasKbCtx = false;
    if (typeof KnowledgeBase !== 'undefined') {
      var kbCtx = KnowledgeBase.buildPromptContext();
      if (kbCtx) {
        prompt += kbCtx;
        hasKbCtx = true;
      }
    }
    if (!hasKbCtx) {
      prompt += this._defaultTypeDefinitions();
    }

    prompt += '\n' + [
      '',
      '## 输出格式（严格JSON，不要任何其他文字）',
      '',
      '```json',
      '{',
      '  "scripts": [',
      '    {',
      '      "typeName": "知识库中的类型名称",',
      '      "typeKey": "知识库中的类型ID",',
      '      "content": "完整脚本内容，用\\n表示换行"',
      '    }',
      '  ]',
      '}',
      '```',
      '',
      '重要：为知识库中的每一个脚本类型都生成一条脚本，typeName和typeKey必须与知识库中保持一致。'
    ].join('\n');

    return prompt;
  },

  _defaultTypeDefinitions() {
    return [
      '',
      '## 内置脚本类型参考',
      '你必须覆盖以下类型（每种类型一个脚本）：',
      '',
      '1. **情感共鸣型**（id: kt_seed_1）：悬念提问钩子→福利解释→稀缺强调→赠品送礼→品质家庭场景→紧迫促单',
      '2. **价格对比型**（id: kt_seed_2）：夸张悬念→价格锚定→品质背书→单价拆解→限时紧迫→直播间引导',
      '3. **痛点解决型**（id: kt_seed_3）：痛点直击→产品推荐→数据支撑→口感场景→库存即时转化',
      '4. **限时薅羊毛型**（id: kt_seed_4）：数量反转→价格惊喜→卖点口感→场景价值→库存告急→引导',
      '5. **剧情植入型**（id: kt_seed_5）：生活悬念→痛点福利→数量价格→营养配料→场景限时引导',
      '6. **机制营销型**（id: kt_seed_6）：囤货悬念→单盒低价锚定→质地原料→营养数据→稀缺促单',
      '7. **反向种草型**（id: kt_seed_7）：利益成果→包装品牌→优惠送礼→价格日期→营养价值→节日引导'
    ].join('\n');
  },

  _buildUserPrompt(product) {
    return [
      '请为以下产品生成抖音带货爆款脚本：',
      '',
      '产品名称：' + (product.name || '未指定'),
      '价格：' + (product.price || '未指定'),
      '核心卖点：' + (product.sellingPoints || '未指定'),
      '目标受众：' + (product.targetAudience || '未指定'),
      '产品品类：' + (product.category || '未指定'),
      '',
      '请为知识库中的每一个脚本类型生成一条完整的带货脚本，严格按照JSON格式返回。'
    ].join('\n');
  },

  _parseResponse(content, product) {
    var jsonStr = content.trim();

    var jsonMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1].trim();
    }

    var parsed;
    try {
      parsed = JSON.parse(jsonStr);
    } catch (e) {
      try {
        if (!jsonStr.startsWith('{')) jsonStr = '{' + jsonStr + '}';
        jsonStr = jsonStr.replace(/,(\s*[}\]])/g, '$1');
        parsed = JSON.parse(jsonStr);
      } catch (e2) {
        throw new Error('无法解析API返回的脚本数据，请重试');
      }
    }

    var scripts = parsed.scripts || parsed.data || [];
    if (!Array.isArray(scripts) || scripts.length === 0) {
      throw new Error('API返回的脚本列表为空');
    }

    var self = this;
    return scripts.map(function(s, i) {
      var content = s.content || s.脚本内容 || '';
      content = content.replace(/\\n/g, '\n');
      var typeKey = s.typeKey || self._guessTypeKey(s.typeName || s.type || '');
      var typeName = s.typeName || s.type || '脚本';

      return {
        id: 'api_' + Date.now().toString(36) + '_' + i,
        productId: product.id || '',
        productName: product.name || '',
        type: typeKey,
        typeName: typeName,
        duration: s.duration || '00:30',
        category: s.category || self._guessCategory(typeKey, typeName),
        structureName: 'AI生成',
        content: content,
        tags: self._generateTags(product, typeKey, typeName),
        createdAt: Date.now(),
        source: 'api'
      };
    });
  },

  _guessTypeKey(typeName) {
    var map = {
      '口播': 'oral', '1分钟': 'oral',
      '产品展示': 'product_short', '15秒': 'product_short', '25秒': 'product_medium',
      '痛点反转': 'drama_pain_reverse', '剧情A': 'drama_pain_reverse',
      '对比冲突': 'drama_compare', '剧情B': 'drama_compare',
      '场景共鸣': 'drama_scene', '剧情C': 'drama_scene',
      '高压转化': 'high_tension_cta', '转化': 'high_tension_cta',
      '故事': 'storytelling_hook', '故事性': 'storytelling_hook'
    };
    for (var key in map) {
      if (typeName.includes(key)) return map[key];
    }
    return 'oral';
  },

  _guessCategory(typeKey, typeName) {
    if (typeKey.indexOf('drama') === 0) return 'drama';
    if (typeKey === 'product_short' || typeKey === 'product_medium') return 'product';
    if (typeKey === 'high_tension_cta') return 'cta';
    if (typeKey === 'storytelling_hook') return 'storytelling';
    if (typeKey === 'educational') return 'educational';
    // KB 类型：从名称推断
    if (typeKey.indexOf('kt_') === 0 && typeName) {
      if (typeName.indexOf('剧情') >= 0) return 'drama';
      if (typeName.indexOf('展示') >= 0 || typeName.indexOf('快节奏') >= 0) return 'product';
    }
    return 'oral';
  },

  _generateTags(product, typeKey, typeName) {
    var tagMap = {
      oral: ['口播', '推荐', '深度种草'],
      product_short: ['好物推荐', '种草', '快节奏'],
      product_medium: ['开箱', '对比测评', '种草'],
      drama_pain_reverse: ['剧情', '痛点', '反转'],
      drama_compare: ['剧情', '对比', '效果'],
      drama_scene: ['剧情', '共鸣', '生活'],
      high_tension_cta: ['限时', '转化', '福利'],
      storytelling_hook: ['故事', '真实分享', '走心'],
      educational: ['科普', '干货', '涨知识']
    };
    var base = tagMap[typeKey] || ['带货', '爆款', '推荐'];
    var productTag = product.category || '好物';
    var all = [productTag].concat(base);
    var seen = {};
    return all.filter(function(t) {
      if (seen[t]) return false;
      seen[t] = true;
      return true;
    }).slice(0, 4);
  }
};
