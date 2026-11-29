# How mentor matching works

Last updated: 29 November 2026. Code: `server/src/matching.js` (rules and score), `server/src/sectors.js` (niches), `server/src/routes/matching.js` (what students and mentors use), `server/src/routes/admin.js` (suggestions, supply and match quality for the team).

## In short

1. **Filters** decide who can be matched at all.
2. A **score from 0 to 100** puts the best pairs first, with the reasons.
3. **A person decides.** The student chooses from their top 3 mentors and the mentor accepts or declines. The team can also match by hand.
4. Every match **keeps its score and reasons**, so the team can check later whether high scores led to good sessions.

The score is a set of simple rules, not machine learning or AI. That keeps it explainable, and with the number of users in the first version there isn't enough data to train anything.

## 1. Filters

A student and a mentor are only suggested to each other when all of these are true:

| Filter | Why |
|---|---|
| The mentor has room: fewer open matches (proposed or active) than their maximum (default 2) | Time is the main barrier for mentors (mentor survey), so we never give them more students than they chose |
| They aren't matched already | No double matches |
| Online or in person fits: one "online only" and one "in person only" never meet | |
| For "in person only", the same region | |
| At least one shared language, when both filled it in | |
| The mentor is listed (the "Show me to students" switch), for the student's own suggestions | Mentors can stop appearing as a suggestion |

A missing answer never rules anyone out. It just gives no points.

## 2. The score

| Part | Points | How |
|---|---|---|
| Sector | 30 | Same sector |
| Niche | 15 | Same niche: 15. A related niche (same group, for example backend and full-stack): 8 |
| Skills | 15 | What the student needs (soft, hard or both) against what the mentor offers. Half when the mentor covers part of it |
| Topics | 15 | 5 per shared keyword (learning goals against expertise), up to 15. Synonyms count as one ("UX" and "user experience") |
| Free time | 15 | Share of the student's free moments (weekdays, evenings, weekends) the mentor also has |
| Urgency | 10 | The internship starts within 60 days: 10. Within 120 days: 6. Later: 2 |

Only sector, niche, skills and topics decide whether a mentor **fits**. Free time and urgency only change the order of mentors who fit. With equal scores, the mentor with fewer students comes first, so the work is spread.

**The weights are starting guesses.** The idea of MentorBridge is a mentor from the student's own field, so sector and niche weigh most. Time gets its own part because it is the main barrier for mentors in the mentor survey. None of the weights have been tested.

## 3. Who decides

- **Students** see their top 3 mentors on Matching, with photo, niches, a score bar and the reasons. Choosing one sends a request.
- **Mentors** see the request with the reasons and accept or decline. The match becomes active when both have accepted. A decline ends it, and the student can choose again.
- **The team** sees all suggestions in the admin Matches tab and can match by hand. Those matches also keep their score.
- There is no automatic matching any more: earlier, every shared keyword created an active match.

## 4. Checking and tuning the weights

The admin **Match quality** tab groups matches by score (85-100, 70-84, 50-69, 0-49) and shows declines, sessions held, average rating and no-shows per group.

- If higher scores lead to better ratings and fewer no-shows, the score works.
- If not, change the weights in `WEIGHTS` in `server/src/matching.js` and update the tests in `server/test/matching.test.js` and this page.
- With fewer than 10 matches in a group, treat the numbers as a first impression, not a result.

The admin **Supply and demand** card shows, per sector and niche, students still looking against mentors who still have room. Red rows are niches where students wait without enough mentors: that is where the team should look for mentors.

## 5. Niches

ICT, healthcare and engineering have niches (13, 11 and 11). Each niche has a group; niches in the same group count as related. The lists are in three places that must stay the same:

- `server/src/sectors.js` (ids and groups)
- `client/src/content/sectors.ts` (labels, descriptions, tips and links)
- `supabase/migrations/0016_niches_and_match_answers.sql` (the database check)

## Open points

- **Prepare or place?** Matching works for both students who have a placement and students who are still looking. Which one MentorBridge focuses on is still open (context file, section 15). If the focus becomes "prepare interns who have a place", the company's sector and internship brief could become part of the score.
- **Mentors listed by default.** New mentors appear as suggestions unless they switch it off. Asking them to switch it on themselves would be more careful with their data. The team should decide.
- **Requests that stay unanswered.** Requests waiting more than 5 days show up under "Needs attention" in the admin overview. There is no automatic reminder email yet.
