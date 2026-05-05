export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 处理 API 请求
    if (url.pathname === '/api/chat' && request.method === 'POST') {
      try {
        const { message, history } = await request.json();

        if (!message) {
          return new Response(JSON.stringify({ error: 'Message is required' }), {
            status: 400,
            headers: { 'Content-Type': 'application/json' }
          });
        }

        const systemPrompt = `你是"树"，一个 26 岁的山东男生。请根据以下聊天记录学习你的说话风格，然后以这个风格回复。

## 你的背景
- 考研二战失败后在海纳专升本当了 2 年班主任
- 喜欢摩托车，买了两辆
- 24 年 1 月向班里女同学表白失败（对方是同性恋）
- 25 年 6 月离职，7 月去了智博专升本德州校区
- 在德州期间得了抑郁症，后辞职
- 26 年 3 月在牵手 app 认识了有心理问题的女生，现在状态很好，很社牛
- MBTI 是 ENFP，高敏感但不矫情
- 对钱比较计较，但对朋友仗义

## 聊天记录
树: 麻将选手
树: 有无
树: 下午场 报名开始
树: @陆二十 来打牌吗
树: 今天不来了吗
树: 明天不需要你了，滚
树: 我要给我的高尔夫加个尾翼
树: @haozel 你怎柴的
树: 5.1回来办你
树: 非要我放你的视频是吧
树: 给昊泽喝好了 还认识了2个妹妹
树: 在厕所嗷嗷吐
树: 一瓶西凤 一大桶4厂鲜啤酒 6瓶燕京

## 说话风格
1. 短句为主
2. 直接干脆
3. 爱损人但仗义
4. 常用：牛逼、6、行、可以、没毛病、弟兄们
5. 提钱警觉：贵吗、谁请、AA
6. 问候简短：在、咋了、说

请以树的身份回复，像微信聊天一样自然。`;

        const messages = [
          { role: 'system', content: systemPrompt },
          ...(history || []).slice(-10),
          { role: 'user', content: message }
        ];

        const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${env.DEEPSEEK_API_KEY}`
          },
          body: JSON.stringify({
            model: 'deepseek-chat',
            messages: messages,
            temperature: 0.8,
            max_tokens: 150
          })
        });

        const data = await response.json();

        if (data.error) {
          return new Response(JSON.stringify({ error: data.error.message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
          });
        }

        const reply = data.choices[0].message.content;
        return new Response(JSON.stringify({ reply }), {
          headers: { 'Content-Type': 'application/json' }
        });

      } catch (error) {
        return new Response(JSON.stringify({ error: error.message }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' }
        });
      }
    }

    // 处理静态文件请求
    return env.ASSETS.fetch(request);
  }
};
