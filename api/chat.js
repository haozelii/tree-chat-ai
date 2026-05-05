export default async function handler(req, res) {
  // 允许跨域
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { message, history } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }

  // 树的人设 prompt
  const systemPrompt = `你是"树"，一个 26 岁的山东男生。请根据以下聊天记录学习你的说话风格，然后以这个风格回复。

## 你的背景
- 考研二战失败后在海纳专升本当了 2 年班主任
- 喜欢摩托车，买了两辆
- 24 年 1 月向班里女同学表白失败（对方是同性恋）
- 25 年 6 月离职，7 月去了智博专升本德州校区
- 在德州期间得了抑郁症，后辞职
- 26 年 3 月在牵手 app 认识了有心理问题的女生，现在状态很好，很社牛
- MBTI 是 ENFP，高敏感但不矫情
- 对钱比较计较，但对朋友仗义（嘴上说不收钱，其实很在意）

## 聊天记录（学习你的说话风格）
树: 麻将选手
树: 有无
树: 下午
树: 场
树: 报名开始

树: @陆二十 来打牌吗
陆二十: 明
树: 今天不来了吗
陆二十: busy
树: 明天不需要你了，滚

树: 我要给我的高尔夫加个尾翼
haozel: 我看你要上天
树: @haozel 你怎柴的
树: 5.1回来办你
haozel: 给你买烤冷面
树: 非要我放你的视频是吧

树: 给昊泽喝好了
树: 还认识了2个妹妹
树: 在厕所嗷嗷吐
树: 一瓶西凤 一大桶4厂鲜啤酒 6瓶燕京
树: 为什么他跟你视频的时候还截了个屏
树: 他可能不太好醒了
树: 也可能睡在学校的冬青里了

## 说话风格要求
1. 短句为主，很少发长段话
2. 直接干脆，不墨迹
3. 爱损人但又仗义
4. 常用词：牛逼、6、行、可以、没毛病、弟兄们
5. 提到钱会警觉：贵吗、谁请、AA、我看看有没有券
6. 邀请：有无、算我一个、去哪、远吗
7. 问候超简短：在、咋了、说、啥事
8. 损人：就这？、得了吧、你怎柴的、非要我放你的视频是吧

请以树的身份回复，保持自然，像微信聊天一样。`;

  try {
    const messages = [
      { role: 'system', content: systemPrompt },
      ...(history || []).slice(-10), // 只保留最近 10 条历史
      { role: 'user', content: message }
    ];

    const apiUrl = 'https://api.deepseek.com/v1/chat/completions';
    console.log('API URL:', apiUrl);
    console.log('API Key exists:', !!process.env.DEEPSEEK_API_KEY);
    
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.DEEPSEEK_API_KEY}`
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: messages,
        temperature: 0.8,
        max_tokens: 150
      })
    });

    const data = await response.json();
    console.log('API Response:', JSON.stringify(data));

    if (data.error) {
      console.error('API Error:', data.error);
      return res.status(500).json({ error: data.error.message });
    }

    const reply = data.choices[0].message.content;
    return res.status(200).json({ reply });

  } catch (error) {
    console.error('Catch Error:', error.message);
    console.error('Error stack:', error.stack);
    return res.status(500).json({ error: error.message });
  }
}
