/*
  VOICIA · THE JOURNEY SECTION
  This is the only file you edit to update "Built in public" on the website.

  Showing posts on the site (optional):
    The site sends visitors to your LinkedIn. If you also want posts to appear on
    the site under "Recent posts", add them to "posts" below, newest first:
      { date: "2026-12-11", title: "...", text: "...", link: "https://www.linkedin.com/posts/..." },
    (On LinkedIn: open your post > the three dots > "Copy link to post".)
    Then upload this file again. While "posts" is empty, that part stays hidden.

  When something changes:
    stage              the step you are on now, 1 to 6 (see "road")
    foundingSpotsLeft  3, then 2, 1, 0 as offices take a founding spot
    startDate          the day you started posting (that day counts as Day 1)
*/
window.VOICIA_JOURNEY = {
  linkedin: "https://www.linkedin.com/in/hussain-dar-8435b0380/",
  startDate: "2026-12-05",
  stage: 1,
  foundingSpotsLeft: 3,

  road: [
    { title: "The language of insurance", note: "Plan types, who is who, maximums, deductibles, in and out of network." },
    { title: "Codes and limits", note: "Common procedure codes, frequency limits and the traps behind surprise bills." },
    { title: "Portals, software, calls", note: "Benefits on insurer portals, practice software, and a clean insurer call." },
    { title: "Trust kit", note: "HIPAA training, BAA, security rules and a sample breakdown." },
    { title: "First free trial", note: "20 patients for a real office, checked by their own coordinator." },
    { title: "3 founding offices", note: "Daily verification at the founding price." }
  ],

  posts: []
};
