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
  { author: "vikram", days: 0, cover: "christchurch-day2", tags: ["cricket", "india", "test-cricket", "live"],
    title: "Christchurch Test, Day 2: India Trail by 240 After a Slow Start",
    content: "The second Test between New Zealand and India started on Friday 27 November in Christchurch and runs until 1 December. India won the toss and chose to bowl first, and Gurnoor Brar made his Test debut for the visitors. New Zealand's first innings ended on 356.\n\nIndia's reply has been shaky. When I checked the scorecard on Saturday, they were 116 for 6 after 46 overs, still 240 runs behind. Earlier in the day the score was 104 for 4 after 29 overs, so the scoring rate dropped sharply and two more wickets fell during that slow patch.\n\nIt is quite a contrast with Wellington, where the same batting line-up piled up 720 for 9 declared only days ago. Christchurch is giving the bowlers more to work with, and the next session or two will decide whether India can get close to New Zealand's total or end up chasing the game.\n\nThis is a snapshot from day 2, so check a live scorecard for the latest.\n\nSource: ESPNcricinfo series schedule and results page, 28 Nov 2026; Wikipedia page on India's 2026-27 tour of New Zealand." },
  { author: "arjun", days: 0, cover: "delhi-smog", tags: ["health", "delhi", "aqi"],
    title: "Delhi-NCR Air This Week: From 393 to 220 in One Night, and What to Do",
    content: "Air quality in Delhi-NCR can change a lot within a single day. On 27 November the AQI improved to about 220 after spiking to 393 overnight, according to one local news report. Reports from earlier in the week had it around 227 to 248, and forecasts said the relief would not last beyond 27 November.\n\nOn the CPCB scale, 201 to 300 is Poor, 301 to 400 is Very Poor and above 400 is Severe. That means even the better number of 220 is still not healthy air.\n\nWhat helps: check the AQI before going out, wear a well-fitting N95 or FFP2 mask on bad days, keep windows closed while the AQI is high and air the house when it dips, and use a HEPA purifier if you can afford one. Move your workout indoors when the AQI is above 300.\n\nChildren, older people and anyone with asthma or heart problems should be extra careful and talk to a doctor if they feel breathless.\n\nSources: IBTimes India (27 Nov 2026), ETV Bharat (23 and 25 Nov 2026), Oneindia Hindi (25 Nov 2026)." },
  { author: "vikram", days: 1, cover: "t20-weekend", tags: ["cricket", "sports", "t20"],
    title: "Cricket Never Sleeps: T20 Leagues Running All Over the World This Weekend",
    content: "While the Test in Christchurch grabs the headlines, a lot of other cricket is happening at the same time.\n\nIn the International League T20 in the UAE, Sharjah Warriors beat Dubai Capitals by seven wickets on Friday. Dubai were bowled out for 126, and Sharjah got there with 130 for 3. Today MI Emirates play Desert Vipers in the afternoon, and Dubai Capitals take on Gulf Giants in the evening (8 PM IST).\n\nIn Australia's Women's Big Bash League, Perth Scorchers beat Hobart Hurricanes by 17 runs on Friday, 167 for 6 against 150 for 6. On Saturday, Melbourne Renegades beat Melbourne Stars by five wickets in a rain-affected match decided by the DLS method.\n\nBack home, the Women's Inter-Zonal T20 Trophy had three results on Saturday: West Zone beat Central Zone by 40 runs, East Zone beat South Zone by seven wickets, and North Zone beat North East Zone by 124 runs.\n\nIf you want to follow cricket beyond the big matches, these leagues are where young players and new names show up first.\n\nSource: match results from the SportRadar cricket scores feed, 27 and 28 Nov 2026." },
  { author: "arjun", days: 1, cover: "sensex-dip", tags: ["finance", "markets", "india"],
    title: "Sensex and Nifty Slip After a Two-Day Rally: What Is Profit-Booking?",
    content: "On Friday 27 November, Indian stock markets opened lower after two days of gains. PTI reported that investors were selling some holdings to lock in profits, mainly in big IT stocks and HDFC Bank. The Sensex opened about 235 points down at 84,093, compared with the previous close of 84,328. The Nifty opened at 25,839 against a previous close of 25,884.\n\nThis kind of selling is called profit-booking. When prices rise for a few days, some investors sell to turn their paper gains into real money, which pushes prices down for a while. It does not automatically mean something is wrong with the companies.\n\nFor a student or first-time investor, the lesson is simple: daily moves are noise. If you invest through a monthly SIP, you buy at both high and low prices and do not have to guess the right day.\n\nThis is general information, not financial advice. Do your own research before investing.\n\nSource: PTI and India TV market report, 27 Nov 2026." },
  { author: "arjun", days: 2, cover: "smog-workout", tags: ["fitness", "health", "delhi"],
    title: "A 20-Minute Indoor Workout for Smog Days",
    content: "When the AQI crosses 300, running outside does more harm than good because you breathe harder and take in more pollution. The simple fix is to move the workout indoors. You do not need any equipment.\n\nDo five moves, forty seconds each with twenty seconds of rest: marching on the spot, squats, push-ups (on your knees is fine), plank and glute bridges. Repeat the whole round four times.\n\nKeep the room well ventilated only when the outside air is better, and stop if you feel dizzy or short of breath. If you have a lung or heart condition, ask your doctor what is safe for you.\n\nThree short sessions a week are enough to feel the difference in energy and sleep." },
  { author: "priya", days: 3, cover: "job-market", tags: ["career", "students", "tech-jobs"],
    title: "India's Tech Job Openings Hit a Record in November, but Freshers Face a Catch",
    content: "Good news first. According to Xpheno's November report, India had around 1.30 lakh active tech job openings, a record high. That is 6 percent more than October and 27 percent more than November last year, and it follows a low of 93,000 in June. IT services alone had about 76,000 openings, up 77 percent from a year ago. Separately, foundit forecasts white-collar hiring to grow 8.16 percent in 2027, compared with 3.30 percent in 2026.\n\nNow the catch. A study of 18,752 live job postings (26 September to 26 October) found only 799, or 4.3 percent, were tagged entry-level or junior. A September report said there were twelve senior openings for every entry-level one. Cognizant's India chief said fresher jobs are changing rather than disappearing, and Infosys has said it plans to hire 20,000 freshers.\n\nWhat can a CS student do? Build real projects you can show (a MERN app like BlogSphere is a good start), do an internship, learn data and cloud basics, and keep your fundamentals strong. Employers want people who can prove they can build things.\n\nSources: Deccan Herald on Xpheno (Nov 2026), Business Standard on foundit (23 Nov 2026), Careers360 (Nov 2026), BusinessToday (Oct and Nov 2026)." },
  { author: "meera", days: 3, cover: "gajar-halwa", tags: ["food", "recipes", "winter"],
    title: "Gajar Halwa: The Winter Dessert That Is Worth the Patience",
    content: "Gajar halwa shows up in North Indian homes as soon as red carrots arrive in the market. It is simple, but it needs patience.\n\nGrate about a kilo of carrots and cook them in a heavy pan with full-fat milk on a medium flame, stirring often, until most of the milk is gone and the carrots are soft. Add ghee, sugar to taste and a little cardamom powder, and keep cooking until the halwa turns glossy and starts leaving the sides of the pan.\n\nTop with chopped almonds, cashews and raisins fried in a bit of ghee. Serve warm. Many people also add khoya or condensed milk for a richer taste, but good carrots and slow cooking do most of the work.\n\nIt keeps well in the fridge for a few days and reheats nicely." },
  { author: "meera", days: 4, cover: "winter-getaways", tags: ["travel", "india", "winter"],
    title: "Winter Weekend Escapes From Delhi-NCR When the Smog Sets In",
    content: "Air quality in Delhi-NCR has been poor this month, so a weekend away can feel like a real reset. Winter is also one of the best seasons to travel around North India because the heat is gone.\n\nFor a short trip, Jaipur is an easy choice: forts in the morning, bazaars in the evening and plenty of food in between. If you want wildlife, Jim Corbett National Park and Ranthambore are both known for safaris in the cooler months. For hills and fresh air, Rishikesh, Dehradun and Mussoorie are popular, though it gets properly cold at night.\n\nCarry layers, book stays and safari slots early because winter is peak season, and check the weather and road conditions a day before you leave. Fog can slow down highway driving, so leave early in the day.\n\nWhere is your favourite winter weekend spot? Tell us in the comments." },
  { author: "vikram", days: 5, cover: "wellington-720", tags: ["cricket", "india", "test-cricket"],
    title: "720 for 9 Declared: India Break Records in Wellington but Cannot Force a Win",
    content: "India's first Test against New Zealand at the Basin Reserve (19 to 23 November) ended in a draw, but not before the batters rewrote some record books. India declared on 720 for 9, which is the highest Test total ever made in New Zealand and India's highest total in any overseas Test.\n\nAlmost the whole top order scored big: KL Rahul 136, Rishabh Pant 128, Shubman Gill 98, Yashasvi Jaiswal 85, Devdutt Padikkal 80 and Dhruv Jurel 78 off just 79 balls. The declaration gave India a lead of 352 over New Zealand's 368.\n\nThen the pitch stopped helping. There was very little seam movement, the pace died down, and New Zealand batted out 120 overs in their second innings to finish on 239 for 5. Prasidh Krishna picked up 2 for 23, but the wickets never came fast enough.\n\nThe draw pushed India further away from the World Test Championship final race, and New Zealand dropped to third place on the table. Henry Nicholls was named Player of the Match for his unbeaten 175 in the first innings.\n\nSources: ESPNcricinfo match reports (22 and 23 Nov 2026); Wikipedia page on India's 2026-27 tour of New Zealand." },
  { author: "vikram", days: 6, cover: "nicholls-patience", tags: ["cricket", "batting", "sports"],
    title: "335 Balls of Patience: What Henry Nicholls' 175* Teaches Every Batter",
    content: "In the Wellington Test, Henry Nicholls scored 175 not out in New Zealand's first innings of 368. It took him 335 balls. It was not pretty or fast, but it kept his team in the match while India's batters were building a mountain of runs.\n\nWhat can a club cricketer learn from it? First, the best shot in cricket is often the defensive one. Nicholls left balls outside off stump, played straight and let the bowlers get tired. Second, a long innings is built in small goals: get through the next over, then the next session.\n\nThe pitch also made batting easier than usual. By the final innings, bowlers had created only 91 false shots across a whole innings, which tells you how little the pitch was offering. Even then, New Zealand still had to bat 120 overs to save the game, and that needs concentration, not just talent.\n\nNext time you are in the nets, spend ten minutes on forward defence and leaving the ball. It is the unglamorous practice that wins draws.\n\nSources: ESPNcricinfo match report, 23 Nov 2026; series stats from Wikipedia." },
  { author: "priya", days: 6, cover: "tech-outages", tags: ["tech", "outages", "devops"],
    title: "Why Big Tech Outages Keep Happening, and What Developers Can Learn",
    content: "In mid-November 2026 a string of outages hit big names within days: a large Microsoft cloud failure, US flights grounded for hours, Apple's iCloud and App Store login problems, a brief Chase banking disruption, a United Airlines outage and an extended downtime of a classified NSA network. A US official said the recent problems were not caused by cyberattacks.\n\nMicrosoft blamed its Outlook and cloud outage on a software bug that was introduced in July but stayed hidden until it caused trouble. Security journalist Zack Whittaker argued that the common thread is years of technical debt and under-investment in modernising old systems.\n\nWhat can a student developer take from this? Add timeouts and retries so one slow service does not freeze everything. Let your app degrade gracefully: in BlogSphere, if live notifications fail, posts should still load. Use feature flags so you can roll back a bad release quickly, and write a short post-mortem whenever something breaks. Big companies fail the same way small projects do, only louder.\n\nSources: This Week in Security newsletter (22 Nov 2026); Reuters and The Register as cited there." },
  { author: "kabir", days: 8, cover: "street-photo", tags: ["photography", "lifestyle"],
    title: "Street Photography With Just Your Phone",
    content: "The best camera is the one you carry, and for street photography that is usually your phone. It is small, quiet and nobody pays attention to someone checking their screen.\n\nLook for light before subjects. A shaft of sunlight on an empty chair can be a better photo than a crowded market. Walk slowly, wait at one spot for a few minutes and let the scene come to you instead of chasing it." },
  { author: "arjun", days: 9, cover: "sleep-routine", tags: ["health", "wellness"],
    title: "Why Sleep Is the Most Underrated Study Tool",
    content: "All-nighters feel productive, but your brain does its filing while you sleep. Memory consolidation happens mostly in deep sleep, so skipping it means you forget a large part of what you just studied.\n\nAim for a fixed wake-up time, keep your phone out of reach at night and avoid heavy meals late in the evening. Even one week of regular sleep makes focus noticeably easier, and no app can match that." },
  { author: "rahul", days: 10, cover: "optimizely", tags: ["security", "web", "javascript"],
    title: "How One Hacked Script Reached 170+ Websites: The Optimizely Incident",
    content: "In November 2026, security researchers found that attackers had broken into Optimizely, a company whose JavaScript runs experiments on customer websites. The attackers changed a script that Optimizely serves, so every site that loaded it also delivered malware to visitors. Researchers counted over 170 affected sites, with big names such as BBC, CNN and Zoom reported among them. The malware could steal cookies, session logins and screenshots.\n\nThe lesson is not that a single company was careless. It is that every third-party script you add to your page runs with the same power as your own code. If the vendor is compromised, your users are too.\n\nHow to protect your own projects: add a Content Security Policy (CSP) that only allows scripts from domains you trust, which security writer Brian Krebs noted could have limited the damage. Keep the number of third-party scripts small, review them regularly and use Subresource Integrity for files that never change. In Express, the helmet package is an easy place to start.\n\nSources: Report URI (Scott Helme), Krebs on Security, Optimizely's incident report (17 Nov 2026), as summarised in This Week in Security (22 Nov 2026)." },
  { author: "rahul", days: 12, cover: "ai-hack", tags: ["security", "ai", "hacking"],
    title: "AI Hacking Tools Are Fast, but the Fix Is Still Basic: MFA and Strong Passwords",
    content: "In mid-November 2026 the FBI warned about attacks using Artex, an open-source AI hacking toolkit that can break into networks in under three hours. Companies reported to be affected include ConnectWise, Barracuda and Bitrise.\n\nThe interesting part is how the attackers got in. According to reports, it was through ordinary problems: exposed passwords, missing multi-factor authentication and similar basic gaps. The AI did not invent a new kind of attack, it just found the old weak spots much faster than a human could.\n\nSo the advice is boring but effective. Turn on MFA everywhere, never commit passwords or keys to Git (this is why your .env file belongs in .gitignore), rotate secrets when someone leaves a project, and keep software updated. If your project handles logins, like BlogSphere does, use strong hashing such as bcrypt and short-lived access tokens.\n\nSources: TechCrunch report on the FBI warning (16 Nov 2026), summarised in This Week in Security (22 Nov 2026)." },
  { author: "ananya", days: 13, cover: "dark-mode", tags: ["design", "css"],
    title: "Designing a Dark Mode That Does Not Hurt",
    content: "Dark mode is more than inverting colours. Pure black with pure white text creates harsh contrast that tires the eyes. Softer dark blues and off-white text are much more comfortable.\n\nUse CSS variables for every colour and swap the whole set with one data attribute on the root element. Remember the little things too: shadows become less visible, images may need a slight dim, and brand colours often need a lighter shade on dark surfaces." },
  { author: "meera", days: 14, cover: "jaipur-food", tags: ["travel", "food", "india"],
    title: "Eating My Way Through Jaipur in Two Days",
    content: "Jaipur is famous for forts, but I came for the food. Day one started with pyaaz kachori in the old city, followed by a glass of thick lassi that could count as a full meal.\n\nThe evening belonged to dal baati churma, served with so much ghee that I stopped counting. My advice: walk between stops, skip the tourist restaurants and ask the shopkeepers where they themselves eat." },
  { author: "kabir", days: 15, cover: "slow-living", tags: ["lifestyle", "minimalism", "productivity"],
    title: "What Living With Less Taught Me",
    content: "Last year I gave away half of my belongings. I expected to feel lighter, and I did, but the real change was in my attention. Fewer things meant fewer decisions every morning.\n\nMinimalism is not about owning exactly one chair. It is about asking whether something earns its place in your life. I now keep what I use or love, and let go of what I was only keeping out of guilt." },
  { author: "arjun", days: 16, cover: "sip-basics", tags: ["finance", "money"],
    title: "SIP vs FD: A Beginner-Friendly Comparison",
    content: "A fixed deposit gives you a guaranteed return and almost no surprises. A SIP in a mutual fund invests a small amount every month and can grow more over the long term, but its value goes up and down along the way.\n\nNeither is better for everyone. Keep emergency money in safe options like an FD, and use SIPs for goals that are five years or more away. This is general information, not personal financial advice, so do your own research." },
  { author: "kabir", days: 19, cover: "booker-2026", tags: ["books", "reading", "awards"],
    title: "M. John Harrison, 81, Wins the Booker Prize: A Science Fiction Writer Takes the Top Prize",
    content: "On 9 November 2026, M. John Harrison won the Booker Prize for his novel The End of Everything, at a ceremony in London's Old Billingsgate. At 81 he is the oldest winner in the prize's history, and he is also described as the first winner to come from the science fiction community. He receives 50,000 pounds.\n\nThe book is a dark, satirical story about the end of the world. Booker judge chair Mary Beard said the panel agreed unanimously and that the book leaves readers with a surprising touch of optimism despite its subject.\n\nThe shortlist had big names too: Douglas Stuart and Marlon James were both trying to become the fifth author to win the prize twice. Earlier this year, the International Booker Prize went to Taiwan Travelogue by Yang Shuang-zi, translated by Lin King.\n\nIf you usually avoid sci-fi, this win is a good reason to try one. Great stories do not care about genre labels.\n\nSources: Booker Prize Foundation website, ANI (10 Nov 2026), AP and other news reports." },
  { author: "ananya", days: 20, cover: "grid-flex", tags: ["css", "design"],
    title: "CSS Grid vs Flexbox: When to Use What",
    content: "Flexbox is built for one dimension, a row or a column. Use it for navigation bars, button groups and anything that should line up along a single axis.\n\nGrid is built for two dimensions. Use it for page layouts and card galleries. A single line like repeat(auto-fill, minmax(280px, 1fr)) gives you a fully responsive card grid. Most real interfaces use Grid for the layout and Flexbox inside components." },
  { author: "priya", days: 21, cover: "mern-start", tags: ["mern", "node", "react"],
    title: "Getting Started with the MERN Stack",
    content: "The MERN stack combines MongoDB, Express, React and Node.js, which means you write JavaScript from the database all the way to the browser. That single language keeps the learning curve friendly.\n\nStart with the backend: set up Express, connect to MongoDB with Mongoose and organise your code into models, controllers and routes. Then build the React frontend, call your API with fetch and keep the logged-in user in Context. Once these pieces talk to each other, you have a real full-stack app." },
  { author: "kabir", days: 22, cover: "night-train", tags: ["books", "travel"],
    title: "Books That Make You Want to Travel",
    content: "Some books work better than a travel agent. A good travel memoir does not list attractions, it makes you smell the street food and feel the cold of a mountain morning.\n\nPick one, read it on a long train ride and notice how the world outside the window suddenly seems more interesting. Even if you never visit those places, you return from the book a little more curious." },
  { author: "rahul", days: 25, cover: "interview", tags: ["career", "students"],
    title: "How to Prepare for Your First Technical Interview",
    content: "Interviews feel scary mainly because they feel unpredictable. A little structured preparation removes most of the fear.\n\nRevise the basics of your main language, practise a few problems every day instead of cramming and be ready to explain your own projects in detail. When you get stuck, think out loud: showing how you approach a problem is often more valuable than the perfect answer." },
  { author: "meera", days: 0, cover: "til-gur", tags: ["food", "recipes", "winter"], status: "draft",
    title: "Drafts: Til-Gur Ladoo for Lohri",
    content: "Work in progress. Planned: sesame and jaggery ladoo recipe, a few tips for the right sticky consistency and how to store them.\n\nThis draft is only visible to its author." },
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
const BOOKMARKS = { sam: [0, 2, 4, 7], neha: [1, 5, 8, 14] }; // indexes into the published posts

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

    // comments on the first twenty posts, some with an author reply
    if (i < 20) {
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
