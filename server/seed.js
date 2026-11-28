// ---------------------------------------------------------------
// Demo data for BlogSphere
//   npm run seed          -> clears the database and inserts demo data
//   npm run seed:destroy  -> clears the database only
//   node seed.js --dry    -> builds + validates the data without touching MongoDB
// ---------------------------------------------------------------
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Post = require('./models/Post');
const Comment = require('./models/Comment');
const Follow = require('./models/Follow');
const Bookmark = require('./models/Bookmark');
const Notification = require('./models/Notification');

const PASSWORD = 'demo123';
// topic-matched cover images are served by the API from server/public/covers
const COVER_BASE = process.env.SERVER_URL || `http://localhost:${process.env.PORT || 5000}`;
const DRY = process.argv.includes('--dry');
const DESTROY = process.argv.includes('--destroy');

// ---------- tiny deterministic random helpers (same data every run) ----------
let state = 42;
const rand = () => {
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const between = (a, b) => a + Math.floor(rand() * (b - a + 1));
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const sample = (arr, n) => {
  const copy = [...arr];
  const out = [];
  while (out.length < n && copy.length) out.push(copy.splice(Math.floor(rand() * copy.length), 1)[0]);
  return out;
};
const ago = (days, hours = 0) => new Date(Date.now() - days * 864e5 - hours * 36e5);
const after = (date, maxHours) => new Date(Math.min(Date.now(), date.getTime() + between(1, maxHours) * 36e5));
const oid = () => new mongoose.Types.ObjectId();

// ---------- raw demo content ----------
const USERS = [
  { key: "admin", name: "Admin", email: "admin@blogsphere.com", role: "admin", bio: "Keeping BlogSphere running smoothly." },
  { key: "priya", name: "Priya Sharma", email: "priya@demo.com", role: "author", bio: "Full-stack developer. Coffee, code and clean APIs." },
  { key: "rahul", name: "Rahul Verma", email: "rahul@demo.com", role: "author", bio: "Backend engineer who loves Node.js and databases." },
  { key: "ananya", name: "Ananya Singh", email: "ananya@demo.com", role: "author", bio: "UI designer turned frontend developer." },
  { key: "meera", name: "Meera Nair", email: "meera@demo.com", role: "author", bio: "Travel writer and home cook. Always one trip away from the next story." },
  { key: "arjun", name: "Arjun Mehta", email: "arjun@demo.com", role: "author", bio: "Fitness coach and personal-finance nerd. Small habits, big results." },
  { key: "kabir", name: "Kabir Khanna", email: "kabir@demo.com", role: "author", bio: "Reads too many books, shoots photos on weekends, writes about slow living." },
  { key: "vikram", name: "Vikram Rao", email: "vikram@demo.com", role: "author", bio: "Club cricketer and match-day regular. Believes every over tells a story." },
  { key: "sam", name: "Sam Patel", email: "sam@demo.com", role: "reader", bio: "Learning web development one project at a time." },
  { key: "neha", name: "Neha Gupta", email: "neha@demo.com", role: "reader", bio: "CS student. Reader of everything, not just tech." }
];

const POSTS = [
  { author: "priya", days: 0, cover: "mern-start", tags: ["mern", "node", "react"],
    title: "Getting Started with the MERN Stack",
    content: "The MERN stack combines MongoDB, Express, React and Node.js, which means you write JavaScript from the database all the way to the browser. That single language keeps the learning curve friendly.\n\nStart with the backend: set up Express, connect to MongoDB with Mongoose and organise your code into models, controllers and routes. Then build the React frontend, call your API with fetch and keep the logged-in user in Context. Once these pieces talk to each other, you have a real full-stack app." },
  { author: "meera", days: 1, cover: "manali-trip", tags: ["travel", "india", "budget"],
    title: "A Budget Week in Himachal: What I Actually Spent",
    content: "Seven days, Delhi to Manali and back, and I spent just under fifteen thousand rupees. The trick was travelling by overnight bus, staying in hostels and eating where the truck drivers eat.\n\nThe biggest surprise was how cheap the good things were: a sunrise walk costs nothing, a plate of siddu with ghee costs less than a coffee in a city cafe. Where I overspent was cabs, so next time I will share them or use the local buses." },
  { author: "arjun", days: 2, cover: "budget-student", tags: ["finance", "money", "students"],
    title: "A Simple Budget for Students Who Hate Budgets",
    content: "Forget the twelve-column spreadsheet. Split your monthly money into three buckets: needs, wants and future. Roughly half for needs, thirty percent for wants and the rest into savings, even if the rest is small.\n\nThe habit matters more than the amount. Move money to savings the day your allowance arrives, before you can spend it. Review once a week for five minutes, and you will know exactly where your money goes without tracking every chai." },
  { author: "meera", days: 3, cover: "dal-tadka", tags: ["food", "recipes"],
    title: "The Only Dal Tadka Recipe You Need",
    content: "Dal tadka is comfort food that takes thirty minutes. Pressure-cook toor dal with turmeric and salt until it turns soft and creamy, then mash it lightly with the back of a spoon.\n\nThe magic is the tadka: heat ghee, add cumin, dried red chilli, garlic and a pinch of hing, and let it sizzle for just a few seconds. Pour it over the dal while it is still crackling, cover for a minute and serve with hot rice." },
  { author: "kabir", days: 4, cover: "atomic-habits", tags: ["books", "reading"],
    title: "Five Books I Reread Every Year",
    content: "Most books are worth reading once. A few are worth reading again, because you are a different person each time. My yearly list includes one novel about friendship, one about loneliness and three non-fiction books on how to live better.\n\nRereading is not about finding new facts. It is about noticing which lines you underlined last time and realising they no longer speak to you, while a forgotten sentence suddenly feels written for this exact week." },
  { author: "arjun", days: 5, cover: "home-workout", tags: ["fitness", "health"],
    title: "A 20-Minute Home Workout With No Equipment",
    content: "You do not need a gym to stay fit. Four moves done in circuits are enough: squats, push-ups, planks and lunges. Do each for forty seconds, rest twenty, and repeat the round four times.\n\nStart with what feels easy and add one extra round every week. Consistency beats intensity: three short sessions you actually do are better than one heroic session you skip. Finish with some stretching so tomorrow does not hurt." },
  { author: "rahul", days: 6, cover: "jwt-tokens", tags: ["security", "node"],
    title: "JWT Refresh Tokens Explained Simply",
    content: "An access token proves who you are, but it should expire quickly, often in about fifteen minutes. If someone steals it, the damage window is small. Nobody wants to log in every fifteen minutes though.\n\nThat is where the refresh token comes in. It lives longer and only asks the server for a new access token. Best practice is rotation: every time you use a refresh token you receive a brand new pair, and the old one stops working." },
  { author: "kabir", days: 7, cover: "street-photo", tags: ["photography", "lifestyle"],
    title: "Street Photography With Just Your Phone",
    content: "The best camera is the one you carry, and for street photography that is usually your phone. It is small, quiet and nobody pays attention to someone checking their screen.\n\nLook for light before subjects. A shaft of sunlight on an empty chair can be a better photo than a crowded market. Walk slowly, wait at one spot for a few minutes and let the scene come to you instead of chasing it." },
  { author: "ananya", days: 8, cover: "dark-mode", tags: ["design", "css"],
    title: "Designing a Dark Mode That Does Not Hurt",
    content: "Dark mode is more than inverting colours. Pure black with pure white text creates harsh contrast that tires the eyes. Softer dark blues and off-white text are much more comfortable.\n\nUse CSS variables for every colour and swap the whole set with one data attribute on the root element. Remember the little things too: shadows become less visible, images may need a slight dim, and brand colours often need a lighter shade on dark surfaces." },
  { author: "arjun", days: 9, cover: "sleep-routine", tags: ["health", "wellness"],
    title: "Why Sleep Is the Most Underrated Study Tool",
    content: "All-nighters feel productive, but your brain does its filing while you sleep. Memory consolidation happens mostly in deep sleep, so skipping it means you forget a large part of what you just studied.\n\nAim for a fixed wake-up time, keep your phone out of reach at night and avoid heavy meals late in the evening. Even one week of regular sleep makes focus noticeably easier, and no app can match that." },
  { author: "vikram", days: 1, cover: "forward-defence", tags: ["cricket", "sports", "batting"],
    title: "Why the Forward Defence Is the Most Important Shot",
    content: "Everyone wants to hit sixes, but every good innings begins with a solid forward defence. It is the shot that keeps you at the crease long enough for the big ones to come.\n\nGet your front foot close to the line of the ball, keep your head still and let the bat come down straight, with soft hands. Practise it for ten minutes before every net session. Boring, yes, but it is exactly what separates a batter who survives the new ball from one who does not." },
  { author: "vikram", days: 8, cover: "t20-test", tags: ["cricket", "sports"],
    title: "T20 vs Test Cricket: Which Format Teaches You More?",
    content: "T20 is fast, loud and full of surprises. It teaches you to read the situation quickly, take calculated risks and stay calm when one over can change the whole match.\n\nTest cricket teaches the opposite: patience, discipline and respect for the long game. A batter who survives a tough session on day three learns more about character than any highlight reel can show. If you are a young player, enjoy T20 for the fun, but spend time with Test cricket to learn the craft." },
  { author: "vikram", days: 15, cover: "stadium-day", tags: ["cricket", "lifestyle", "travel"],
    title: "A Day at the Stadium: What the TV Never Shows You",
    content: "On TV you see the ball. At the stadium you see everything else: the groundsman checking the pitch, fielders walking in with the bowler and a whole block of strangers suddenly becoming friends after one wicket.\n\nCarry a cap, sunscreen and a small power bank. Reach early so you can watch the warm-ups, which are often the most relaxed and fun part of the day. And when the crowd starts a wave, join in. You will not regret it." },
  { author: "meera", days: 11, cover: "jaipur-food", tags: ["travel", "food", "india"],
    title: "Eating My Way Through Jaipur in Two Days",
    content: "Jaipur is famous for forts, but I came for the food. Day one started with pyaaz kachori in the old city, followed by a glass of thick lassi that could count as a full meal.\n\nThe evening belonged to dal baati churma, served with so much ghee that I stopped counting. My advice: walk between stops, skip the tourist restaurants and ask the shopkeepers where they themselves eat." },
  { author: "rahul", days: 12, cover: "aggregation", tags: ["mongodb", "node"],
    title: "MongoDB Aggregation Pipelines for Beginners",
    content: "An aggregation pipeline is a list of stages, and your documents flow through them one by one like an assembly line. Each stage takes the output of the previous one and transforms it.\n\nThe stages you will use most are $match to filter, $group to calculate totals, $sort to order, $lookup to join another collection and $project to pick fields. Put $match first so MongoDB can use an index." },
  { author: "kabir", days: 14, cover: "slow-living", tags: ["lifestyle", "minimalism", "productivity"],
    title: "What Living With Less Taught Me",
    content: "Last year I gave away half of my belongings. I expected to feel lighter, and I did, but the real change was in my attention. Fewer things meant fewer decisions every morning.\n\nMinimalism is not about owning exactly one chair. It is about asking whether something earns its place in your life. I now keep what I use or love, and let go of what I was only keeping out of guilt." },
  { author: "priya", days: 16, cover: "habits", tags: ["career", "productivity"],
    title: "5 Habits of Productive Developers",
    content: "Productivity is rarely about typing faster. Developers who ship the most share a handful of simple habits that anyone can copy.\n\nThey break big tasks into small ones, commit often, read error messages carefully before searching, write things down and take real breaks. None of this is glamorous, but it compounds over weeks. Pick just one habit this week and practise it." },
  { author: "arjun", days: 18, cover: "sip-basics", tags: ["finance", "money"],
    title: "SIP vs FD: A Beginner-Friendly Comparison",
    content: "A fixed deposit gives you a guaranteed return and almost no surprises. A SIP in a mutual fund invests a small amount every month and can grow more over the long term, but its value goes up and down along the way.\n\nNeither is better for everyone. Keep emergency money in safe options like an FD, and use SIPs for goals that are five years or more away. This is general information, not personal financial advice, so do your own research." },
  { author: "ananya", days: 20, cover: "grid-flex", tags: ["css", "design"],
    title: "CSS Grid vs Flexbox: When to Use What",
    content: "Flexbox is built for one dimension, a row or a column. Use it for navigation bars, button groups and anything that should line up along a single axis.\n\nGrid is built for two dimensions. Use it for page layouts and card galleries. A single line like repeat(auto-fill, minmax(280px, 1fr)) gives you a fully responsive card grid. Most real interfaces use Grid for the layout and Flexbox inside components." },
  { author: "kabir", days: 23, cover: "night-train", tags: ["books", "travel"],
    title: "Books That Make You Want to Travel",
    content: "Some books work better than a travel agent. A good travel memoir does not list attractions, it makes you smell the street food and feel the cold of a mountain morning.\n\nPick one, read it on a long train ride and notice how the world outside the window suddenly seems more interesting. Even if you never visit those places, you return from the book a little more curious." },
  { author: "rahul", days: 26, cover: "interview", tags: ["career", "students"],
    title: "How to Prepare for Your First Technical Interview",
    content: "Interviews feel scary mainly because they feel unpredictable. A little structured preparation removes most of the fear.\n\nRevise the basics of your main language, practise a few problems every day instead of cramming and be ready to explain your own projects in detail. When you get stuck, think out loud: showing how you approach a problem is often more valuable than the perfect answer." },
  { author: "meera", days: 0, cover: "monsoon-soup", tags: ["food", "recipes", "health"], status: "draft",
    title: "Drafts: Monsoon Soup Ideas",
    content: "Work in progress. Planned: tomato shorba, sweet corn soup and a spicy lemon-coriander broth.\n\nThis draft is only visible to its author." },
  { author: "arjun", days: 0, cover: "marathon-plan", tags: ["fitness"], status: "draft",
    title: "Drafts: Training Plan for a First 10K",
    content: "Work in progress. Planned outline: week-by-week schedule, rest days and common beginner mistakes.\n\nThis draft is only visible to its author." }
];

const COMMENTS = [
  'Great write-up, this cleared up a lot for me!',
  'Bookmarked. I wish I had read this earlier.',
  'Clear and practical. Thanks for sharing!',
  'Could you write a follow-up with a full example?',
  'Loved the way you explained this step by step.',
  'This is exactly what I was stuck on yesterday.',
  'Short, sweet and very useful. 👏'
];
const REPLIES = ['Thanks so much! Glad it helped.', 'Good idea, a follow-up is coming soon.', 'Happy to hear that 🙂', 'Appreciate the kind words!'];

const FOLLOWS = [['sam', 'priya'], ['sam', 'meera'], ['sam', 'arjun'], ['sam', 'kabir'], ['neha', 'meera'], ['neha', 'kabir'],
                 ['neha', 'ananya'], ['neha', 'arjun'], ['ananya', 'priya'], ['rahul', 'priya'], ['priya', 'rahul'],
                 ['meera', 'kabir'], ['kabir', 'meera'], ['arjun', 'meera'],
                 ['sam', 'vikram'], ['neha', 'vikram'], ['rahul', 'vikram'], ['vikram', 'kabir']];
const BOOKMARKS = { sam: [0, 1, 3, 9], neha: [2, 4, 7, 10] }; // indexes into the published posts

// ---------- build everything in memory ----------
function build() {
  const users = USERS.map(({ key, ...u }) => ({ _id: oid(), ...u, password: PASSWORD, createdAt: ago(30), updatedAt: ago(30), _key: key }));
  const byKey = Object.fromEntries(users.map((u) => [u._key, u]));

  const posts = POSTS.map((p) => {
    const createdAt = ago(p.days, between(1, 10));
    return {
      _id: oid(), title: p.title, content: p.content,
      coverImage: `${COVER_BASE}/covers/${p.cover}.svg`,
      tags: p.tags, status: p.status || 'published', author: byKey[p.author]._id, likes: [],
      views: p.status === 'draft' ? 0 : between(40, 420), createdAt, updatedAt: createdAt
    };
  });
  const published = posts.filter((p) => p.status === 'published');

  const comments = [];
  const notifications = [];
  const note = (recipient, sender, type, post, at) =>
    notifications.push({ _id: oid(), recipient, sender, type, post, read: rand() < 0.5, createdAt: at, updatedAt: at });

  published.forEach((post, i) => {
    const others = users.filter((u) => String(u._id) !== String(post.author));

    // likes (+ notification for the author)
    sample(others, between(1, 5)).forEach((u) => {
      post.likes.push(u._id);
      note(post.author, u._id, 'like', post._id, after(post.createdAt, 48));
    });

    // comments on the first seventeen posts, some with an author reply
    if (i < 17) {
      sample(others, between(1, 3)).forEach((u) => {
        const at = after(post.createdAt, 60);
        const c = { _id: oid(), post: post._id, author: u._id, parent: null, text: pick(COMMENTS), createdAt: at, updatedAt: at };
        comments.push(c);
        note(post.author, u._id, 'comment', post._id, at);
        if (rand() < 0.5) {
          const rat = after(at, 24);
          comments.push({ _id: oid(), post: post._id, author: post.author, parent: c._id, text: pick(REPLIES), createdAt: rat, updatedAt: rat });
        }
      });
    }
  });

  const follows = FOLLOWS.map(([a, b]) => {
    const at = ago(between(1, 20));
    return { _id: oid(), follower: byKey[a]._id, following: byKey[b]._id, createdAt: at, updatedAt: at };
  });

  const bookmarks = [];
  Object.entries(BOOKMARKS).forEach(([key, idxs]) => idxs.forEach((i) => {
    const at = ago(between(0, 5));
    bookmarks.push({ _id: oid(), user: byKey[key]._id, post: published[i]._id, createdAt: at, updatedAt: at });
  }));

  return { users, posts, comments, follows, bookmarks, notifications };
}

// ---------- run ----------
async function main() {
  if (process.env.NODE_ENV === 'production') {
    console.error('Refusing to seed when NODE_ENV=production');
    process.exit(1);
  }

  const data = build();
  const models = { users: User, posts: Post, comments: Comment, follows: Follow, bookmarks: Bookmark, notifications: Notification };

  if (DRY) {
    let problems = 0;
    Object.entries(models).forEach(([name, Model]) => {
      data[name].forEach((doc) => {
        const err = new Model(doc).validateSync();
        if (err) { problems++; console.error(`Invalid ${name} doc:`, err.message); }
      });
    });
    console.log('Dry run:', Object.entries(data).map(([k, v]) => `${v.length} ${k}`).join(', '));
    console.log(problems ? `${problems} validation problem(s)` : 'All documents are valid ✔');
    return;
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB. Clearing old data…');
  await Promise.all(Object.values(models).map((M) => M.init()));      // make sure indexes exist
  await Promise.all(Object.values(models).map((M) => M.deleteMany({})));

  if (DESTROY) { console.log('All data removed.'); return; }

  await User.create(data.users);              // create() so passwords get hashed
  await Post.insertMany(data.posts);
  await Comment.insertMany(data.comments);
  await Follow.insertMany(data.follows);
  await Bookmark.insertMany(data.bookmarks);
  await Notification.insertMany(data.notifications);

  console.log('\nDemo data inserted:');
  Object.entries(data).forEach(([k, v]) => console.log(`  ${String(v.length).padStart(3)} ${k}`));
  console.log(`\nLogin with any of these (password: ${PASSWORD})`);
  USERS.forEach((u) => console.log(`  ${u.role.padEnd(7)} ${u.email}`));
}

main()
  .catch((err) => { console.error('Seeding failed:', err.message); process.exitCode = 1; })
  .finally(async () => { if (mongoose.connection.readyState) await mongoose.disconnect(); });
