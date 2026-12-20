/* What should I charge? - every word and number from SCRIPT.md (Dec 17, 2026).
   Every page reads from this file. Change words here, nowhere else.
   Words not in SCRIPT.md are marked  // ADDED  so they can be reviewed. */
(function (root) {
  "use strict";

  var C = {};

  C.title = "What should I charge?";
  C.label = "Portfolio sample, built with fictional data. Not affiliated with the Indigenous Prosperity Foundation.";
  C.coDev = "A real version of this module would be co-developed with Indigenous knowledge keepers, IPF staff and community reviewers. This sample uses fictional people and leaves the community voice segment empty on purpose rather than invent it.";
  C.byline = "Design, script and storyboard: Zulqar Nayen.";
  C.coDevHome = "The people in this sample are fictional and deliberately generic. In a real IPF module the people, places and businesses would be chosen with the community.";   // round 2 brief F

  /* ---------- Cast ---------- */
  C.cast = {
    leah:  { name: "Leah Martin", first: "Leah",  intro: "Leah is 24. She photographs graduations, family portraits and community events.", face: "leah_face" },
    dana:  { name: "Dana Ross",   first: "Dana",  intro: "Dana coaches new business owners in the program. She's your guide today.", face: "dana_face" },
    marc:  { name: "Marc Gagnon", first: "Marc",  intro: "Marc runs events at Lakeview College. He has a budget and a boss.", face: "marc_face" },
    tyler: { name: "Tyler Cole",  first: "Tyler", intro: "Tyler builds pine planter boxes and sells them at a weekend market.", face: "tyler_face" },
    sam:   { name: "Sam Bennett", first: "Sam",   intro: "Sam's daughter Maya graduates this month.", face: "sam_face", initial: "S" }   // round 2: message contact only, no voice
  };

  /* ---------- Voice lines (VO(speaker, id)) ---------- */
  C.lines = {
    h1: { who: "dana", text: "This is Leah Martin. She's twenty-four, and she photographs graduations, family portraits and community events." },
    h2: { who: "dana", text: "She's booked almost every weekend, and people love her photos." },
    h3: { who: "leah", text: "So why can't I pay my phone bill?" },
    h4: { who: "dana", text: "Leah charges a hundred and fifty dollars for a two-hour graduation shoot. It felt fair when she picked it." },
    w1: { who: "dana", text: "Hi, I'm Dana. I coach new business owners in the program. Let's follow one of Leah's graduation shoots and count what it really takes." },
    w2: { who: "dana", text: "On the booking, it says two hours." },
    w3: { who: "dana", text: "But first she drives there and back. That's an hour." },
    w4: { who: "dana", text: "Then the editing. Sorting, colour and retouching a hundred photos takes her three and a half hours." },
    w5: { who: "dana", text: "Then the messages, the invoice and the online gallery. Another half hour. That's seven hours of work, not two." },
    w6: { who: "dana", text: "The job has costs too. Gas and parking, about eighteen dollars. Her camera will wear out, so each job should pay a share of it. Same for her software, her phone and her insurance." },
    w7: { who: "dana", text: "Take those out of a hundred and fifty dollars, and Leah is paying herself less than fifteen dollars an hour. That's under minimum wage." },
    w8: { who: "leah", text: "I'm earning less than I would at a coffee shop." },
    w9: { who: "dana", text: "Here's the good news. Pricing isn't a feeling. It's a few steps you can learn, and then you can explain your price to anyone. Let's build Leah's price together." },
    t0: { who: "dana", text: "This is the Price Builder. It's the same worksheet you'll take with you at the end. Leah's notes are on the left. Fill in one box at a time, and I'll help if you get stuck." },
    t1: { who: "dana", text: "Start with time. The shoot is two hours. Find her editing, driving and admin time in her notes and add them." },
    t1ok: { who: "dana", text: "Seven hours. That's the number most people miss." },
    t1no: { who: "dana", text: "That's the shoot only. Her notes list three more jobs after the event." },
    t1nudge: { who: "dana", text: "Look at Leah's notes, right after \"Booked: 2 hrs.\"" },
    t2: { who: "dana", text: "Now put a pay rate on those hours. Leah chose twenty-five dollars an hour. Type it in." },
    t2ok: { who: "dana", text: "Seven hours at twenty-five dollars is a hundred and seventy-five dollars. That's her pay, and it isn't the price yet." },
    t2low: { who: "dana", text: "That's under minimum wage. Pay yourself at least what you'd earn working for someone else." },
    t3: { who: "dana", text: "Next, the costs of the job. For her gear, divide what it cost by the number of jobs it should last." },
    t3ok: { who: "dana", text: "So one shoot costs two hundred and seventeen dollars, with her pay included." },
    t3gear: { who: "dana", text: "Try twenty-four hundred dollars divided by two hundred jobs." },
    t4: { who: "dana", text: "Add a margin for slow months and new gear. Leah picked fifteen percent." },
    t4ok: { who: "dana", text: "Her floor is two hundred and twenty-five dollars. Below that, she's paying herself less than twenty-five dollars an hour. The builder suggests about two hundred and sixty." },
    t4zero: { who: "dana", text: "With no margin, there's nothing put aside for a slow month." },
    t5: { who: "dana", text: "Last, check the market. Other photographers nearby charge two hundred to three hundred and fifty. Set Leah's price." },
    t5ok: { who: "dana", text: "That price pays her, leaves a margin, and sits well in the market." },
    t5thin: { who: "dana", text: "That covers her, but leaves almost nothing for slow months." },
    t5under: { who: "dana", text: "That's under her floor. Every shoot would pay her less than her twenty-five dollars an hour." },
    t5high: { who: "dana", text: "A well-known photographer might charge that. For someone newer, it may be hard to book." },
    t6: { who: "leah", text: "Two hundred and sixty. That's a big jump, but I can explain every dollar of it." },
    t7: { who: "dana", text: "You can. Next, someone's going to test that." },
    /* Try, part 2: Leah's first test (round 2) */
    t8: { who: "dana", text: "Here's Leah's first test. A parent wants a graduation shoot, and she's just seen the new price. Pick what Leah sends back." },
    t9cave: { who: "dana", text: "Now a hundred and fifty is her price for every parent Sam talks to, and it's under her floor. Try another reply." },
    t9leave: { who: "dana", text: "She kept her price, but she gave Sam nothing to say yes to. Try another reply." },
    t9ok: { who: "dana", text: "That's the move. Keep your price, and change what's included. A one-hour shoot has a smaller floor, about a hundred and forty-five dollars, so a hundred and eighty still pays her." },
    t10ok: { who: "dana", text: "A deposit holds the date and covers her early costs. The rest arrives when the photos do." },
    t10later: { who: "dana", text: "Then Leah carries the gas, the editing and the risk that Sam cancels. Try another reply." },
    t10full: { who: "dana", text: "Some buyers will pay it all up front. Many won't. Ask for part of it. Try another reply." },
    t11: { who: "dana", text: "Know your floor. Keep the price and change what's included. Ask for a deposit. Next, a bigger buyer, and this time I won't help." },
    d0: { who: "dana", text: "This part is scored, and I won't coach you. There are seven checks, and your first try is the one that counts. You can always try again afterwards." },
    d1: { who: "marc", text: "Hi Leah, it's Marc from Lakeview College. We've got ten events next term, about two hours each, and we'd like sixty edited photos from each one. Our budget is twelve hundred dollars for all ten. Can you do it?" },
    /* The call with Marc (round 2). Leah's clips say exactly what her reply card says. */
    m_open: { who: "marc", text: "Leah, thanks for calling back. So, ten events, about two hours each. What would that cost us?" },
    l1a: { who: "leah", text: "I can do $120 an event. That fits your budget for the term." },
    l1b: { who: "leah", text: "I can do $180 an event, since it's a whole term of bookings." },
    l1c: { who: "leah", text: "It's $240 an event. That's my term rate, a little under my usual $260." },
    l1d: { who: "leah", text: "It's $300 an event. A contract this size takes up most of my term." },
    m1a: { who: "marc", text: "A hundred and twenty? Perfect, that's right on budget. Consider it booked." },
    m1b: { who: "marc", text: "A hundred and eighty. That's over our budget, but I can find the difference. Let's book it." },
    m1c: { who: "marc", text: "Two forty. Hm. To be honest, another photographer quoted us a hundred and fifty an event. Could you match that?" },
    m1d: { who: "marc", text: "Three hundred? That's a long way over what we have. Another photographer quoted us a hundred and fifty an event. Could you match that?" },
    l2a: { who: "leah", text: "Okay, I can match $150 if you book all ten events with me." },
    l2b: { who: "leah", text: "I can't go to $150. For $200, I can cover 90 minutes and 40 photos." },
    l2c: { who: "leah", text: "That's too low for me, so I'll have to pass on the whole term." },
    l2d: { who: "leah", text: "I'll do the first one for $150, so you can see my work first." },
    m2a: { who: "marc", text: "Deal. Ten events at a hundred and fifty. I'll send the dates." },
    m2b: { who: "marc", text: "Ninety minutes and forty photos. Yes, that would cover what we need. Two hundred it is." },
    m2c: { who: "marc", text: "Oh. That's a shame. Well, thanks for calling back, Leah." },
    m2d: { who: "marc", text: "Sure, let's start with one. And if it goes well, we'll keep that rate for the rest." },
    m_terms: { who: "marc", text: "One more thing. We usually pay sixty days after the end of term." },
    l3a: { who: "leah", text: "That works. I'll send one invoice at the end of term for all ten." },
    l3b: { who: "leah", text: "I'll need the full amount for all ten events before the first one." },
    l3c: { who: "leah", text: "No problem, and I'll skip the deposit since you're booking the term." },
    l3d: { who: "leah", text: "Could we do a 25% deposit now, then each month's events within 30 days?" },
    m3a: { who: "marc", text: "Great. That's how our finance office likes it." },
    m3b: { who: "marc", text: "All of it up front? I can't get that approved. End of term is the best I can do." },
    m3c: { who: "marc", text: "Even better. Thanks, Leah." },
    m3d: { who: "marc", text: "A deposit, then monthly. Yes, finance can do that. Send me the invoice." },
    d4good: { who: "leah", text: "I got paid as I went, and I still had weekends for my own clients." },
    d4mid: { who: "leah", text: "It worked out, but February was really tight." },
    d4poor: { who: "leah", text: "Seventy hours of work, and I'm still behind on my bills." },
    d4none: { who: "leah", text: "I kept my price, but the term went to someone else. Next time I'll bring an offer, not just a no." },
    x0: { who: "dana", text: "One more, and this time it's a product. This is Tyler Cole. He builds pine planter boxes and sells them at a weekend market." },
    x1: { who: "tyler", text: "I charge forty-five dollars a box, and I sell out every weekend. So I'm doing fine. I think?" },
    z1: { who: "dana", text: "Here's your pricing worksheet, and a card for when a buyer pushes back. Before you go, write down one offer you'll price this week." },
    z2: { who: "dana", text: "Bring your worksheet to the group session, and to your mentor. We'll practise the push-back out loud." }
  };

  /* ---------- Worked numbers (keep identical everywhere) ---------- */
  C.numbers = {
    fee: 0.03,
    leah: {
      hours: { shoot: 2, editing: 3.5, driving: 1, admin: 0.5 },         // 7 h
      rate: 25,                                                          // $175
      direct: { gas: 18 },
      overhead: { gear: 12, software: 5, phone: 7 },                     // $24
      gearCost: 2400, gearJobs: 200, softwareMonth: 40, jobsMonth: 8,
      cost: 217, floorExact: 223.71, floor: 225,
      margin: 0.15, withMargin: 249.55, suggestedExact: 257.27, suggested: 260,
      market: [200, 350],
      oldPrice: 150, oldHourly: 14.79
    },
    college: {
      hours: { event: 2, editing: 3, driving: 1.5, admin: 0.5 },         // 7 h
      rate: 25,
      direct: { gas: 22 },
      overhead: { gear: 12, software: 5, phone: 7 },
      cost: 221, floorExact: 227.84, floor: 228, floorUp5: 230, floorAccept: [227, 235],
      nonPay: 46, events: 10, hoursFull: 70, hoursSmall: 55,
      small: { hours: 5.5, cost: 183.5, floorExact: 189.18, price: 200 },
      schedule: [["Jan", 3], ["Feb", 3], ["Mar", 2], ["Apr", 2]]         // ADDED: how the ten events fall in the term
    },
    /* Sam's one-hour shoot in Try part 2 (engine tests only, not shown) */
    oneHour: { hours: { shoot: 1, editing: 1.4, driving: 1, admin: 0.5 }, rate: 25, gas: 18, overhead: 24, totalHours: 3.9, pay: 97.5, cost: 139.5, floorExact: 143.81, floor: 145, price: 180 },
    tyler: { wood: 28, hours: 2, rate: 20, labour: 40, table: 60, boxes: 10, tableShare: 6, cost: 74, costAccept: [73, 75], price: 45, market: [70, 110], good: 85 }
  };

  /* ---------- 0. Kit home ---------- */
  C.home = {
    line: "A sample curriculum kit for one module of a youth business program: the learner module, the facilitator session that goes with it, and what the program team uses to improve it.",
    doors: [
      { id: "learner", title: "Learner module", text: "Leah's story, the Price Builder, a scored buyer conversation and a transfer case.", href: "learn.html", img: "cover_still", cta: "Start here", time: "About 20 minutes" },
      { id: "facilitator", title: "Facilitator guide", text: "The 90-minute virtual session, with a live session console and a printable guide.", href: "facilitator.html", img: "facilitator_desk", cta: "Open the guide", time: "90-minute session" },          // ADDED: cta
      { id: "program", title: "Program team", text: "The evaluation plan, an illustrative pilot, what changed after it, and the module's review record.", href: "program.html", img: "receipts_still", cta: "Open the program page", time: "About 5 minutes to read" } // ADDED: cta, time
    ],
    smallLinks: [["storyboard.html", "Design and storyboard"], ["jobaid.html", "Job aid"], ["about.html", "Notes for reviewers"]],
    modules: ["Is there a business here?", "Who is it for?", "Telling people about it.", "What should I charge?", "Keeping track of the money.", "Cash flow and getting paid.", "Funding your next step.", "Pitching your business."],
    moduleNotes: { 4: "introduces asking for a deposit", 6: "invoices, payment terms and late payers" },   // round 2 brief F (curriculum map)
    current: 4,
    review: {
      heading: "Suggested 15-minute review",   // from the script line
      steps: [
        { text: "Play the learner module from the start (or jump in with the chapter links)", href: "learn.html", links: [["learn.html#watch", "Watch"], ["learn.html#try", "Try"], ["learn.html#do", "Do"], ["learn.html#transfer", "Transfer"], ["learn.html#wrap", "Wrap"]] },
        { text: "Open the facilitator console and press Start (2 min)", href: "facilitator.html#run" },
        { text: "Then the program page's \"What changed after the pilot\" (3 min)", href: "program.html#changes" }
      ]
    },
    clear: "Clear my answers",
    cleared: "Your answers are cleared from this browser."   // ADDED
  };

  /* ---------- 1. Learner module ---------- */
  C.learn = {};
  C.learn.words = { cont: "Continue", close: "Close", menu: "Menu" };   /* buttons used on many screens */
  C.learn.player = {   // ADDED (player controls; screen-reader names)
    play: "Play", pause: "Pause", prev: "Previous line", replay: "Replay this line", next: "Next line", line: "Line",
    captions: "Captions", mute: "Mute", transcript: "Transcript", group: "Player"
  };
  C.learn.start = {
    img: "cover_still",
    title: "What should I charge?",
    subtitle: "Pricing your first offer.",
    startAt: "You'll start at: {chapter}",   // ADDED (shown when the learner comes back)
    meta: "About 20 minutes. Sound on.",
    coDev: "A real version would be co-developed with Indigenous knowledge keepers, IPF staff and community reviewers.",   // round 2 brief F
    button: "Start",
    blocked: "Sound is blocked in this browser. Select here to turn it on.",
    captions: "Captions are on by default."
  };

  C.learn.chapters = [
    { id: "hook", title: "Booked every weekend" },
    { id: "checkin", title: "Check-in" },
    { id: "watch", title: "Seven hours, not two" },
    { id: "try", title: "The Price Builder", stops: [{ screen: "try2", title: "Leah's first test" }] },   // round 2: second stop in Try
    { id: "do", title: "Ten events for Lakeview College" },
    { id: "transfer", title: "Tyler's planters" },
    { id: "results", title: "Results" },
    { id: "wrap", title: "Take it with you" }
  ];

  /* Film shots. motion: [scale, x%, y%] from -> to. introSide = where the intro card sits (away from faces). */
  C.learn.hook = {
    title: "Booked every weekend",
    shots: [
      { id: "H1", img: "grad_hall", line: "h1", motionName: "slow push-in", from: [1, 0, 0], to: [1.07, 0, -1], intro: "leah", whoLabel: "Dana, program coach" },   // round 2: Dana speaks before her intro card
      { id: "H2", img: "grad_hall", line: "h2", motionName: "drift right to Leah", from: [1.07, 0, -1], to: [1.1, -3, -1] },
      { id: "H3", img: "kitchen_night", line: "h3", motionName: "slow push-in on Leah", from: [1, 0, 0], to: [1.08, 0, -1] },
      { id: "H4", img: "kitchen_night", line: "h4", motionName: "hold, slight drift", from: [1.08, 0, -1], to: [1.1, -1, -1] }
    ]
  };

  C.learn.goals = {
    heading: "What you'll be able to do",
    text: "In the next 20 minutes, you'll work out what one job really costs, set a price that pays you, and practise holding it when a buyer pushes back. At the end you'll have a pricing worksheet and a card for tricky price talks."
  };

  C.learn.checkin = {
    heading: "Check-in",
    intro: "Three quick questions. There are no wrong answers. In a real program, the team sees group averages, never your name.",
    scale: ["1", "2", "3", "4", "5"], low: "Not yet", high: "Very sure",
    questions: ["I know every cost that goes into one job.", "I can work out a price that pays me for my time.", "I can explain my price to a buyer who pushes back."],
    openLabel: "What do you charge now, and how did you pick it?",
    openNote: "(stored only in this browser)",
    optional: "Optional"   // ADDED
  };

  C.learn.watch = {
    title: "Seven hours, not two",
    hoursLabel: "Hours of work",   // ADDED
    /* round 2: one prediction question after W2 (not scored, not sent anywhere) */
    guess: { after: "W2", heading: "Your guess", q: "How long does this one job really take Leah?", options: ["2 hours", "About 4 hours", "About 7 hours"],
      then: "Let's count.", go: "Continue", chip: "Your guess: {choice}. The count: 7 hours.", chipAt: "W5" },
    parts: { shoot: "Shoot", driving: "Driving", editing: "Editing", admin: "Admin" },   // ADDED (labels for the hour bar)
    shots: [
      { id: "W1", img: "dana_office", line: "w1", from: [1, 0, 0], to: [1.06, 0, 0], intro: "dana" },
      { id: "W2", img: "grad_hall", line: "w2", from: [1.04, 2, 0], to: [1.08, 0, -1], overlay: { hours: ["shoot"] } },
      { id: "W3", img: "driving", line: "w3", from: [1.02, 0, 0], to: [1.08, -2, 0], overlay: { hours: ["shoot", "driving"] } },
      { id: "W4", img: "editing_night", line: "w4", from: [1, 0, 0], to: [1.07, 0, -1], overlay: { hours: ["shoot", "driving", "editing"] } },
      { id: "W5", img: "receipts_still", line: "w5", from: [1, 0, 0], to: [1.06, 1, 0], overlay: { hours: ["shoot", "driving", "editing", "admin"] } },
      { id: "W6", img: "receipts_still", line: "w6", from: [1.06, 1, 0], to: [1.1, -1, -1], overlay: { chips: ["Gas and parking $18", "Gear", "Software", "Phone and insurance"] } },
      { id: "W7", img: "kitchen_night", line: "w7", from: [1, 0, 0], to: [1.06, 0, -1], overlay: { big: "$14.79 an hour" } },
      { id: "W8", img: "kitchen_night", line: "w8", from: [1.06, 0, -1], to: [1.09, -1, -1] },
      { id: "W9", img: "dana_office", line: "w9", from: [1, 0, 0], to: [1.05, 0, 0] }
    ]
  };

  /* ---------- Try: the Price Builder ---------- */
  C.learn.notes = {
    heading: "Leah's notes",
    lines: [
      { id: "n-head", text: "Grad shoot, Saturday." },
      { id: "n-booked", text: "Booked: 2 hrs." },
      { id: "n-editing", text: "Editing: about 3.5 hrs for 100 photos." },
      { id: "n-driving", text: "Driving there and back: 1 hr." },
      { id: "n-admin", text: "Messages, invoice, gallery: 30 min." },
      { id: "n-gas", text: "Gas and parking: $18." },
      { id: "n-gear", text: "Camera and lenses: $2,400, should last about 200 jobs." },
      { id: "n-software", text: "Editing software and cloud storage: $40 a month, about 8 jobs a month." },
      { id: "n-phone", text: "Phone and insurance share: $7 a job." },
      { id: "n-fee", text: "Payment app fee: 3%." }
    ]
  };

  /* Builder rows. Labels are the worksheet's own words (ADDED where the script gives only the field name). */
  C.builder = {
    title: "Price Builder",
    groups: { time: "1. Time", pay: "2. Pay", costs: "3. Costs of the job", margin: "4. Margin and fee", price: "5. Price" },   // ADDED headings
    rows: [
      { id: "shoot", group: "time", label: "Shoot (hours)", unit: "h", doLabel: "Event (hours)" },
      { id: "editing", group: "time", label: "Editing (hours)", unit: "h" },
      { id: "driving", group: "time", label: "Driving (hours)", unit: "h" },
      { id: "admin", group: "time", label: "Messages, invoice, gallery (hours)", unit: "h" },
      { id: "rate", group: "pay", label: "Pay rate ($ an hour)", unit: "$" },
      { id: "gas", group: "costs", label: "Gas and parking ($)", unit: "$" },
      { id: "gear", group: "costs", label: "Gear share ($ a job)", unit: "$" },
      { id: "software", group: "costs", label: "Software and storage share ($ a job)", unit: "$" },
      { id: "phone", group: "costs", label: "Phone and insurance share ($ a job)", unit: "$" }
    ],
    totals: {   // ADDED: names of the computed lines
      hours: "Total hours", pay: "Pay (hours x rate)", overhead: "Overhead share", cost: "Cost of one job, pay included",
      fee: "Payment fee", floor: "Floor (covers cost and the 3% fee, no margin)", suggested: "Suggested price (with margin and fee)",
      margin: "Margin", priceLabel: "Leah's price ($)", market: "Market for a 2-hour event", roundedUp: "rounded up", about: "about"
    },
    margins: [0, 10, 15, 20],
    feeText: "3% fixed",   // from "fee 3% fixed"
    marketBand: [200, 350],
    /* round 2: the rounding rule, said once in step 4's result line */
    roundLine: "Floor: {exact}. Leah rounds up to the next $5, so {up}.",
    markers: { floor: "Floor", suggested: "Suggested about" },   // market bar marker names (values come from the learner's own builder)
    /* round 2: finished steps collapse to one line. ADDED (the brief gives "1. Time: 7 hours") */
    summary: { time: "1. Time: {v} hours", pay: "2. Pay: {v}", costs: "3. Costs of the job: {v} a job", margin: "4. Margin and fee: {v}% margin, floor {f}", price: "5. Price: {v}" },
    doNote: "In the scored part the builder stops before the floor. Add the 3% fee yourself."   // round 2 brief E3
  };

  C.learn.try = {
    title: "The Price Builder",
    yourTurn: "Your turn",
    showWhere: "Show me where",
    showAnswer: "Show the answer",
    shown: "Shown",                 // ADDED (marks an answer that was shown)
    voice: "Dana's voice",          // ADDED
    help: "Help",
    helpLevels: { full: "full", some: "some", light: "light" },
    check: "Check",                 // ADDED
    next: "Next step",              // ADDED
    nextBox: "Next box", prevBox: "Previous box", boxOf: "Box {n} of {m}",   // ADDED (phone one-field view)
    notesButton: "Leah's notes", notesClose: "Close notes",   // ADDED
    notYet: "Not yet",              // ADDED
    adminMinutes: "Admin is in hours: 30 minutes is 0.5.",   // ADDED: specific feedback for typing 30
    steps: [
      { n: 1, group: "time", fields: ["editing", "driving", "admin"], given: { shoot: 2 }, help: "full", prompt: "t1", ok: "t1ok",
        answers: { editing: 3.5, driving: 1, admin: 0.5 }, notesFor: { editing: "n-editing", driving: "n-driving", admin: "n-admin" },
        onlyShoot: "t1no", other: "Check each line in Leah's notes again.", nudge: "t1nudge" },
      { n: 2, group: "pay", fields: ["rate"], help: "full", prompt: "t2", ok: "t2ok", answers: { rate: 25 }, notesFor: {},
        low: "t2low", other: "Leah chose $25 an hour.", nudgeText: "Leah chose $25 an hour." },
      { n: 3, group: "costs", fields: ["gas", "gear", "software", "phone"], help: "some", prompt: "t3", ok: "t3ok",
        answers: { gas: 18, gear: 12, software: 5, phone: 7 }, notesFor: { gas: "n-gas", gear: "n-gear", software: "n-software", phone: "n-phone" },
        gearWrong: "t3gear", softwareWrong: "Forty dollars a month, spread over eight jobs.", other: "Check each line in Leah's notes again.",
        nudgeText: "Gas and parking first, then her three shares. Every number is in her notes." },   // ADDED nudge
      { n: 4, group: "margin", fields: ["margin"], help: "light", prompt: "t4", ok: "t4ok", answers: { margin: 15 },
        zero: "t4zero", other: "Leah picked 15%.", nudgeText: "Pick the margin Leah chose." },          // ADDED nudge
      { n: 5, group: "price", fields: ["price"], help: "light", prompt: "t5", nudgeText: "Pick a price on the market bar, at or above her floor.",   // ADDED nudge
        bands: [ { min: 250, max: 300, line: "t5ok" }, { min: 225, max: 249.999, line: "t5thin" }, { min: -1e9, max: 224.999, line: "t5under" }, { min: 300.001, max: 1e9, line: "t5high" } ] }
    ],
    end: ["t6", "t7"]
  };

  /* ---------- Try, part 2: "Leah's first test" (coached, voiced, not scored) ---------- */
  C.learn.firstTest = {
    title: "Leah's first test",
    intro: "t8",
    end: "t11",
    pick: "Pick Leah's reply",           // ADDED (heading over the reply cards)
    leahLabel: "Leah",                   // ADDED (bubble sender for screen readers)
    typing: "Sam is typing",             // ADDED (typing dots, for screen readers)
    tried: "Tried",                      // ADDED (greyed reply that stays in the thread)
    threadLabel: "Messages with {name}", // ADDED (screen-reader name of the thread)
    rule: "When a buyer asks for less: 1. Know your floor. 2. Keep the price, change what's included. 3. Ask for a deposit.",
    messages: [
      { sam: "Hi Leah! We'd love you for Maya's graduation on the 20th. Your price list says $260. My neighbour paid $150 last year. Could you do that?",
        options: [
          { text: "Okay, I can do $150 this time. I'd really hate to lose your booking.", sam: "Wonderful! I'll tell the other parents you charge $150.", dana: "t9cave" },
          { text: "Sorry, my price is $260 now. That's just what a shoot costs these days.", sam: "Oh. Okay. We'll look around then.", dana: "t9leave" },
          { text: "I can't do $150, but for $180 I could do a one-hour shoot with 40 photos.", sam: "One hour would be plenty for us. Let's do that!", dana: "t9ok", ok: true, rule: true }
        ] },
      { sam: "Great. Is it okay if I pay you after we get the photos?",
        options: [
          { text: "I take $50 now to hold the date, and the rest on delivery.", sam: "That's fair. Sending it now.", dana: "t10ok", ok: true },
          { text: "Sure, you can pay me whenever the photos are ready for you.", sam: "Perfect, thank you!", dana: "t10later" },
          { text: "I'll need the full $180 today, or I can't hold the date.", sam: "The whole amount today? Let me think about it.", dana: "t10full" }
        ] }
    ]
  };

  /* ---------- Do (round 2: scored, no coach, no help, no retries) ---------- */
  C.learn.do = {
    title: "Ten events for Lakeview College",
    intro: "d0",
    trackerLabel: "Checks",                       // ADDED
    attempt: "Attempt {n}",                       // round 2 brief E7
    marks: { empty: "Not done yet", first: "Right on the first try", missed: "Missed", notreached: "Not reached" },   // round 2 brief E ("Not done yet" ADDED)
    icons: { empty: "", first: "✓", missed: "✗", notreached: "–" },
    calendarLabel: "Term calendar",               // ADDED
    voicemail: "Voicemail from Marc Gagnon",      // round 2 brief E1
    email: { heading: "Email from Marc", lines: ["Ten events next term", "About 2 hours each", "60 edited photos from each, within five days", "Budget: $1,200 for all ten", "Campus is 45 minutes from Leah's place"] },   // heading ADDED
    continueText: "Continue",
    checkText: "Check",                           // ADDED
    factsHeading: "What you know",
    fromMarc: "From Marc",
    ownNumbers: "Leah's own numbers",
    ownLines: ["Pay: $25 an hour", "Editing 60 event photos: about 3 hours", "Messages, invoice, gallery: 30 minutes", "Gas and parking for campus: $22", "Gear share: $12 a job", "Software share: $5 a job", "Phone and insurance share: $7 a job", "Payment app fee: 3%"],
    rightTitle: "Right.", missedTitle: "Missed.",  // ADDED (feedback titles)
    /* the call */
    callIntro: { heading: "Call Marc back", button: "Call Marc" },
    callHead: "On a call with Marc Gagnon",
    callTimer: "Call time",                       // ADDED (screen-reader name for the call timer)
    leahSays: "What does Leah say?",
    goOn: "Go on",
    ledgerHeading: "End of term",                 // ADDED
    ledger: { events: "Events", hours: "Hours", price: "Price per event", earned: "Earned after costs", eff: "Effective pay", cash: "Money received by March 1",
      cashNote: "Deposit and January's invoices, after the 3% fee.", cashNoteEnd: "Paid 60 days after the end of term, so nothing has arrived yet.",   /* round 2b */ noDeal: "Leah's weekends stay open for other clients.",
      about: "about", anHour: "an hour", small: "with the smaller package" }
  };

  /* Checks. Every check is answered once; the story goes on with what the learner did. */
  C.checks = {
    c1: { n: 1, obj: "E1", type: "chips", scene: "marc_office",
      q: "Which of these belong in the cost of one college event? Select all that apply.",
      items: [
        { id: "a", text: "The two hours at the event", ok: true },
        { id: "b", text: "Editing the photos afterwards", ok: true },
        { id: "c", text: "Driving to campus and back, and parking", ok: true },
        { id: "d", text: "A share of her camera, software and phone", ok: true },
        { id: "e", text: "The payment app's fee", ok: true },
        { id: "f", text: "Leah's groceries for the week", ok: false },
        { id: "g", text: "The college's booking for the hall", ok: false }
      ],
      right: "All five. Each one is part of doing this job.",
      missed: "Left out:", added: "Doesn't belong:"   // ADDED
    },
    c2: { n: 2, obj: "E2", type: "builder", required: true,
      heading: "Work out Leah's floor for one college event.",
      q: "What's the lowest price per event Leah should accept?",
      accept: [227, 235],
      right: "About $228. Rounded up to the next $5, that's $230. Every price you offer Marc has to stay at or above your floor.",
      costRight: "The cost is right at $221. The floor also covers the 3% fee: about $228.",
      lineOff: "This line is off: {row}. With it fixed, the cost is $221 and the floor is about $228.",
      floorReveal: "$227.84"
    },
    /* Checks 3, 4 and 5 are turns in the call. Each option: Leah's clip, Marc's painting and clip, the result text, what happens next. */
    c3: { n: 3, obj: "E3", type: "call",
      options: [
        { id: "A", line: "l1a", face: "marc_call_pleased", reply: "m1a", price: 120,
          result: "Marc said yes at once, and that's the warning sign. $120 is far under your floor of about $228.", next: "terms", skip: "c4" },
        { id: "B", line: "l1b", face: "marc_call_pleased", reply: "m1b", price: 180,
          result: "He took it, because $180 is still under your floor of about $228. Each event now pays Leah less than her $25 an hour.", next: "terms", skip: "c4" },
        { id: "C", line: "l1c", face: "marc_call_doubt", reply: "m1c", price: 240, ok: true,
          result: "$240 is above your floor and inside the market, and you gave Marc a reason he can repeat to his boss.", next: "c4" },
        { id: "D", line: "l1d", face: "marc_call_surprised", reply: "m1d", price: 300,
          result: "$300 is inside the market, but it's above your usual $260 with no reason Marc can see. It made the cheaper quote look better.", next: "c4" }
      ]
    },
    c4: { n: 4, obj: "E4", type: "call", required: true,
      notReached: "Check 4 never came up. The quote was already under your floor, so Marc had no reason to push back.",
      options: [
        { id: "A", line: "l2a", face: "marc_call_pleased", reply: "m2a", price: 150,
          result: "All ten events are now under your floor. At $150, Leah earns about $14 an hour for seventy hours of work.", next: "terms" },
        { id: "B", line: "l2b", face: "marc_call_pleased", reply: "m2b", price: 200, small: true, ok: true,
          result: "She kept her floor and changed what's included. The smaller package has its own floor of about $189, so $200 still pays her.", next: "terms" },
        { id: "C", line: "l2c", face: "marc_call_surprised", reply: "m2c", price: null, nodeal: true,
          result: "She protected her price, but gave Marc nothing he could say yes to. The term goes to the other photographer.", next: "end", skip: "c5" },
        { id: "D", line: "l2d", face: "marc_call_pleased", reply: "m2d", price: 150,
          result: "The first price sets the price. Marc now expects $150 for all ten.", next: "terms" }
      ]
    },
    c5: { n: 5, obj: "E5", type: "call",
      notReached: "Check 5 never came up. There was no deal to set terms for.",
      options: [
        { id: "A", line: "l3a", face: "marc_call_pleased", reply: "m3a", terms: "end",
          result: "{hours} hours of work, and the money arrives in June." },
        { id: "B", line: "l3b", face: "marc_call_doubt", reply: "m3b", terms: "end",
          result: "Few colleges can pay a whole term up front. Marc said no, and Leah is back to waiting until June." },
        { id: "C", line: "l3c", face: "marc_call_pleased", reply: "m3c", terms: "end",
          result: "Without a deposit, Leah carries every cost until the college pays." },
        { id: "D", line: "l3d", face: "marc_call_pleased", reply: "m3d", terms: "deposit", ok: true,
          result: "A deposit covers her early costs, and monthly payments keep cash coming in." }
      ]
    },
    c6: { n: 6, obj: "E6", type: "typed", scene: "tyler_workshop", what: "Find the full cost of a product",
      q: "What does one box really cost Tyler?",
      rows: ["Wood and screws ($ a box)", "Tyler's time (hours a box × his rate)", "Share of the market table ($ a box)"],
      sheet: "Tyler's worksheet",   // ADDED (heading of the three typed rows)
      answerLabel: "Full cost of one box",   // round 2b (visible label of the answer box)
      accept: [73, 75],
      right: "$74. $28 for wood and screws, $40 for two hours at $20, and $6 for his share of the table.",
      wrong: { 34: "That leaves out his two hours of work, $40 a box.", 68: "That leaves out his share of the table, $6 a box.", 28: "That's the wood and screws only." },
      other: "$28 for wood and screws, $40 for his time, $6 for the table: $74."
    },
    c7: { n: 7, obj: "E6", type: "options", scene: "tyler_workshop", what: "Set a product price using cost and market",
      q: "Similar handmade planters sell for $70 to $110. What should Tyler charge?",
      options: [
        { id: "A", text: "$85, which covers the $74 and leaves him a margin.", fb: "Right. $85 covers his cost and leaves $11 a box for slow weekends.", ok: true },
        { id: "B", text: "$45, because selling out shows the price is right.", fb: "At $45, each box pays Tyler $11 for two hours of work. Selling out can mean the price is too low." },
        { id: "C", text: "$60, a small raise so his regulars aren't put off.", fb: "$60 is still $14 under what a box costs him." },
        { id: "D", text: "$110, the top of the market, so he never runs short.", fb: "$110 is the very top of the market. Buyers will compare, and he may stop selling out." }
      ]
    }
  };
  /* Results-table descriptions: checks 1 to 5 use their objective's words; 6 and 7 have their own (round 2 brief E6) */
  ["c1", "c2", "c3", "c4", "c5"].forEach(function (id) { var o = C.checks[id].obj; C.checks[id].what = null; C.checks[id].whatFrom = o; });
  /* Reply-card labels for the call */
  ["c3", "c4", "c5"].forEach(function (id) { C.checks[id].options.forEach(function (o) { o.text = C.lines[o.line].text; }); });

  C.learn.transfer = {
    title: "Tyler's planters",
    shots: [
      { id: "X0", img: "tyler_workshop", line: "x0", from: [1, 0, 0], to: [1.05, 0, 0], intro: "tyler" },
      { id: "X1", img: "tyler_workshop", line: "x1", from: [1.05, 0, 0], to: [1.08, -1, 0] }
    ],
    cardHeading: "Tyler's numbers",   // ADDED
    card: ["Wood and screws $28 a box", "About 2 hours a box", "Market table $60 a weekend, about 10 boxes sold", "Tyler wants $20 an hour"]
  };

  C.learn.results = {
    heading: "Results",
    rule: "To pass: 6 of 7 on the first try, including check 2 (your floor) and check 4 (holding it).",
    pass: "You passed.",
    passOn: "You passed on attempt {n}.",
    fail: "Not yet. Here's what to practise.",
    retake: "Retake the scored part",
    reviewThis: "Review this",
    replay: "Replay",
    practiceBanner: "Practice copy. Your first try stays on record.",
    backToResults: "Back to results",   // ADDED
    firstCount: "{n} of 7 on the first try.",   // ADDED
    required: "Required",               // ADDED
    checkWord: "Check",                 // ADDED
    cols: ["Check", "What it checks", "Result"],   // "What it checks", "Result" ADDED
    /* where each check was taught (opens as a practice copy) */
    review: { c1: { screen: "watch", label: "Watch" }, c2: { screen: "try", step: 1, label: "Try, step 1" }, c3: { screen: "try", step: 5, label: "Try, step 5" },
      c4: { screen: "try2", label: "Leah's first test" }, c5: { screen: "try2", label: "Leah's first test" }, c6: { screen: "try", step: 3, label: "Try, step 3" }, c7: { screen: "try", step: 5, label: "Try, step 5" } }   // labels ADDED
  };

  C.objectives = {
    terminal: "Given a first offer and a buyer's request, set a price that covers every cost, pays you for your time and leaves a margin, and hold it, or trade scope or terms, when the buyer pushes back.",
    list: [
      { id: "E1", text: "Find the costs hidden in one job (time beyond the event, travel, gear wear, fees)", practised: "Watch, Try step 1", assessed: "Do, check 1" },
      { id: "E2", text: "Work out the cost of one job and a floor price", practised: "Try steps 2 to 4", assessed: "Do, check 2" },
      { id: "E3", text: "Choose a price using cost, market and value", practised: "Try step 5", assessed: "Do, check 3" },
      { id: "E4", text: "Answer a discount request by changing scope, not dropping below the floor", practised: "Try, part 2", assessed: "Do, check 4" },
      { id: "E5", text: "Set terms for a larger order (deposit, payment timing)", practised: "Try, part 2", assessed: "Do, check 5" },
      { id: "E6", text: "Transfer: price a product, not a service", practised: "Transfer", assessed: "Transfer checks 6 and 7" }
    ],
    pass: "Pass: 6 of 7 checks on the first try, and checks 2 and 4 are required (a learner who can't find the floor, or who drops below it, hasn't met the objective, whatever the total). \"Not reached\" counts as not right. Each check is answered once; a learner who hasn't passed can retake the scored part as a new attempt, and every attempt stays on record."   // round 2: last two sentences ADDED
  };

  C.learn.wrap = {
    heading: "Take it with you",
    heading3: "Before your mentor meeting",   // round 2 brief F (second wrap heading)
    z1: "z1", z2: "z2",
    offerLabel: "The offer I'll price this week:",
    floorLabel: "My floor for it:",
    storedNote: "(stored only in this browser)",
    downloadsHeading: "Open",   // round 2 brief F (they are pages, not downloads)
    downloads: [
      { href: "jobaid.html#worksheet", title: "Pricing worksheet", text: "Printable, blank front, Leah's worked example on the back" },
      { href: "jobaid.html#talk", title: "Price talk card", text: "" }
    ],
    newTab: "(opens in a new tab)",   // ADDED
    mentorHeading: "Mentor conversation card",
    copy: "Copy as text", print: "Print", copied: "Copied.",   // "Copied." ADDED
    againHeading: "Check-in again",
    beforeAfter: "Before and after",       // ADDED
    before: "Before", after: "After",      // ADDED
    storyLabel: "In your own words, what changed for you today?",
    storyNote: "Sharing this is up to you. Numbers tell the program part of the story, and your words tell the rest.",
    endHeading: "You're done",   // ADDED
    replayAny: "Replay any part",
    replayLinks: [["watch", "Watch"], ["try", "Try"], ["do", "Do"], ["transfer", "Transfer"]],
    backToKit: "Back to the kit",
    clear: "Clear my answers"
  };

  C.mentorCard = {
    offer: "The offer I'm pricing:", floor: "My floor:",
    three: "Three things I'd like to talk through with my mentor:",
    items: ["Is anything missing from my costs?", "Does my price fit what buyers here expect?", "What would you say if a buyer asked for a discount?"],
    note: "Your numbers stay on this device unless you choose to share them."
  };

  C.talkCard = {
    heading: "Price talk card",
    lines: [
      "\"My price is $___. It covers my time, my costs and the work after the event.\"",
      "\"I can't go below $___, but here's what I can do for that budget: ___.\"",
      "\"For a larger order, I ask for a 25% deposit and payment within 30 days.\"",
      "\"Let me check my numbers and get back to you today.\""
    ]
  };

  /* ---------- 2. Facilitator guide ---------- */
  C.facilitator = {
    title: "Pricing workshop",
    header: ["Module 4 of 8", "For facilitators", "Group of 8 to 20", "Before the session, learners finish the self-paced module (or watch Leah's story at the start)."],
    length: "90 minutes, virtual",
    modes: ["Read the guide", "Run the session"],
    goalsHeading: "Learning goals for the session",
    goals: ["Apply the Price Builder to one of your own offers.", "Say your price and hold your floor out loud.", "Leave with a price and a floor for one offer."],   // round 2: sentence case, full stops (one style in guide and console)
    glance: "Session at a glance",   // from the brief
    cols: { n: "#", seg: "Segment", min: "Min", purpose: "Purpose", say: "Say", ask: "Ask", look: "Look for", quiet: "If the room goes quiet" },
    segments: [
      { n: 1, title: "Welcome and check-in", min: 10, purpose: "Settle in, set the goal",
        say: "\"Welcome back. Today is about one question every business owner asks: what should I charge?\"",
        ask: "\"In the chat, type one word for how pricing feels to you right now.\"",
        look: "Words like stressed, guessing, awkward. Name them; they're normal.",
        quiet: "Share your own first-price story in two sentences." },
      { n: 2, title: "Community voice", min: 10, purpose: "A real person's experience of setting prices", slot: true,
        say: "Placeholder", ask: "Placeholder", look: "Placeholder", quiet: "Placeholder" },
      { n: 3, title: "Leah's first test, together", min: 10, purpose: "Shared case",   // round 2 brief F
        say: "\"Here's the message Sam sent Leah.\"",
        ask: "\"What would you have sent back? Type it in the chat before we look at Leah's options.\"",
        look: "Replies that keep the price and change what's included.",
        quiet: "Read the three options aloud and ask which one they've sent before." },
      { n: 4, title: "Price Builder in pairs", min: 20, purpose: "Apply to their own offer",
        say: "\"In pairs, build a price for one offer of your own, or use Leah's if you're not selling yet.\"",
        ask: "Visiting each room: \"What's your floor? What's in your time?\"",
        look: "Missing time after the job, pay under minimum wage, no margin.",
        quiet: "Give the pair Leah's numbers to start from." },
      { n: 5, title: "Push-back practice", min: 25, purpose: "Say it out loud",
        say: "\"In threes: a seller, a buyer and an observer. Six minutes a round, then switch.\"",
        ask: "Buyer cards: \"Another quote was cheaper.\" \"We only have $X.\" \"Can you do the first one free?\"",
        look: "Observer checklist: stayed at or above the floor, offered a scope trade, asked for a deposit.",
        quiet: "Run one round yourself as the buyer with a volunteer seller.", rounds: true },
      { n: 6, title: "Debrief", min: 10, purpose: "Capture what worked",
        say: "\"Let's hear what you said that worked.\"",
        ask: "\"What did you say when the buyer pushed?\" Capture three lines in the shared notes.",
        look: "Lines that hold the floor without apologising.",
        quiet: "Read out two lines from the price talk card and ask which feels natural." },
      { n: 7, title: "Commitment and feedback", min: 5, purpose: "Close the loop",
        say: "\"Type the offer you'll price this week, and your floor.\"",
        ask: "Three-question feedback form.",
        look: "Everyone leaves with a number.",
        quiet: "Offer to stay on for five minutes for anyone stuck." }
    ],
    slot: {
      title: "Community voice: to be co-developed.",
      text: "In a real IPF session, this is where a guest from the community, for example a local entrepreneur, shares how they set their first prices. Who is invited, what is shared and how it is framed would be decided with IPF staff, Indigenous knowledge keepers and community reviewers. This sample leaves it empty on purpose rather than invent it.",
      notesHeading: "Facilitator notes for the slot",   // ADDED heading
      notes: ["Invite and brief the guest early.", "Follow IPF's honorarium and consent practices.", "Ask before recording."]
    },
    adaptHeading: "Adaptation notes",
    adapt: [
      { title: "Low bandwidth", text: "Cameras optional, chat and audio, send the worksheet the day before." },
      { title: "Phone-only learners", text: "Worksheet as a one-field-at-a-time link or a text version." },
      { title: "In person", text: "Printed worksheet and buyer cards, sticky notes for the check-in." },
      { title: "Mixed confidence with numbers", text: "Pair a newer learner with a more confident one; calculators welcome; the builder does the arithmetic." }
    ],
    a11yHeading: "Accessibility",
    a11y: ["Captions on the film.", "Every activity can be done by chat or by voice.", "Describe visuals as you share them.", "The worksheet is an accessible form."],
    materialsHeading: "Materials checklist",
    materials: ["Slide deck.", "The film link.", "Price Builder link.", "Buyer cards (3).", "Observer checklist.", "Feedback form link.", "Shared notes doc."],
    quietHeading: "\"If the room goes quiet\" cards",
    quietExtra: ["Ask the group to vote with a reaction emoji.", "Give 60 seconds of silent thinking time before anyone answers."],
    buyerHeading: "Buyer cards",   // ADDED heading
    buyers: ["\"Another quote was cheaper.\"", "\"We only have $X.\"", "\"Can you do the first one free?\""],
    observerHeading: "Observer checklist",
    observer: ["Stayed at or above the floor.", "Offered a scope trade.", "Asked for a deposit."],
    run: {   // ADDED: console controls
      start: "Start", pause: "Pause", reset: "Reset", prev: "Previous segment", next: "Next segment",
      oneLeft: "One minute left", over: "Over by", quietBtn: "If the room goes quiet", lookFor: "Look for",
      round: "Round timer", nextRound: "Next round (switch roles)", buyerCard: "Buyer card", of: "of",
      elapsed: "Elapsed", planned: "planned", segment: "Segment", keys: "Keys: Space starts or pauses the timer. Left and right arrows move between segments.",
      card: "Card", back: "Back to the prompts", minutes: "min"
    }
  };

  /* ---------- 3. Program team ---------- */
  C.program = {
    title: "Program team: evaluation and improvement",
    showAll: "Show all",                 // ADDED
    continueText: "Continue",
    sections: ["Evaluation plan", "Illustrative pilot", "What changed after the pilot and the review (v1.0 to v1.2)", "Review and co-development record", "Where the module lives (platform fit)", "Module record"],
    evalCols: ["Level", "What we look at", "When", "How", "What the program team does with it"],
    evalRows: [
      ["Reaction", "Useful, clear, felt respected (3 questions + 1 open)", "End of session", "Feedback form", "Facilitator debrief; flags for the next cohort"],
      ["Learning", "First-try result on each of the 7 checks, and how many needed a retake; confidence before and after", "In the module", "Recorded by the module and sent to the course platform", "Find the step people miss; fix the module"],
      ["Behaviour", "Did you set or change a price? Use the worksheet? Ask for a deposit?", "60 days later", "Short check-in (text or call)", "Coaching follow-up; module revisions"],
      ["Results", "Still operating at 12 months; self-reported months of cash runway", "12 months", "Program follow-up", "Report to funders with context, not just counts"]
    ],
    designRule: "Design rule for every measure: ask only what the program will use, and keep it short, so it isn't a burden on participants. Report numbers and stories together.",
    dataNote: "Data note: participants own their own business numbers. Any data about First Nations, Inuit and Métis participants would follow IPF's data policy and community data-sovereignty principles such as OCAP®. Nothing is shared outside the program without consent.",
    pilotBanner: "Illustrative data from a fictional pilot, 2 cohorts, 24 participants. Not real results.",
    firstTryHeading: "First-try rate by check",
    firstTry: [71, 46, 63, 54, 75, 58, 67],
    confHeading: "Confidence average before and after",
    checkNames: ["costs in one job", "cost and floor", "choose a price", "hold the floor", "payment terms", "a product's cost", "a product's price"],   // ADDED: short plain names for the charts
    conf: [[2.4, 3.9], [2.1, 3.6], [1.9, 3.4]],
    themesHeading: "Session feedback themes (illustrative)",
    themes: ["Wanted more time for push-back practice.", "The worksheet was hard on a phone.", "Examples felt city-based."],
    youEmpty: "Play the learner module to see yourself here.",
    you: "You",
    youFirst: "right first try", youNot: "missed", youNotReached: "not reached", youOpen: "not answered yet",   // ADDED
    changes: [
      { evidence: "Only 46% found the floor on the first try, and most left out the time after the event.", change: "The Watch now counts the hours on screen, and the Price Builder asks for time first.", where: "Watch, shots W2 to W5", href: "learn.html#watch" },
      { evidence: "About half the pilot used phones, and they took twice as long on the worksheet table.", change: "On phones, the Price Builder shows one field at a time.", where: "Before/after slider", href: "#slider", slider: true },
      { evidence: "Facilitators ran about 12 minutes over in push-back practice.", change: "One buyer card per trio, with a 6-minute round timer in the session console.", where: "Facilitator console, segment 5", href: "facilitator.html#run-5" },
      { evidence: "Comments said the examples felt city-based.", change: "Flagged for community review. A rural or remote example will be written with community reviewers, not invented here.", where: "Review record, gate 2", href: "#gate-2" },
      { version: "v1.1 to v1.2", evidence: "A review found that holding a price and asking for a deposit were scored before they were practised.", change: "Added 'Leah's first test' to the Try, and made the buyer call react to each choice.", where: "Try, part 2", href: "learn.html#test" }   // round 2 brief F
    ],
    changeCols: ["Evidence", "Change", "Where to see it"],   // ADDED
    sliderLabel: "Compare v1.0 and v1.1 on a phone",         // ADDED
    gateCols: ["Gate", "Who", "Status in this sample"],
    gates: [
      { id: "1", name: "Program fit", who: "Youth program lead", status: "Not reviewed (sample)", s: "none" },
      { id: "2", name: "Cultural framing, community voice and stories", who: "Indigenous knowledge keepers and community reviewers, chosen with IPF", status: "Not started. Left empty on purpose", s: "none" },
      { id: "3", name: "Youth review", who: "Youth advisory reviewers", status: "Not started", s: "none" },
      { id: "4", name: "Financial accuracy", who: "A small-business advisor", status: "Not reviewed. Numbers are illustrative", s: "none" },
      { id: "5", name: "Mentor fit", who: "Two program mentors read the mentor conversation card", status: "Not started", s: "none" },
      { id: "6", name: "Plain language", who: "Plain-language check against a reading-level target", status: "Self-checked", s: "self" },
      { id: "7", name: "Accessibility", who: "WCAG 2.2 AA", status: "Self-tested (keyboard, contrast, captions, phone). No full screen-reader pass", s: "self" },
      { id: "8", name: "Facilitator dry run", who: "Two facilitators run the session once", status: "Not run", s: "none" }
    ],
    platformIntro: "Written for a program that already runs a free, self-paced online course on a hosted course platform (such as Thinkific) and is adding cohort delivery and closer links to mentorship.",
    platformCols: ["Piece", "In a self-paced course platform", "In a cohort"],
    platform: [
      ["Learner module", "One lesson that embeds this web module, or as a standard course package (SCORM) where the plan supports it, followed by the platform's own lesson quiz", "Assigned the week before the session"],
      ["Check-in before and after", "Three questions added to the pre- and post-course surveys the course already has, so nothing extra is asked twice", "Same"],
      ["Pricing worksheet, price talk card", "Downloads on the lesson", "Printed or shared in the session"],
      ["Facilitator guide", "Not shown to learners", "The 90-minute session, in the facilitator's hands"],
      ["Mentor conversation card", "Download at the end of the lesson", "Brought to the first mentor meeting"]
    ],
    platformNote: "What a platform can embed or track depends on the plan. I'd confirm it on IPF's own site in the first week.",
    record: [
      ["Module", "Module 4 of 8, \"What should I charge?\""],
      ["Version", "Version 1.2 (sample)"],
      ["Owner", "Learning and Development Officer"],
      ["Last reviewed", "December 2026"],
      ["Next review", "after each cohort, and a full review every 12 months"],
      ["Formats", "learner module (web, and a SCORM 1.2 package), facilitator guide (web and print), pricing worksheet, price talk card"],
      ["Source", "one script file that every format is built from"],
      ["Change log", "v1.0 pilot, v1.1 after pilot, v1.2 after an independent review"]
    ]
  };

  /* ---------- 4. Notes for reviewers (about.html) ---------- */
  C.about = {
    title: "Notes for reviewers",
    sections: [
      { h: "What this is", p: [
        "This is a sample curriculum kit for one module of a youth business program: the learner module, the facilitator session that goes with it, and what the program team uses to improve it. The people, the college and every number are fictional."   // ADDED (two sentences)
      ], review: true },
      { h: "Why pricing, and why three audiences", p: [
        "Underpricing is one of the most common mistakes a first-time entrepreneur makes. People price what the hour at the event feels worth, and forget the editing, the driving, the gear and the slow months. It's practical, it's numeric enough to practise, and it has real judgment in it: holding a price when a buyer pushes back.",
        "The role asks for curriculum, learner resources, facilitator materials, and evaluation and feedback that improve them. So the sample isn't one course. It's one module shown three ways: what the learner plays, what the facilitator runs, and what the program team uses to see what worked and what changed."
      ] },   // ADDED (from DESIGN.md section 1, in the same voice)
      { h: "What I didn't do, and why", p: [
        "There are no invented Indigenous teachings, stories, languages or art anywhere in this kit. The people are fictional and ordinary, with no cultural markers in pictures or names.",
        "The community voice segment in the facilitator session and the cultural review gates are empty on purpose. A real version is co-developed with Indigenous knowledge keepers, IPF staff and community reviewers."
      ] },   // ADDED (from DESIGN.md section 2)
      { h: "How the scored part works", p: [
        "The Do and the Tyler case have no retries and no help. Each check is answered once, and the story goes on with what the learner did. A quote under the floor or walking away from Marc closes off the checks that would have come next, and those count as \"Not reached\". That is on purpose: it is how a real negotiation works, and Leah's first test in the Try lets learners practise both moves with coaching first. A learner who doesn't pass can retake the whole scored part as a new attempt."
      ] },   // round 2 brief F (ADDED, in the same voice)
      { h: "What would be different in a real build", p: [
        "Real program names and branding, IPF's own course platform, examples reviewed by the community, and real pilot data. French or Indigenous-language versions where the program needs them, done with community translators."
      ] },   // ADDED (from the script's list, as sentences)
      { h: "How it was made", p: [
        "I designed the module and wrote the script, storyboard and facilitator guide. AI tools helped with the paintings, the voices, research and first-pass checks. The interactive pages were built with AI coding assistants, and I tested every path."
      ] }
    ],
    a11yHeading: "Accessibility statement",
    a11y: [   // ADDED: whole statement
      { p: "The kit aims for WCAG 2.2 AA. Here is what that means in practice, and what I haven't checked yet." },
      { h: "What's built in", list: [
        "Every activity works with a keyboard alone. Focus is always visible. In the buyer call, the reply cards hold focus like a dialog until the learner answers, and the rest of the page waits.",
        "The films and the buyer call have captions on by default, a transcript, and pause and mute controls. Nothing plays faster or slower than it was recorded.",
        "Pictures have text descriptions. Numbers shown over a painting are also given as text.",
        "Results never rely on colour alone: every mark has an icon and words.",
        "If your device asks for less motion, the paintings don't pan or zoom; they only fade.",
        "Pages reflow down to 320 pixels wide and at 200% zoom without sideways scrolling."
      ] },
      { h: "How it was checked", p: "Automated checks with axe-core on every page and every learner screen, keyboard-only play-throughs, an independent reviewer's play-through, and screenshots at six screen sizes. The results are in the QA report that comes with the kit." },
      { h: "Known limits", list: [
        "No full screen-reader pass with NVDA, JAWS or VoiceOver yet. That would come before any real release, with learners who use them.",
        "The paintings are described in text, but nobody who relies on those descriptions has reviewed them yet.",
        "The film's voices are generated. A real build would record people from the community, with their consent.",
        "No young learners or facilitators have played or run this version yet. The review so far is one independent reviewer and my own testing."
      ] }
    ]
  };

  /* ---------- Storyboard metadata per screen (Merrill + Gagné) ---------- */
  C.storyboard = {
    heading: "Design and storyboard",
    cols: ["Screen", "Picture", "On-screen words", "Voice", "Learner action", "Feedback and branches", "Merrill", "Gagné"],
    model: [
      ["Hook: \"Booked every weekend\"", "Problem", "1 Attention, 2 Objectives", "Leah's story in a short animated film; what you'll be able to do"],
      ["Check-in", "Activation", "3 Recall", "Three confidence questions; \"What do you charge now, and how did you pick it?\""],
      ["Watch: \"Seven hours, not two\"", "Demonstration", "4 Content, 5 Guidance", "Dana walks through Leah's real cost of one graduation shoot"],
      ["Try: Price Builder (coached, voiced)", "Application", "5 Guidance, 6 Practice, 7 Feedback", "Learner builds Leah's price one step at a time; voice coach; \"Show me where\"; help fades step by step"],
      ["Try, part 2: \"Leah's first test\" (coached, voiced)", "Application", "6 Practice, 7 Feedback", "A parent asks for a lower price by text; the learner picks Leah's replies; Dana coaches each one; keep the price and change what's included; ask for a deposit"],
      ["Do: \"Ten events for Lakeview College\" (scored)", "Application", "6, 7, 8 Assess", "A voicemail, the costs, the floor, then a live call with Marc that reacts to each choice; no help, no retries; live tracker; consequences at end of term"],
      ["Transfer: Tyler's planters", "Integration", "8, 9 Transfer", "Price a product with no help"],
      ["Wrap: job aid and commitment", "Integration", "9 Retention", "Pricing worksheet and price-talk card; \"my next step\"; confidence again (before and after shown)"]
    ],
    modelCols: ["Stage", "Merrill", "Gagné", "What happens"],
    goal: "More young entrepreneurs reach a sustainable first year, and every cohort gets the same quality of session wherever and whoever facilitates it.",
    audiences: [
      ["Learners", "youth entrepreneurs, about 18 to 30, early stage, often running a side business. Mixed confidence with numbers. Many on phones, some with slow connections. They learn best from a peer's real situation and practice, not a lecture on margins."],
      ["Facilitators", "community facilitators, staff or partner volunteers running a virtual cohort session. Not necessarily finance experts. They need to know what to say, what to ask, what to watch for and what to do when the room goes quiet."],
      ["Program team", "needs consistency across facilitators, evidence of what works, and a clear record of what changed and why."]
    ],
    gap: "Learners set prices from a feeling (\"$150 sounds fair\"), leave out their own time beyond the event, overhead and fees, cave when a buyer asks for a discount, and accept payment terms that leave them short of cash."
  };

  /* ---------- Pictures: alt text, focal points, and which side overlays sit on (away from faces) ---------- */
  C.alt = {   // ADDED (alt text)
    cover_still: "A painting of a camera, a notebook with a pencil and a mug of coffee on a wooden table.",
    grad_hall: "Leah photographs a graduation in a school gym, with graduates in caps and gowns and families watching.",
    kitchen_night: "Leah at her kitchen table at night, chin in hand, looking worried at her laptop, with bills beside her.",
    dana_office: "Dana smiles at her desk in a bright office, a laptop open in front of her.",
    driving: "Leah drives at dusk, her camera bag on the passenger seat.",
    editing_night: "Leah edits photos on her laptop late at night under a desk lamp.",
    receipts_still: "Receipts, a calculator, a camera lens, a phone and a notebook on a table.",
    marc_office: "Marc stands in a campus office holding a folder, posters on the wall behind him.",
    leah_phone: "Leah on the phone at her table, taking notes, her laptop and camera beside her.",
    term_good: "Leah, relaxed and smiling, packs her camera bag in a sunny room.",
    term_mid: "Leah looks tired at her laptop, rubbing her neck, with a stack of papers and a coffee.",
    term_poor: "Leah holds her head in her hand at a dark table covered in bills.",
    tyler_workshop: "Tyler sands a pine planter box in his garage workshop, finished boxes stacked behind him.",
    facilitator_desk: "A facilitator with a headset talks to a group on a video call, sticky notes on his laptop.",
    sam_face: "Sam Bennett, smiling.",
    marc_call_neutral: "Marc at his desk with a phone to his ear, listening.",
    marc_call_pleased: "Marc at his desk on the phone, smiling and pleased.",
    marc_call_doubt: "Marc at his desk on the phone, frowning a little, unsure.",
    marc_call_surprised: "Marc at his desk on the phone, eyebrows raised in surprise."
  };
  C.focal = {
    cover_still: "45% 50%", grad_hall: "32% 30%", kitchen_night: "68% 30%", dana_office: "62% 28%", driving: "40% 26%",
    editing_night: "46% 32%", receipts_still: "50% 50%", marc_office: "40% 22%", leah_phone: "52% 26%", term_good: "40% 22%",
    term_mid: "58% 26%", term_poor: "60% 30%", tyler_workshop: "58% 22%", facilitator_desk: "60% 30%",
    marc_call_neutral: "50% 22%", marc_call_pleased: "50% 22%", marc_call_doubt: "50% 22%", marc_call_surprised: "50% 22%"
  };
  C.introSide = { grad_hall: "right", dana_office: "left", marc_office: "right", tyler_workshop: "left" };
  C.overlaySide = { grad_hall: "right", driving: "right" };

  root.WSIC = C;
  if (typeof module !== "undefined" && module.exports) { module.exports = C; }
})(typeof window !== "undefined" ? window : globalThis);
