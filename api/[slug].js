{
  module.exports = async (req, res) => {
    const { slug } = req.query;
    
    if (!slug) {
      return res.status(404).json({ error: 'Slug not provided' });
    }

    // 从KV存储获取原始URL
    const originalUrl = await process.env.KV.get(`short:${slug}`);
    
    if (!originalUrl) {
      return res.status(404).json({ error: 'Short URL not found' });
    }

    // 更新访问统计
    await process.env.KV.incr(`stats:${slug}`);

    // 重定向到原始URL
    res.redirect(302, originalUrl);
  };
}
