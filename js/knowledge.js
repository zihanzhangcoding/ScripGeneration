// 知识库数据管理
// 存储于 localStorage：Type { name, structure: { template }, cases: [{ id, content }] }

var KB_STORAGE_KEY = 'scriptai_knowledge_v2';

var KnowledgeBase = {

  initIfEmpty: function() {
    if (this.getAllTypes().length === 0) {
      var seed = [
        {
          id: 'kt_seed_1',
          name: '情感共鸣型',
          structure: {
            template: '悬念提问钩子（0-1s）\n福利解释 + 价格对比（1-7s）\n稀缺性强调 + 囤货场景（7-9s）\n赠品 + 送礼属性（9-15s）\n品质 + 家庭场景（15-22s）\n紧迫感促单（22-27s）'
          },
          cases: [
            { id: 'kc_seed_1_1', content: '哎呀，你疯了，买这么多。不是我疯了，是纯净直播间搞活动疯了，平时这个纯净经典豆浆一箱都要五六十了，现在年货节活动，你点头像进直播间看看这啥价啊，过年囤饮品最后一波大福利了，这个价到手这么多箱纯净经典豆浆，还送定制的高端礼袋，送人送礼都有面，只有今天才有的福利，错过真的后悔，到手这么多，全家半年的饮品量都管够了。再也不用频繁囤货，百分之一百东北非转基因大豆，喝着超安心，口感细腻无渣不涩口！升级包装，过节送礼都合适！这个囤货价超划算，错过拍大腿！' },
            { id: 'kc_seed_1_2', content: '两百九十九，我真没看上。幺九九，我偷瞄一眼，可现在到手四大箱，还送过节定制礼袋和红包。算下来还不到这个数，老板都快哭了！纯净高端果味豆浆年货节真的太疯狂了！经典原味、芒果百香果味，都是精选大豆古法磨制，品质好到没话说！无论是自己喝还是过节出门送礼，都是超合适的！别犹豫了，赶紧点进直播间！' }
          ]
        },
        {
          id: 'kt_seed_2',
          name: '价格对比型',
          structure: {
            template: '夸张悬念提问 / 利益钩子（0-2s）\n价格锚定 + 数量展示（2-9s）\n产品价值 + 品质背书（9-13s）\n单瓶 / 单盒价格拆解（13-16s）\n限时活动 + 紧迫感（16-23s）\n直播间引导（23-28s）'
          },
          cases: [
            { id: 'kc_seed_2_1', content: '别再跟我要六折券了，直播间直接给你五八折，一字开头直接到手六大箱，这个价格平时想都不敢想啊！咱们选豆浆就得选原生豆香的，双十一这么囤才叫会过日子。平时这一箱可不便宜啊，这个价格双十一有错过得等一年。现在囤豆浆饮品是真的划算呐，要囤货的来我直播间，速抢，晚了真的拍大腿。' },
            { id: 'kc_seed_2_2', content: '买纯净豆浆就送定制礼袋，2026 马年开运神器来了，年终福利直接拉满！高级印花设计马上有面！纯净高端原味豆浆，精选大豆慢磨萃取，这质地绝了，细腻绵密像云朵。入口丝滑醇厚，每一口都是浓郁的豆香味。高端蓝白包装，马年送礼氛围感直接拉满，拎出去，谁不说一句有品味？快点来直播间抢！' }
          ]
        },
        {
          id: 'kt_seed_3',
          name: '痛点解决型',
          structure: {
            template: '精准痛点直击（0-1s）\n产品推荐 + 包装展示（1-5s）\n核心卖点 + 数据支撑（5-13s）\n口感体验 + 场景适配（13-17s）\n库存提醒 + 即时转化（17-20s）'
          },
          cases: [
            { id: 'kc_seed_3_1', content: '过年上谁家串门不得拎两箱好饮品啊？你们赶紧来抢这个纯净经典豆浆啊，现在真的老合适了，而且还是这种礼袋包装的呢，还都是二百五十毫升大容量的，咱不管是自己喝还是送人都很合适。配料表就只有大豆和净水，什么乱七八糟的都没有，原生植物蛋白高达三点六克，而且天然大豆钙也比普通饮品高很多。豆香特别浓郁，怪不得大人孩子都爱喝呢，一点豆腥味都没有，你看它醇厚丝滑还挂香，库存可不多，刷到还有货的赶紧冲。' },
            { id: 'kc_seed_3_2', content: '想喝这种高钙豆浆的哈，纯净这款臻浓高钙豆浆也来活动了，以前在超市就这一箱就六七十，现在下边这价直接给两整箱一共三十二盒。这款豆浆比普通豆浆多加了 50% 天然大豆钙，蛋白质也比普通豆浆多 39%，质地纯香醇厚。最关键添加维生素 D3，大豆钙更好吸收。不管是孩子长身体，还是长辈日常补给，都特别合适，豆香浓郁又顺滑，大品牌喝着放心，库存不多抓紧冲。' }
          ]
        },
        {
          id: 'kt_seed_4',
          name: '限时薅羊毛型',
          structure: {
            template: '数量反转 / 利益钩子（0-3s）\n价格惊喜 + 库存展示（3-7s）\n产品卖点 + 口感描述（7-13s）\n适用场景 + 价值塑造（13-17s）\n库存告急 + 直播间引导（17-20s）'
          },
          cases: [
            { id: 'kc_seed_4_1', content: '不是一箱，也不是两箱，而是到手整整四大箱，还送过节定制礼袋和红包。经典原味 + 黄桃燕麦各两箱，都是非转基因大豆慢磨制作，口感细腻绵密像抿云朵，果香四溢酸甜度刚好，送亲戚送同事都拿得出手还不心疼。库存告急，想有面儿的宝子赶紧冲直播间，手慢无。' },
            { id: 'kc_seed_4_2', content: '不是十二瓶，不是二十四瓶，而是整整两大箱！四十二瓶纯净原味豆浆，每瓶二百五十毫升大容量，承包家里一个月早餐饮品。回馈粉丝到手只要两位数，单盒比矿泉水还便宜，每百毫升富含天然大豆钙，包邮到家超划算，赶紧来抢！' },
            { id: 'kc_seed_4_3', content: '谁懂啊，纯净低脂豆浆，这价格直接封神，平时单瓶卖四五块，现在二十四瓶一箱居然这么便宜，简直捡到宝了！配料只有大豆和净水，口感丝滑香浓，没有一点豆腥味，低脂无负担，早晚喝都合适。点击下方链接赶紧薅，别等涨价！' },
            { id: 'kc_seed_4_4', content: '快快快，就这款纯净豆浆，你要是买到比它更划算的价格，那就算我输。这款臻浓高钙豆浆，价格比超市临期打折还划算。两箱足足三十二瓶，都是二百五十毫升大瓶装。多加 50% 大豆钙、多 39% 植物蛋白，豆香浓郁丝滑。孩子长身体、长辈日常喝都合适，一瓶营养堪比一斤多海虾钙质，大品牌靠谱，库存不多刷到有货赶紧抢！' },
            { id: 'kc_seed_4_5', content: '哇塞，我居然蹲到了纯净爆珠果味豆浆的大羊毛，好喝又划算！现在到手一箱八瓶，性价比直接拉满！甄选黄桃搭配澳洲燕麦，优质大豆慢磨基底，咬开爆珠果香四溢，每一口都超好喝。库存不多，刷到有货赶紧尝鲜！' }
          ]
        },
        {
          id: 'kt_seed_5',
          name: '剧情植入型',
          structure: {
            template: '生活化悬念提问（0-1s）\n痛点解决 + 福利抛出（1-5s）\n数量 + 价格优势（5-8s）\n营养数据 + 配料亮点（8-13s）\n适用场景 + 限时引导（13-18s）'
          },
          cases: [
            { id: 'kc_seed_5_1', content: '这谁扛得住啊？纯净直播间年货福利直接炸了！福袋狂送小金马手链、大牌护肤品免费抽进店！豆浆这个价到手整整四大箱！升级精装款二百五十毫升大容量，加量不加价，每箱配精美礼袋，过年送礼拎着超有面！直播间整点一分钱秒杀豆浆，新鲜日期现货发，能拍两单别拍一单，手慢直接无！' },
            { id: 'kc_seed_5_2', content: '你疯了，买这么多豆浆当水喝啊？我也不想买啊，可是现在达人专场福利太给力了，日常六七十一箱，现在到手一大波才多少钱？每百毫升植物蛋白拉高到 3.6 克，120 毫克天然大豆钙，一天两瓶，营养比吃好几片三文鱼还实在。活动库存不多，家里有老人小孩的一定要多囤几单。' },
            { id: 'kc_seed_5_3', content: '啥家庭啊，囤这么多纯净豆浆？年底大促真的太便宜了，日常六七十一箱，现在三十多到手整整三十六瓶，单瓶比矿泉水还便宜。低脂配方减少一半脂肪，同时大豆钙拉到 120 毫克，管理期、老人小孩都能喝，豆香醇厚入口回甘。家里常年喝豆浆的，趁便宜赶紧囤两大箱！' }
          ]
        },
        {
          id: 'kt_seed_6',
          name: '机制营销型',
          structure: {
            template: '囤货悬念 / 价格钩子（0-2s）\n单盒低价锚定（2-4s）\n产品质地 + 原料品质（4-11s）\n营养升级 + 数据支撑（11-14s）\n稀缺性 + 即时促单（14-18s）'
          },
          cases: [
            { id: 'kc_seed_6_1', content: '什么？买纯净豆浆居然送恒温暖奶器、便携暖手宝！刚囤完又刷到这福利，真的忍不住尖叫！光这两个实用好物都值回票价！暖奶器随时喝到热乎豆浆，暖手宝小巧便携出门保暖。百来块到手三大箱豆浆加两大赠品，不冲真亏，快来直播间抢！' },
            { id: 'kc_seed_6_2', content: '买二送一，买二送一！为迎双十二终于放福利了，到手够喝一个半月，官方立减后只要一百多，单瓶比矿泉水还便宜。二百五十毫升大容量，植物蛋白营养在线，精选优质大豆原料，配料干净喝着放心。活动刚开场，抓紧冲！' },
            { id: 'kc_seed_6_3', content: '一下子囤这么多纯净果味豆浆，单盒算下来才三块出头！品质不用多说，80% 以上纯大豆慢磨基底，质地浓稠顺滑，口感像刚融化的冰淇淋，豆香超浓郁。营养全新升级，比普通饮品多 35% 植物蛋白，库存说断就断，刷到有货赶紧冲！' }
          ]
        },
        {
          id: 'kt_seed_7',
          name: '反向种草型',
          structure: {
            template: '利益钩子 + 成果展示（0-2s）\n产品包装 + 品牌露出（2-5s）\n优惠政策 + 送礼场景（5-9s）\n价格对比 + 新鲜日期（9-13s）\n营养卖点 + 价值强化（13-17s）\n节日福利 + 引导下单（17-21s）'
          },
          cases: [
            { id: 'kc_seed_7_1', content: '我真就花了这个数抢到了买三送三的纯净豆浆，还是新春限定包装，价格比平时临期还便宜，到手都是一月份新鲜日期。这波大羊毛不抢真后悔！营养升级，一瓶营养相当于一个半大鸡蛋。年货节专属机制，过年走亲访友、居家囤饮品的赶紧抢！' }
          ]
        }
      ];
      this._save(seed);
      return seed;
    }
    return this.getAllTypes();
  },

  getAllTypes: function() {
    try {
      var data = localStorage.getItem(KB_STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  },

  getType: function(id) {
    return this.getAllTypes().find(function(t) { return t.id === id; }) || null;
  },

  saveType: function(type) {
    var types = this.getAllTypes();
    if (type.id) {
      var idx = types.findIndex(function(t) { return t.id === type.id; });
      if (idx >= 0) {
        types[idx] = type;
      } else {
        type.id = 'kt_' + Date.now().toString(36);
        type.structure = type.structure || { template: '' };
        type.cases = type.cases || [];
        types.push(type);
      }
    } else {
      type.id = 'kt_' + Date.now().toString(36);
      type.structure = type.structure || { template: '' };
      type.cases = type.cases || [];
      types.push(type);
    }
    this._save(types);
    return type;
  },

  deleteType: function(id) {
    var types = this.getAllTypes().filter(function(t) { return t.id !== id; });
    this._save(types);
  },

  // 案例 CRUD（案例直接在 Type 层级）
  addCase: function(typeId, content) {
    var types = this.getAllTypes();
    var type = types.find(function(t) { return t.id === typeId; });
    if (!type) return null;
    var caseObj = { id: 'kc_' + Date.now().toString(36), content: content };
    type.cases = type.cases || [];
    type.cases.push(caseObj);
    this._save(types);
    return caseObj;
  },

  updateCase: function(typeId, caseId, content) {
    var types = this.getAllTypes();
    var type = types.find(function(t) { return t.id === typeId; });
    if (!type) return null;
    var c = (type.cases || []).find(function(c) { return c.id === caseId; });
    if (c) { c.content = content; }
    this._save(types);
    return c || null;
  },

  deleteCase: function(typeId, caseId) {
    var types = this.getAllTypes();
    var type = types.find(function(t) { return t.id === typeId; });
    if (!type) return;
    type.cases = (type.cases || []).filter(function(c) { return c.id !== caseId; });
    this._save(types);
  },

  buildPromptContext: function() {
    var types = this.getAllTypes();
    if (types.length === 0) return '';

    var ctx = '\n\n## 知识库参考内容\n';
    ctx += '请严格参照以下脚本类型、结构和案例风格进行创作：\n\n';

    types.forEach(function(type, ti) {
      ctx += '### ' + (ti + 1) + '. ' + type.name + '\n';

      if (type.structure && type.structure.template) {
        ctx += '**参考结构**：\n';
        ctx += '```\n' + type.structure.template + '\n```\n';
      }

      if (type.cases && type.cases.length > 0) {
        ctx += '**优质案例**：\n';
        type.cases.forEach(function(c, ci) {
          ctx += '<案例' + (ci + 1) + '>\n' + c.content + '\n</案例' + (ci + 1) + '>\n';
        });
      }

      ctx += '\n---\n\n';
    });

    return ctx;
  },

  getStats: function() {
    var types = this.getAllTypes();
    var caseCount = 0;
    types.forEach(function(t) {
      caseCount += (t.cases || []).length;
    });
    return { types: types.length, cases: caseCount };
  },

  _save: function(types) {
    localStorage.setItem(KB_STORAGE_KEY, JSON.stringify(types));
  }
};
