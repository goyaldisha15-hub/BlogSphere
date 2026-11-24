const User = require('../models/User');
const Follow = require('../models/Follow');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { toCards } = require('../utils/postCard');
const notify = require('../utils/notify');


exports.getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('name bio role createdAt');
  if (!user) throw new AppError('User not found', 404);

  const [followers, following, rawPosts] = await Promise.all([
    Follow.countDocuments({ following: user._id }),
    Follow.countDocuments({ follower: user._id }),
    Post.find({ author: user._id, status: 'published' }).sort({ createdAt: -1 }).lean()
  ]);
  const isFollowing = req.user
    ? !!(await Follow.exists({ follower: req.user._id, following: user._id }))
    : false;
  res.json({ success: true, user, followers, following, isFollowing, posts: await toCards(rawPosts) });
});

exports.toggleFollow = asyncHandler(async (req, res) => {
  const targetId = req.params.id;
  if (String(targetId) === String(req.user._id)) throw new AppError("You can't follow yourself", 400);
  if (!(await User.exists({ _id: targetId }))) throw new AppError('User not found', 404);

  const existing = await Follow.findOne({ follower: req.user._id, following: targetId });
  if (existing) {
    await existing.deleteOne();
    return res.json({ success: true, following: false });
  }
  await Follow.create({ follower: req.user._id, following: targetId });
  await notify(req, { recipient: targetId, sender: req.user._id, type: 'follow' }); // live "started following you"
  res.json({ success: true, following: true });
});

// ---------- ADMIN ----------
exports.listUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select('name email role createdAt').sort({ createdAt: -1 });
  res.json({ success: true, users });
});

exports.changeRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!['reader', 'author', 'admin'].includes(role)) throw new AppError('Invalid role', 400);
  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true, runValidators: true })
    .select('name email role');
  if (!user) throw new AppError('User not found', 404);
  res.json({ success: true, user });
});

exports.platformStats = asyncHandler(async (req, res) => {
  const since = new Date();
  since.setUTCDate(since.getUTCDate() - 6);
  since.setUTCHours(0, 0, 0, 0);

  const [usersByRole, topAuthors, perDay, users, posts, comments] = await Promise.all([
    User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
    Post.aggregate([
      { $match: { status: 'published' } },
      { $group: { _id: '$author', posts: { $sum: 1 }, likes: { $sum: { $size: '$likes' } } } },
      { $sort: { posts: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'author' } },
      { $unwind: '$author' },
      { $project: { _id: 0, name: '$author.name', posts: 1, likes: 1 } }
    ]),
    Post.aggregate([
      { $match: { createdAt: { $gte: since } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } }
    ]),
    User.countDocuments(), Post.countDocuments(), Comment.countDocuments()
  ]);

  
  const map = Object.fromEntries(perDay.map((d) => [d._id, d.count]));
  const postsPerDay = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(since);
    d.setUTCDate(since.getUTCDate() + i);
    const key = d.toISOString().slice(0, 10);
    postsPerDay.push({ date: key, count: map[key] || 0 });
  }

  res.json({ success: true, usersByRole, topAuthors, totals: { users, posts, comments }, postsPerDay });
});