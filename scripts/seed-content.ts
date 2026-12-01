// Sample content used on first run. Replace or delete it from the admin panel.

export const seedAuthors = [
  {
    name: "Sara Malik",
    slug: "sara-malik",
    job_title: "Content Strategy Lead",
    bio: "Sara has led content and SEO programmes for B2B software companies for over a decade. She writes about search, editorial strategy and building audiences that convert.",
    twitter: "",
    linkedin: "",
    color: "#E4572E",
  },
  {
    name: "Daniel Reyes",
    slug: "daniel-reyes",
    job_title: "Sales Enablement Manager",
    bio: "Daniel trains sales teams on discovery, outbound and deal strategy. Before enablement he spent eight years carrying a quota in SaaS.",
    twitter: "",
    linkedin: "",
    color: "#2364AA",
  },
  {
    name: "Omar Siddiqui",
    slug: "omar-siddiqui",
    job_title: "Senior Software Engineer",
    bio: "Omar builds fast, accessible web applications with React and Next.js and writes about the tools that make teams more productive.",
    twitter: "",
    linkedin: "",
    color: "#6A4C93",
  },
];

export const seedCategories = [
  {
    name: "Marketing",
    slug: "marketing",
    color: "#E4572E",
    description: "SEO, content, email and social strategies to grow your audience and generate demand.",
    meta_title: "Marketing Guides & Strategies",
    meta_description: "Practical marketing guides on SEO, content marketing, email and social media to help you grow your audience and generate more leads.",
  },
  {
    name: "Sales",
    slug: "sales",
    color: "#2364AA",
    description: "Prospecting, discovery and closing techniques from people who carry a quota.",
    meta_title: "Sales Tips, Scripts & Strategies",
    meta_description: "Sales advice on prospecting, cold email, discovery calls and closing deals, written by sales leaders and enablement experts.",
  },
  {
    name: "Business",
    slug: "business",
    color: "#1F7A5A",
    description: "Strategy, leadership and operations for growing companies.",
    meta_title: "Business Growth, Leadership & Strategy",
    meta_description: "Business guides on strategy, leadership, goal setting and customer retention to help small and growing companies scale.",
  },
  {
    name: "Technology",
    slug: "technology",
    color: "#6A4C93",
    description: "Web development, tools and the technology behind modern websites.",
    meta_title: "Technology & Web Development Articles",
    meta_description: "Articles on web development, Next.js, React, TypeScript and the tools that help teams build fast, SEO-friendly websites.",
  },
];

export interface SeedPost {
  title: string;
  slug: string;
  category: string;
  author: string;
  tags: string[];
  focus_keyword: string;
  meta_title: string;
  meta_description: string;
  excerpt: string;
  image_alt: string;
  featured?: boolean;
  daysAgo: number;
  content: string;
}

