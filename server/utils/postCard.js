const Comment = require('../models/Comment');

// Takes lean post docs and returns list-friendly objects:
// excerpt, likesCount, commentsCount, readingTime (no full content / likes array)
exports.toCards = async (posts) => {
  if (!posts.length) return [];
  const counts = await Comment.aggregate([
    { $match: { post: { $in: posts.map((p) => p._id) } } },
    { $group: { _id: '$post', n: { $sum: 1 } } }
  ]);
  const map = {};
  counts.forEach((c) => { map[String(c._id)] = c.n; });

  return posts.map((p) => {
    const { content = '', likes = [], ...rest } = p;
    const words = content.trim().split(/\s+/).filter(Boolean).length;
    return {
      ...rest,
      excerpt: content.slice(0, 220),
      likesCount: likes.length,
      commentsCount: map[String(p._id)] || 0,
      readingTime: Math.max(1, Math.ceil(words / 200)),
      views: p.views || 0
    };
  });
};
