// ===== 爆款脚本模板知识库 =====
// 人工录入维护，按脚本类型分类

const SCRIPT_TEMPLATES = {

  // === 口播类 (1分钟以上) ===
  oral: {
    name: '1分钟口播',
    duration: '01:00',
    category: 'oral',
    structures: [
      {
        name: '痛点钩子型',
        template: '停！如果你还在{痛点描述}，那你一定不知道{产品名}。\n\n大多数{品类}的问题在于——{行业痛点}。但{产品名}不一样。\n\n{卖点1}。这不是广告词，这是事实。\n\n{卖点2}，这意味着{用户获益}。\n\n{卖点3}，{使用场景}的时候你就知道有多重要了。\n\n我用了{时间}，说实话，{真实感受}。\n\n如果你{目标人群描述}，这可能是你今年最值得入手的东西。\n\n链接在下方，自己看。'
      },
      {
        name: '数据说服型',
        template: '一个数据告诉你为什么需要{产品名}：\n\n{数据化卖点}。\n\n我知道你可能觉得{常见误解}，但事实是{事实反转}。\n\n{产品名}的{核心卖点}，经过{验证方式}验证，{效果数据}。\n\n而且{附加卖点}，这在同价位里几乎是独一份。\n\n{目标人群}的朋友，别再{错误做法}了。\n\n点击下方链接，用数据做决定。'
      },
      {
        name: '身份认同型',
        template: '如果你是一个{目标人群标签}，这条视频就是为你准备的。\n\n我们花了{研发时间}，只解决一个问题：{核心痛点}。\n\n{产品名}做到了三件事：\n第一，{卖点1}。\n第二，{卖点2}。\n第三，{卖点3}。\n\n为什么我这么笃定？因为{信任背书}。\n\n{价格}的价格，换来的是{价值总结}。\n\n懂的人已经在下单了。'
      }
    ]
  },

  // === 产品展示类 (15-25秒) ===
  product_short: {
    name: '15秒产品展示',
    duration: '00:15',
    category: 'product',
    structures: [
      {
        name: '快速种草型',
        template: '{产品名}——{一句话卖点}。\n\n{视觉描述}，{功能亮点}。\n\n{价格}，{行动号召}。'
      },
      {
        name: '视觉冲击型',
        template: '看这个{产品细节}，{质感描述}。\n\n{产品名}把{品类}做到了一种境界——{核心卖点}。\n\n{使用效果}。\n\n#{标签} #{标签}'
      }
    ]
  },

  product_medium: {
    name: '25秒产品展示',
    duration: '00:25',
    category: 'product',
    structures: [
      {
        name: '对比突出型',
        template: '普通{品类}：{普通缺点}。\n{产品名}：{差异化卖点}。\n\n这不是换个包装那么简单。\n\n{产品名}从{研发角度}重新设计，{技术亮点}。\n\n结果就是——{效果对比}。\n\n{价格}，{购买引导}。'
      },
      {
        name: '开箱体验型',
        template: '今天开箱{产品名}，说实话{预期}，但{实际感受}。\n\n第一眼：{外观印象}。\n第二感：{使用感受}。\n第三秒：{惊喜点}。\n\n{核心卖点一句话}。\n\n链接在评论区，自己感受一下。'
      }
    ]
  },

  // === 剧情演绎类 (4-6类细分) ===
  drama_pain_reverse: {
    name: '剧情A·痛点反转',
    duration: '00:45',
    category: 'drama',
    structures: [
      {
        name: '日常痛点→反转',
        template: '(场景：{场景描述})\n\n人物A（{角色设定}）：{痛点台词}\n\n人物B递出{产品名}："{解决方案台词}"\n\n（镜头切换到使用效果）\n\n旁白：{痛点总结}？{产品名}，{核心卖点}。\n\n{价格}起，链接在下方。'
      }
    ]
  },

  drama_compare: {
    name: '剧情B·对比冲突',
    duration: '00:40',
    category: 'drama',
    structures: [
      {
        name: '前后对比型',
        template: '(分屏画面：左-使用前 / 右-使用后)\n\n人物："{对比台词}"\n\n（镜头推进产品细节）\n\n字幕：{核心数据}。\n\n画外音：{产品名}——{slogan}。\n\n#{标签}'
      }
    ]
  },

  drama_scene: {
    name: '剧情C·场景共鸣',
    duration: '00:50',
    category: 'drama',
    structures: [
      {
        name: '生活场景型',
        template: '(场景：{生活场景描述})\n\n人物独白："{内心台词}"\n\n（镜头缓慢推进产品）\n\n文字浮现：{关键卖点逐条展示}\n\n结尾：{产品名}。{slogan}。'
      }
    ]
  },

  drama_suspense: {
    name: '剧情D·悬念揭秘',
    duration: '00:35',
    category: 'drama',
    structures: [
      {
        name: '悬念钩子型',
        template: '(黑屏字幕："{悬念问题}")\n\n（画面渐亮）\n\n旁白：答案可能和你想的不一样。\n\n{产品名}的秘密在于——{核心卖点}。\n\n{数据支撑}。\n\n现在你知道了。'
      }
    ]
  },

  // === 其他高转化类型 ===
  high_tension_cta: {
    name: '高压转化词',
    duration: '00:10',
    category: 'cta',
    structures: [
      {
        name: '紧迫感驱动',
        template: '{目标人群}注意了！\n\n{产品名}的{核心卖点}正在改变{行业/品类}的游戏规则。\n\n{限时/限量信息}，{价格}。\n\n现在点击下方链接👇'
      },
      {
        name: '社会证明型',
        template: '已经有{社会证明数据}的{目标人群}选择了{产品名}。\n\n原因很简单：{核心卖点}。\n\n{价格}就能{价值总结}。\n\n#爆款 #推荐'
      }
    ]
  },

  storytelling_hook: {
    name: '故事性钩子',
    duration: '00:20',
    category: 'storytelling',
    structures: [
      {
        name: '创始人故事型',
        template: '我曾经{失败经历}，直到我发现{洞察}。\n\n于是我们做了{产品名}。\n\n{核心卖点}，{差异化}。\n\n{价格}，不为赚钱，只为{使命/愿景}。'
      },
      {
        name: '用户故事型',
        template: '有个{目标人群}跟我说："{用户原话型痛点}"\n\n我给他推荐了{产品名}。\n\n{时间}后，他告诉我："{用户反馈}"\n\n{产品名}——{slogan}。'
      }
    ]
  },

  educational: {
    name: '教育类解说',
    duration: '01:30',
    category: 'educational',
    structures: [
      {
        name: '知识科普型',
        template: '为什么{行业常见问题}？\n\n很多人不知道，其实{专业知识}。\n\n{产品名}就是基于这个原理——{技术原理简释}。\n\n具体来说：\n① {卖点1的技术解读}\n② {卖点2的技术解读}\n③ {卖点3的技术解读}\n\n简单说就是：{一句话通俗总结}。\n\n{价格}链接在下方，聪明人已经在用了。'
      }
    ]
  }
};

// 所有脚本类型列表（生成时遍历）
const ALL_SCRIPT_TYPES = [
  'oral',
  'product_short',
  'product_medium',
  'drama_pain_reverse',
  'drama_compare',
  'drama_scene',
  'drama_suspense',
  'high_tension_cta',
  'storytelling_hook',
  'educational'
];

// 脚本类型的元信息
const SCRIPT_TYPE_META = {};
Object.keys(SCRIPT_TEMPLATES).forEach(key => {
  SCRIPT_TYPE_META[key] = {
    name: SCRIPT_TEMPLATES[key].name,
    duration: SCRIPT_TEMPLATES[key].duration,
    category: SCRIPT_TEMPLATES[key].category
  };
});