export const seedPosts: SeedPost[] = [
  {
    title: "How to Write Blog Posts That Rank on Google: A Step-by-Step Guide",
    slug: "write-blog-posts-that-rank",
    category: "marketing",
    author: "sara-malik",
    tags: ["SEO", "Content Marketing", "Blogging"],
    focus_keyword: "blog posts that rank",
    meta_title: "How to Write Blog Posts That Rank on Google (Step by Step)",
    meta_description: "Learn how to write blog posts that rank on Google: choose the right keyword, match search intent, structure your article and earn links. A practical guide.",
    excerpt: "Ranking is not luck. This guide walks through keyword choice, search intent, structure and promotion so every article you publish has a real chance on page one.",
    image_alt: "Abstract illustration of a search results page with an article rising to the top",
    featured: true,
    daysAgo: 1,
    content: `
<p>Writing blog posts that rank on Google comes down to one idea: publish the most useful answer to a specific question, then make it easy for search engines to understand. Everything in this guide supports that idea, from choosing a keyword to promoting the finished piece.</p>
<h2>Start with one search query, not a topic</h2>
<p>A topic like “email marketing” is too broad to rank for. A query like “how to clean an email list” describes a real person with a real problem. Pick one primary keyword per article and give it a page of its own. If two of your posts chase the same query they compete with each other, and usually neither wins.</p>
<p>Good keywords share three traits:</p>
<ul>
<li><strong>Clear intent.</strong> You can tell what the searcher wants to do next.</li>
<li><strong>Realistic competition.</strong> The current top results are beatable on depth or freshness.</li>
<li><strong>Business relevance.</strong> Someone searching it could become a reader, subscriber or customer.</li>
</ul>
<h2>Match the search intent before you write</h2>
<p>Search the keyword and study the first page. Are the results step-by-step guides, lists, product pages or definitions? Google is showing you the format it believes satisfies the query. If every result is a checklist, a 3,000-word essay will struggle. Google’s own <a href="https://developers.google.com/search/docs/fundamentals/creating-helpful-content">guidance on helpful content</a> is worth reading before you plan any article.</p>
<h2>Structure blog posts that rank for skimmers</h2>
<p>Most readers scan before they read. Use a clear H2 for every major step, keep paragraphs to three or four sentences, and put the direct answer near the top. Structure also helps Google pull featured snippets and jump links from your page.</p>
<ol>
<li>Answer the question in the first paragraph.</li>
<li>Break the method into steps, each with its own subheading.</li>
<li>Add examples, screenshots or data that prove each step works.</li>
<li>Close with a short summary and a next step for the reader.</li>
</ol>
<h2>Write the title and meta description last</h2>
<p>Once the article exists you know what it delivers. Write an SEO title under 60 characters that includes the keyword near the start, and a meta description of 120–160 characters that promises a specific outcome. These two lines are your advert in the search results; they decide whether people click.</p>
<h2>Link internally and cite your sources</h2>
<p>Every new article should link to two or three related posts on your site, and older posts should link back to it. Internal links pass authority and help crawlers discover new pages. If you are also running outreach, our guide to <a href="/blog/cold-email-that-gets-replies">writing cold emails that get replies</a> covers how to ask for links without sounding spammy.</p>
<blockquote><p>The best SEO strategy is still the simplest: be the page that ends the search.</p></blockquote>
<h2>Update what already works</h2>
<p>Ranking is not a one-time event. Review your top articles every few months, refresh outdated examples, add new sections that searchers now expect and update the modified date. Fresh, accurate pages tend to hold their positions longer than neglected ones.</p>
<p>Follow these steps consistently and each article you publish adds to a library of blog posts that rank, bringing in readers long after the publish date.</p>`,
  },
  {
    title: "How to Build an Email Newsletter People Actually Read",
    slug: "build-an-email-newsletter",
    category: "marketing",
    author: "sara-malik",
    tags: ["Email Marketing", "Content Marketing"],
    focus_keyword: "email newsletter",
    meta_title: "How to Build an Email Newsletter People Actually Read",
    meta_description: "Build an email newsletter that people open every week. Define a clear promise, choose a format, grow your list ethically and measure what matters.",
    excerpt: "Most newsletters die in the promotions tab. Here is how to define a clear promise, pick a sustainable format and grow a list of readers who look forward to every issue.",
    image_alt: "Illustration of an envelope surrounded by geometric shapes representing a newsletter",
    daysAgo: 4,
    content: `
<p>An email newsletter is the one channel you fully own. No algorithm decides whether your subscribers see it. That freedom comes with a responsibility: every issue has to be worth opening, or people quietly stop reading.</p>
<h2>Define the promise of your email newsletter</h2>
<p>Finish this sentence before you send anything: “Subscribe and every week you will get…”. A specific promise such as “one practical SEO tactic you can apply in 15 minutes” beats a vague one like “news and updates”. The promise guides what you include and, just as importantly, what you leave out.</p>
<h2>Pick a format you can sustain</h2>
<p>Consistency matters more than length. Three formats work well for most teams:</p>
<ul>
<li><strong>The curated digest:</strong> five links with a sentence on why each matters.</li>
<li><strong>The single essay:</strong> one idea explored in depth, usually adapted from a blog post.</li>
<li><strong>The hybrid:</strong> a short lead story followed by quick links and one call to action.</li>
</ul>
<h2>Grow your list the right way</h2>
<p>Place a simple sign-up form at the end of every article, where interested readers already are. Offer something useful in exchange, such as a checklist that pairs with your most popular post. Always use clear consent and never buy lists; purchased addresses damage your sender reputation and break privacy laws in many countries.</p>
<h2>Write subject lines that earn the open</h2>
<p>Treat the subject line like a headline. Be specific, keep it short enough to read on a phone and avoid tricks that the content does not deliver. The same principles behind <a href="/blog/write-blog-posts-that-rank">writing blog posts that rank</a> apply here: make a clear promise and keep it.</p>
<h2>Measure what actually matters</h2>
<p>Open rates have become unreliable because many email apps preload images. Focus instead on clicks, replies and how many readers stay subscribed after 90 days. If people reply to your newsletter, you have built something rare.</p>
<p>Start small, send on a predictable schedule and keep the promise you made on the sign-up form. That is how an email newsletter turns readers into a loyal audience.</p>`,
  },
  {
    title: "How to Write a Cold Email That Gets Replies",
    slug: "cold-email-that-gets-replies",
    category: "sales",
    author: "daniel-reyes",
    tags: ["Prospecting", "Email Marketing", "Sales Scripts"],
    focus_keyword: "cold email",
    meta_title: "How to Write a Cold Email That Gets Replies (With Template)",
    meta_description: "Learn how to write a cold email that gets replies: research the prospect, lead with their problem, keep it short and end with one easy question.",
    excerpt: "Cold email still works when it is relevant, short and about the buyer. A simple four-part structure you can adapt for any prospect.",
    image_alt: "Illustration of a paper plane email flying towards an open inbox",
    daysAgo: 6,
    content: `
<p>A cold email gets a reply when the reader believes, within five seconds, that you understand their situation. Length, clever openers and fancy templates matter far less than relevance.</p>
<h2>Research one specific trigger</h2>
<p>Look for a reason to write today: a new hire, a funding announcement, a product launch or a job posting that hints at a problem you solve. One genuine observation beats three generic compliments.</p>
<h2>Use a four-part cold email structure</h2>
<ol>
<li><strong>Observation:</strong> what you noticed about them.</li>
<li><strong>Problem:</strong> the challenge that usually follows that situation.</li>
<li><strong>Proof:</strong> one short line on how you helped a similar company.</li>
<li><strong>Question:</strong> a low-effort ask, such as “Worth a quick chat next week?”</li>
</ol>
<h2>Keep it under 100 words</h2>
<p>Most prospects read email on their phone. If your message needs scrolling, it is too long. Cut adjectives, remove your company history and delete anything the reader does not need to decide whether to reply.</p>
<h2>Follow up with new value</h2>
<p>Many replies arrive after the second or third touch. Each follow-up should add something new, such as a relevant article, a short insight or a different angle on the problem, rather than “just bumping this to the top of your inbox”.</p>
<p>When the prospect agrees to talk, prepare for the conversation with our <a href="/blog/discovery-call-questions">discovery call questions</a>. And always respect opt-outs; regulations such as the <a href="https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business">CAN-SPAM Act</a> set clear rules for commercial email.</p>`,
  },
  {
    title: "8 Discovery Call Questions That Uncover Real Buying Intent",
    slug: "discovery-call-questions",
    category: "sales",
    author: "daniel-reyes",
    tags: ["Sales Scripts", "Discovery"],
    focus_keyword: "discovery call questions",
    meta_title: "8 Discovery Call Questions That Uncover Buying Intent",
    meta_description: "Use these 8 discovery call questions to understand your prospect’s problem, urgency, budget and decision process, and qualify deals with confidence.",
    excerpt: "A great discovery call feels like a conversation, not an interrogation. These eight questions reveal the problem, the stakes and how the buyer will decide.",
    image_alt: "Illustration of two speech bubbles connected by a line representing a sales conversation",
    daysAgo: 9,
    content: `
<p>The best discovery call questions get prospects talking about their world, not your product. Your goal is to understand the problem well enough that the buyer feels understood, and to learn whether a deal is realistic.</p>
<h2>Questions about the problem</h2>
<ol>
<li><strong>“What prompted you to take this call now?”</strong> Reveals the trigger and urgency.</li>
<li><strong>“How are you handling this today?”</strong> Shows the current process and its workarounds.</li>
<li><strong>“What happens if nothing changes in the next six months?”</strong> Quantifies the cost of inaction.</li>
</ol>
<h2>Questions about impact</h2>
<ol start="4">
<li><strong>“Who else feels this problem?”</strong> Maps the stakeholders affected.</li>
<li><strong>“How would you measure success?”</strong> Gives you the buyer’s own success criteria.</li>
</ol>
<h2>Questions about the decision</h2>
<ol start="6">
<li><strong>“How have you bought similar tools before?”</strong> Uncovers the real buying process.</li>
<li><strong>“Is there budget set aside, or would this need a business case?”</strong> Tests feasibility without being blunt.</li>
<li><strong>“What would stop this from moving forward?”</strong> Surfaces objections while you can still address them.</li>
</ol>
<h2>How to use these discovery call questions</h2>
<p>Do not read them like a script. Pick the three or four that fit the conversation, listen more than you talk and ask follow-ups such as “Can you give me an example?”. Summarise what you heard at the end; buyers trust sellers who can describe their problem accurately.</p>
<p>Booking the meeting is the first hurdle. If you need more of them, start with our guide on <a href="/blog/cold-email-that-gets-replies">how to write a cold email that gets replies</a>.</p>`,
  },
  {
    title: "How to Set OKRs Your Team Will Actually Use",
    slug: "how-to-set-okrs",
    category: "business",
    author: "sara-malik",
    tags: ["Leadership", "Goal Setting", "Strategy"],
    focus_keyword: "set OKRs",
    meta_title: "How to Set OKRs Your Team Will Actually Use",
    meta_description: "Learn how to set OKRs that guide real decisions: write inspiring objectives, measurable key results and run a simple weekly check-in rhythm.",
    excerpt: "OKRs fail when they become a spreadsheet nobody opens. A lightweight way to set objectives and key results that shape weekly decisions.",
    image_alt: "Illustration of a target with concentric circles and an arrow in the centre",
    daysAgo: 12,
    content: `
<p>Teams that set OKRs well use them every week to decide what to work on and what to ignore. Teams that set them poorly write them once a quarter and forget them. The difference is mostly in how the goals are written and reviewed.</p>
<h2>What OKRs are</h2>
<p>An <strong>objective</strong> is a qualitative, inspiring statement of where you want to be. <strong>Key results</strong> are two to four measurable outcomes that prove you got there. The framework was popularised by Andy Grove at Intel and later at Google; <a href="https://www.whatmatters.com/faqs/okr-meaning-definition-example">What Matters</a> has a good primer on its history.</p>
<h2>How to set OKRs in five steps</h2>
<ol>
<li><strong>Start from strategy.</strong> Ask what must be true by the end of the quarter for the year to succeed.</li>
<li><strong>Write one to three objectives.</strong> More than three means nothing is a priority.</li>
<li><strong>Make key results outcomes, not tasks.</strong> “Increase trial-to-paid conversion from 8% to 11%” beats “Launch onboarding emails”.</li>
<li><strong>Assign one owner per key result.</strong> Shared ownership often means no ownership.</li>
<li><strong>Agree on a confidence score.</strong> Rate each key result weekly from 0 to 10.</li>
</ol>
<h2>Run a weekly check-in</h2>
<p>Spend 15 minutes each week updating confidence scores and discussing only the key results that dropped. This keeps OKRs alive without adding another long meeting.</p>
<h2>Common mistakes</h2>
<ul>
<li>Turning every task into a key result.</li>
<li>Tying OKRs directly to bonuses, which encourages sandbagging.</li>
<li>Changing objectives mid-quarter without reflection.</li>
</ul>
<p>OKRs pair well with a focus on existing customers. For ideas on retention goals, see our <a href="/blog/customer-retention-strategies">customer retention strategies</a>.</p>`,
  },
  {
    title: "7 Customer Retention Strategies for Small Businesses",
    slug: "customer-retention-strategies",
    category: "business",
    author: "daniel-reyes",
    tags: ["Customer Success", "Strategy"],
    focus_keyword: "customer retention strategies",
    meta_title: "7 Customer Retention Strategies for Small Businesses",
    meta_description: "Keep more customers with these 7 customer retention strategies for small businesses, from smarter onboarding to loyalty programmes and feedback loops.",
    excerpt: "Winning a new customer usually costs more than keeping one. Seven practical customer retention strategies you can start this month.",
    image_alt: "Illustration of interlocking circles symbolising lasting customer relationships",
    daysAgo: 15,
    content: `
<p>Acquiring a new customer usually costs more than keeping an existing one, yet many small businesses spend most of their energy on acquisition. These customer retention strategies help you keep the customers you have already worked hard to win.</p>
<h2>1. Nail the first 30 days</h2>
<p>Customers decide early whether they made the right choice. Map the onboarding journey and make sure every new customer reaches their first meaningful result quickly.</p>
<h2>2. Ask for feedback and act on it</h2>
<p>Short surveys after key moments reveal friction you cannot see from inside. Close the loop by telling customers what you changed because of their input.</p>
<h2>3. Personalise communication</h2>
<p>Use what you know about each customer’s goals to send relevant tips rather than generic announcements. An <a href="/blog/build-an-email-newsletter">email newsletter</a> segmented by customer type is a simple start.</p>
<h2>4. Reward loyalty</h2>
<p>Loyalty programmes do not need to be complex. Early access, small discounts or a thank-you note on an anniversary all signal that you value long-term customers.</p>
<h2>5. Watch for warning signs</h2>
<p>Falling usage, unanswered emails or more support tickets often come before a cancellation. Define these signals and reach out before the customer decides to leave.</p>
<h2>6. Make support effortless</h2>
<p>Fast, friendly support is one of the strongest customer retention strategies. Publish clear help articles and make it easy to reach a real person.</p>
<h2>7. Measure retention every month</h2>
<p>Track customer retention rate and revenue retention monthly. Setting a quarterly goal is easier with a clear framework; see <a href="/blog/how-to-set-okrs">how to set OKRs your team will use</a>.</p>`,
  },
  {
    title: "Why Next.js Is a Strong Choice for SEO-Friendly Websites",
    slug: "nextjs-seo",
    category: "technology",
    author: "omar-siddiqui",
    tags: ["Next.js", "SEO", "Web Development"],
    focus_keyword: "Next.js SEO",
    meta_title: "Next.js SEO: Why It’s a Strong Choice for Fast Websites",
    meta_description: "Next.js SEO explained: server rendering, the Metadata API, image optimisation and sitemaps help you build fast websites that search engines can crawl.",
    excerpt: "Server rendering, built-in metadata, image optimisation and sitemaps make Next.js a natural fit for content sites that need to rank.",
    image_alt: "Illustration of layered geometric blocks representing a fast website architecture",
    daysAgo: 18,
    content: `
<p>Next.js SEO starts with a simple advantage: pages are rendered on the server, so search engines receive complete HTML instead of an empty shell waiting for JavaScript. On top of that, the framework ships tools that cover most technical SEO needs.</p>
<h2>Server rendering and static generation</h2>
<p>With the App Router, pages are Server Components by default. Content is rendered ahead of time or on the server and cached, which means fast first loads and HTML that crawlers can read immediately.</p>
<h2>The Metadata API</h2>
<p>Titles, descriptions, canonical URLs, Open Graph and Twitter cards are defined in code with <code>generateMetadata</code>. Each page can build its tags from its own data, so every article gets unique, accurate metadata. The <a href="https://nextjs.org/docs/app/getting-started/metadata-and-og-images">Next.js metadata documentation</a> covers every option.</p>
<h2>Core Web Vitals out of the box</h2>
<ul>
<li><strong>Images:</strong> the Image component resizes, lazy-loads and serves modern formats.</li>
<li><strong>Fonts:</strong> self-hosted fonts with no layout shift.</li>
<li><strong>Scripts:</strong> third-party scripts load without blocking rendering.</li>
</ul>
<h2>Sitemaps, robots and structured data</h2>
<p>A <code>sitemap.ts</code> file can list every published post automatically, and <code>robots.ts</code> controls crawling. Adding JSON-LD structured data helps Google understand articles, authors and breadcrumbs.</p>
<p>Next.js also works well with the rest of a modern stack: <a href="/blog/getting-started-with-tailwind-css">Tailwind CSS v4</a> for styling and <a href="/blog/mastering-typescript">TypeScript for React</a> for safer components.</p>
<p>Good technical foundations still need good content. Our guide on <a href="/blog/write-blog-posts-that-rank">writing blog posts that rank</a> covers the editorial side of Next.js SEO.</p>`,
  },
  {
    title: "Getting Started with Tailwind CSS v4",
    slug: "getting-started-with-tailwind-css",
    category: "technology",
    author: "omar-siddiqui",
    tags: ["Tailwind CSS", "CSS", "Web Development"],
    focus_keyword: "Tailwind CSS v4",
    meta_title: "Getting Started with Tailwind CSS v4: A Beginner’s Guide",
    meta_description: "Get started with Tailwind CSS v4: install it, configure your theme in CSS, and learn the new features that make styling modern web apps faster.",
    excerpt: "Tailwind CSS v4 moves configuration into CSS and ships a much faster engine. What changed and how to start a new project.",
    image_alt: "Illustration of colourful utility blocks arranged in a grid",
    daysAgo: 22,
    content: `
<p>Tailwind CSS v4 is a ground-up rewrite of the popular utility-first framework. It is faster, needs less configuration and leans on modern CSS features that browsers now support well.</p>
<h2>What is new in Tailwind CSS v4</h2>
<ul>
<li><strong>CSS-first configuration:</strong> define your theme with <code>@theme</code> directly in your stylesheet.</li>
<li><strong>A faster engine:</strong> full builds and incremental rebuilds are noticeably quicker.</li>
<li><strong>Automatic content detection:</strong> no need to list template paths.</li>
<li><strong>Modern CSS:</strong> cascade layers, custom properties and <code>color-mix()</code> under the hood.</li>
</ul>
<h2>Installing Tailwind CSS v4</h2>
<p>In most projects you install the package and import it at the top of your main CSS file with <code>@import "tailwindcss";</code>. The <a href="https://tailwindcss.com/docs/installation">official installation guide</a> has instructions for Vite, Next.js and other tools.</p>
<h2>Customising your theme</h2>
<p>Brand colours, fonts and spacing live in CSS variables declared in an <code>@theme</code> block. Every variable you add becomes a utility class automatically, which keeps your design system in one place.</p>
<h2>Should you upgrade?</h2>
<p>New projects should start on v4. For existing projects, the official upgrade tool handles most changes. Pair it with a framework that renders on the server, as described in <a href="/blog/nextjs-seo">why Next.js is great for SEO</a>, for fast, well-styled pages.</p>`,
  },
  {
    title: "Mastering TypeScript for Modern React Apps",
    slug: "mastering-typescript",
    category: "technology",
    author: "omar-siddiqui",
    tags: ["TypeScript", "React", "Web Development"],
    focus_keyword: "TypeScript for React",
    meta_title: "Mastering TypeScript for React: Best Practices for 2026",
    meta_description: "Use TypeScript for React the right way: type props and state, use generics for reusable components, and turn on strict mode to catch bugs early.",
    excerpt: "Typed props, generics and strict mode catch bugs before your users do. The TypeScript patterns that matter most in React projects.",
    image_alt: "Illustration of nested brackets and blocks representing typed code components",
    daysAgo: 26,
    content: `
<p>TypeScript for React has gone from optional to expected. Static types catch mistakes while you type, document how components should be used and make large refactors far less risky.</p>
<h2>Type your props clearly</h2>
<p>Describe each component’s props with an interface or type alias. Mark optional props explicitly and prefer specific unions such as <code>"primary" | "secondary"</code> over plain strings.</p>
<h2>Let inference do the work</h2>
<p>You rarely need to annotate everything. State hooks, return values and event handlers usually infer the right type. Add annotations where they clarify intent, such as at module boundaries and API responses.</p>
<h2>Use generics for reusable components</h2>
<p>Lists, tables and selects often work with many data types. Generic components keep them flexible without falling back to <code>any</code>.</p>
<h2>Turn on strict mode</h2>
<ol>
<li>Enable <code>"strict": true</code> in <code>tsconfig.json</code>.</li>
<li>Fix errors file by file instead of all at once.</li>
<li>Ban <code>any</code> with a lint rule and use <code>unknown</code> when a type is truly unknown.</li>
</ol>
<p>The <a href="https://www.typescriptlang.org/docs/handbook/intro.html">TypeScript handbook</a> is the best reference for deeper topics. For a framework that embraces TypeScript, see <a href="/blog/nextjs-seo">why Next.js is a strong choice for SEO</a>.</p>`,
  },
];

