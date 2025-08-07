{
  const { nanoid } = require('nanoid');
  const validUrl = require('valid-url');
  const cors = require('cors');

  // 配置CORS
  const corsMiddleware = cors({
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['POST']
  });

  module.exports = async (req, res) => {
    // 应用CORS中间件
    await new Promise((resolve, reject) => {
      corsMiddleware(req, res, (result) => {
        if (result instanceof Error) {
          return reject(result);
        }
        resolve(result);
      });
    });

    if (req.method !== 'POST') {
      return res.status(405).json({ error: 'Method not allowed' });
    }

    const { url, customSlug } = req.body;

    // 验证URL
    if (!validUrl.isUri(url)) {
      return res.status(400).json({ error: 'Invalid URL' });
    }

    // 生成短码
    const slug = customSlug || nanoid(6);
    
    // 检查是否已存在该短码
    const existing = await process.env.KV.get(`short:${slug}`);
    if (existing) {
      return res.status(409).json({ error: 'Slug already exists' });
    }

    // 保存到KV存储，设置7天过期
    await process.env.KV.set(`short:${slug}`, url, { ex: 60 * 60 * 24 * 7 });
    
    // 记录统计信息
    await process.env.KV.set(`stats:${slug}`, 0);

    const shortUrl = `${req.headers.origin}/${slug}`;
    return res.status(201).json({ shortUrl, slug, originalUrl: url });
  };
}