export const seedPages = [
  {
    title: "About Us",
    slug: "about",
    meta_title: "About Us",
    meta_description: "Learn who writes this blog, what we cover and how we research and review every article we publish.",
    content: `
<p>We publish practical guides on marketing, sales, business and technology. Every article is written by a practitioner and reviewed for accuracy before it goes live.</p>
<h2>Our editorial standards</h2>
<ul>
<li>We cite original sources and link to them.</li>
<li>We update popular articles regularly and show the last updated date.</li>
<li>We clearly label sponsored content.</li>
</ul>
<h2>Write for us</h2>
<p>Have expertise to share? Reach out through our <a href="/contact">contact page</a>.</p>`,
  },
  {
    title: "Contact",
    slug: "contact",
    meta_title: "Contact Us",
    meta_description: "Get in touch with our editorial team about partnerships, corrections or writing for the blog.",
    content: `
<p>We would love to hear from you. For editorial questions, corrections or partnership enquiries, email us at <a href="mailto:hello@example.com">hello@example.com</a>.</p>
<p>We usually reply within two business days.</p>`,
  },
  {
    title: "Privacy Policy",
    slug: "privacy-policy",
    meta_title: "Privacy Policy",
    meta_description: "How we collect, use and protect information when you read our blog or subscribe to our newsletter.",
    content: `
<p><em>Replace this sample text with a privacy policy that reflects your actual practices and applicable laws.</em></p>
<h2>Information we collect</h2>
<p>When you subscribe to our newsletter we store your email address. We may use privacy-friendly analytics to understand which articles are read.</p>
<h2>How we use it</h2>
<p>We use your email address only to send the newsletter you asked for. You can unsubscribe at any time.</p>
<h2>Contact</h2>
<p>Questions about this policy? Visit our <a href="/contact">contact page</a>.</p>`,
  },
];

export const seedAuthorExpertise: Record<string, string> = {
  "sara-malik": "SEO, Content marketing, Email marketing, Editorial strategy",
  "daniel-reyes": "B2B sales, Prospecting, Discovery calls, Customer retention",
  "omar-siddiqui": "Next.js, React, TypeScript, Web performance",
};

export interface SeedExtras {
  secondary: string;
  takeaways: string[];
  faqs: { q: string; a: string }[];
}

// Related keywords, key takeaways and FAQs for each sample post, keyed by slug.
export const seedExtras: Record<string, SeedExtras> = {
  "write-blog-posts-that-rank": {
    secondary: "search intent, primary keyword, meta description, internal links",
    takeaways: [
      "Target one primary keyword per article and give it its own page.",
      "Study the first page of Google to match search intent before writing.",
      "Answer the question in the first paragraph, then structure the rest with clear H2 headings.",
      "Add internal links and refresh your best articles every few months.",
    ],
    faqs: [
      { q: "How long does it take for a blog post to rank on Google?", a: "Most new articles take between a few weeks and several months to settle into their positions. Established sites with strong internal links tend to see results sooner. Keep improving the article while you wait: update examples, add missing sections and link to it from related posts." },
      { q: "How many words should a blog post be to rank?", a: "There is no required length. The right length is whatever fully answers the search. Look at the pages that already rank for your keyword; if they are detailed guides, a 300-word post will struggle. Most competitive topics need at least 1,000 words of useful content." },
      { q: "How many keywords should one blog post target?", a: "Choose one primary keyword and a handful of closely related phrases. Trying to rank one article for several unrelated queries weakens it for all of them. Give each distinct search intent its own page." },
    ],
  },
  "build-an-email-newsletter": {
    secondary: "subject lines, sign-up form, email list",
    takeaways: [
      "Make a specific promise on the sign-up form and keep it in every issue.",
      "Choose a format you can send consistently, even on busy weeks.",
      "Grow your email list with consent; never buy addresses.",
      "Judge success by clicks, replies and retention rather than open rates.",
    ],
    faqs: [
      { q: "How often should I send an email newsletter?", a: "Weekly works well for most blogs because it is frequent enough to stay familiar and realistic to sustain. Whatever you choose, be consistent. A reliable fortnightly newsletter beats a weekly one that disappears for a month." },
      { q: "What is a good length for a newsletter?", a: "Short enough to finish in a few minutes. Many successful newsletters are 200 to 500 words with links to longer articles. If an idea needs more room, publish it on your blog and link to it." },
      { q: "How do I get my first 100 subscribers?", a: "Add a sign-up form to the end of every article, tell your existing contacts and social followers, and offer one genuinely useful resource in exchange for subscribing. Early growth comes from people who already know your work." },
    ],
  },
  "cold-email-that-gets-replies": {
    secondary: "cold outreach, follow-up, subject line",
    takeaways: [
      "Open with one specific observation about the prospect, not about you.",
      "Follow the four-part structure: observation, problem, proof, question.",
      "Keep every cold email under 100 words.",
      "Each follow-up should add new value instead of repeating the first message.",
    ],
    faqs: [
      { q: "How long should a cold email be?", a: "Aim for 50 to 100 words. Short messages are easier to read on a phone and make your request clear. If you need to scroll to finish reading it, cut it down." },
      { q: "How many follow-up emails should I send?", a: "Two or three follow-ups spaced a few days apart is a sensible limit for most prospects. Each one should offer something new, such as a relevant example or insight. Stop when someone asks you to, and always honour opt-outs." },
      { q: "What is a good subject line for cold outreach?", a: "A short, specific line that sounds like it came from a colleague works best, for example a reference to the prospect's recent launch or role. Avoid clickbait and all capitals, which trigger spam filters and distrust." },
    ],
  },
  "discovery-call-questions": {
    secondary: "sales qualification, buying process, open-ended questions",
    takeaways: [
      "Use discovery to understand the buyer's problem, not to pitch.",
      "Ask about the trigger, the current process and the cost of doing nothing.",
      "Learn how the company has bought similar tools before.",
      "Summarise what you heard before ending the call.",
    ],
    faqs: [
      { q: "How long should a discovery call last?", a: "Thirty minutes is enough for most first conversations. That leaves time for introductions, ten to fifteen minutes of open-ended questions, a short summary and agreeing on a next step." },
      { q: "What is the goal of a discovery call?", a: "To learn whether the prospect has a problem you can solve, how urgent it is and how a buying decision would be made. A good call also leaves the buyer feeling understood, which builds trust for the rest of the sales process." },
      { q: "How many questions should I ask?", a: "Quality matters more than quantity. Four or five well-chosen, open-ended questions with thoughtful follow-ups reveal more than a checklist of twenty. Let the prospect do most of the talking." },
    ],
  },
  "how-to-set-okrs": {
    secondary: "objectives and key results, key results, weekly check-in",
    takeaways: [
      "Limit each team to one to three objectives per quarter.",
      "Write key results as measurable outcomes, not tasks.",
      "Give every key result a single owner.",
      "Review confidence scores in a 15-minute weekly check-in.",
    ],
    faqs: [
      { q: "What does OKR stand for?", a: "OKR stands for objectives and key results. The objective describes what you want to achieve, and the key results are the measurable outcomes that show whether you achieved it." },
      { q: "How many OKRs should a team have?", a: "One to three objectives per quarter, each with two to four key results. More than that spreads attention too thinly and makes weekly reviews slow." },
      { q: "What is the difference between OKRs and KPIs?", a: "KPIs track the ongoing health of the business, such as monthly revenue or churn. OKRs describe a change you want to make in a set period. A KPI that needs to improve can become the key result of an OKR." },
    ],
  },
  "customer-retention-strategies": {
    secondary: "customer loyalty, retention rate, onboarding",
    takeaways: [
      "The first 30 days decide whether many customers stay.",
      "Ask for feedback and tell customers what you changed.",
      "Watch for warning signs such as falling usage.",
      "Measure your retention rate every month.",
    ],
    faqs: [
      { q: "What is a good customer retention rate?", a: "It varies widely by industry and business model, so compare yourself with similar companies and with your own past results. The trend matters most: a retention rate that improves quarter after quarter shows your efforts are working." },
      { q: "How do you calculate customer retention rate?", a: "Take the number of customers at the end of a period, subtract the new customers gained during it, divide by the number you had at the start and multiply by 100. Track it monthly so you spot changes early." },
      { q: "Why is retention cheaper than acquisition?", a: "Existing customers already know and trust you, so keeping them needs less marketing and sales effort than winning a stranger. Loyal customers also tend to buy more over time and recommend you to others." },
    ],
  },
  "nextjs-seo": {
    secondary: "server rendering, Metadata API, Core Web Vitals, structured data",
    takeaways: [
      "Server rendering gives search engines complete HTML on the first request.",
      "The Metadata API creates unique titles, descriptions and canonical URLs per page.",
      "Built-in image and font optimisation improves Core Web Vitals.",
      "Sitemaps, robots rules and structured data can all be generated from your content.",
    ],
    faqs: [
      { q: "Is Next.js good for SEO?", a: "Yes. Pages are rendered on the server or ahead of time, so crawlers receive full HTML. The framework also includes tools for metadata, sitemaps, image optimisation and fast loading, which cover most technical SEO requirements." },
      { q: "Does Google index client-side rendered React apps?", a: "Google can render JavaScript, but it takes extra time and resources, and other search engines and social previews handle it less reliably. Server rendering removes that risk because the content is in the initial HTML." },
      { q: "How do I add structured data in Next.js?", a: "Render a script tag with the type application/ld+json inside your page component and fill it with a schema.org object such as Article or BreadcrumbList. Validate the result with Google's Rich Results Test." },
    ],
  },
  "getting-started-with-tailwind-css": {
    secondary: "utility-first, @theme, CSS variables",
    takeaways: [
      "Tailwind CSS v4 moves configuration from JavaScript into your CSS file.",
      "The new engine makes builds noticeably faster.",
      "Theme values declared with @theme become utility classes automatically.",
      "Start new projects on v4 and use the upgrade tool for existing ones.",
    ],
    faqs: [
      { q: "Do I still need a tailwind.config.js file in v4?", a: "No. In v4 you configure your theme directly in CSS using the @theme directive. A JavaScript config is still supported for projects that are migrating, but new projects do not need one." },
      { q: "Is Tailwind CSS v4 faster than v3?", a: "Yes. The engine was rewritten for performance, so both full builds and incremental rebuilds finish much faster, which is most noticeable on large projects." },
      { q: "What is a utility-first CSS framework?", a: "A framework that gives you small single-purpose classes, such as padding or text colour, that you combine in your markup. You style components without writing custom CSS for each one." },
    ],
  },
  "mastering-typescript": {
    secondary: "typed props, generics, strict mode",
    takeaways: [
      "Type component props with clear interfaces and specific unions.",
      "Let TypeScript infer types where it can and annotate at boundaries.",
      "Use generics to keep reusable components flexible and safe.",
      "Turn on strict mode and avoid any.",
    ],
    faqs: [
      { q: "Should I use TypeScript with React?", a: "For most projects, yes. Types catch mistakes before the code runs, make components easier to use correctly and give you reliable autocomplete. The setup cost is small because modern frameworks support TypeScript out of the box." },
      { q: "Should I use an interface or a type for props?", a: "Either works. Interfaces are convenient for object shapes that may be extended, while type aliases are needed for unions. Pick one convention for your team and apply it consistently." },
      { q: "What does strict mode do in TypeScript?", a: "It enables a group of stricter checks, including catching values that might be null or undefined and variables that would otherwise silently become any. It finds more bugs at compile time." },
    ],
  },
};
