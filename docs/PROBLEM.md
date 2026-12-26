# PrepPulse problem definition

## Problem statement

Students preparing for placements often choose a problem by browsing a list until something looks familiar. That habit can fill a week with array problems while dynamic programming (DP) or graphs go untouched. Codeforces and LeetCode record practice activity, but students still have to piece together what they struggled with and when they last revisited it. PrepPulse aims to make that decision easier with a short daily plan that brings weak and neglected topics back into rotation.

## Personas

These are working hypotheses to check in pilot exit chats.

| Student | Current workflow | Specific pain | What better looks like |
| --- | --- | --- | --- |
| Second-year beginner | Opens a LeetCode beginner sheet between classes and picks an easy problem with a familiar tag. | After getting stuck on a first tree traversal, keeps picking arrays. A whole tree problem set feels too large for a half-hour break. | Starts the break with one manageable tree exercise and sees the topic again a few days later. |
| Final-year placement candidate | Rotates between a company practice sheet, LeetCode and Codeforces, marking finished questions in a spreadsheet. | A mock interview exposes a DP gap. With interviews approaching, checking two histories to decide what to revisit eats into evening practice time. | Opens Telegram after class, sees which topic is due and spends the session practising it. |
| Competitive programming (CP) enthusiast | Enters Codeforces rounds, then upsolves by tackling missed contest problems afterwards. | Recent rounds dominate the queue. A graph problem left unfinished several rounds ago disappears behind newer problems. | Gets a reminder to revisit graphs between contests and can see why the topic was picked. |

## Pilot exit chat questions

Use these questions in exit chats with 3–5 students across the three personas after the seven-day pilot. Ask for recent examples and get permission before recording an anonymised quote.

1. Walk me through your last practice session. How did you choose the first problem?
2. Looking back over the past week, which topics took up most of your practice time, and why?
3. When did you last put off a topic you intended to practise? What happened the next time you had time to study?
4. Tell me about the last contest or interview question that caught you off guard. How had you prepared for that topic?
5. How do you use your submission history, if at all, when deciding what to revisit?
6. Think of a problem you got stuck on. How did you remember to try it again, and when did you return to it?
7. What happened the last time you tried following a practice sheet, schedule or reminder for a week?
8. Think back to a day you opened or skipped the Telegram plan. What made you decide, and what did you practise that day?

## Public discussion evidence

Each post is mapped to the persona whose practice habits it most closely resembles.

| Source | Date | Persona | Pain | Short quote |
| --- | --- | --- | --- | --- |
| [r/developersIndia](https://www.reddit.com/r/developersIndia/comments/1eokapa) | 2024-08-10 | Second-year beginner | On returning to a solved sheet problem, struggles to recall how to start. | “if I go back to any problem I have previously solved, I rarely remember how to attempt it.” |
| [r/leetcode](https://www.reddit.com/r/leetcode/comments/1tdwhkw/how_to_study_for_leetcode/) | 2026-05-15 | Second-year beginner | Switched from Blind 75 to topic-by-topic practice because the jumps between problems made solutions feel like copying. | “every other question was so different from the one before and I felt like i was just hard copying algorithms.” |
| [r/leetcode](https://www.reddit.com/r/leetcode/comments/1qvhvym/revision_advice/) | 2026-02-04 | Final-year placement candidate | Puts off revision despite worrying about forgetting. | “I feel if I don't revise, I'm gonna forget, and I procrastinate revising.” |
| [r/leetcode](https://www.reddit.com/r/leetcode/comments/1sk4yq4/forgot_what_i_did_almost_6_months_back/) | 2026-04-13 | Final-year placement candidate | Daily practice lapsed after an unsuccessful interview. On returning, had to look up solutions from a personal sheet. | “did it every single day (at least 1 question) till November and then eventually stopped.” |
| [r/developersIndia](https://www.reddit.com/r/developersIndia/comments/1vhfdso/is_it_still_possible_to_get_placed_if_im_starting/) | 2026-08-06 | Final-year placement candidate | With placements approaching, is unsure whether to keep following a general sheet. | “Should I keep grinding the A2Z sheet or switch to company-specific preparation?” |
| [r/leetcode](https://www.reddit.com/r/leetcode/comments/1f1rg1b) | 2024-08-26 | Final-year placement candidate | Practises on both Codeforces and LeetCode and keeps a separate spreadsheet. | “i maintain a spreadsheet of sorts” |
| [LeetCode Discuss](https://leetcode.com/discuss/post/8528172/amazon-sde-intern-oa-round-looking-for-p-262o/) | 2026-09-18 | Second-year beginner | After trying sliding window on an assessment problem, chose to practise recognising when a technique applies. | “I initially approached it with a sliding-window mindset, but that wasn't the right direction.” |
| [LeetCode Discuss](https://leetcode.com/discuss/post/7124844/) | 2025-08-26 | Final-year placement candidate | With four days between the interview invitation and the interview, chose standard problems for revision and recent Amazon questions for practice. | “I revised standard DSA problems, took LeetCode Premium (redeemed through LC coins) to practice recent Amazon interview questions” |
| [r/codeforces](https://www.reddit.com/r/codeforces/comments/1rpm30m/how_to_train_for_the_next_ecpc/) | 2026-03-10 | Competitive programming (CP) enthusiast | After a long break, struggles to find an approach to problems on a contest practice sheet. | “I can't think about any solution for most of problems.” |
| [r/codeforces](https://www.reddit.com/r/codeforces/comments/1u9wnn0/icpc_prelims_and_regionals_sources_and_strategy/) | 2026-06-19 | Competitive programming (CP) enthusiast | Has five months before a contest and needs to choose which topics to cover. | “Can anyone recommend any source or topics to cover in these 5 months” |

### What the evidence says

This is secondary research from public posts. We conducted no interviews. Students describe difficulty choosing what to practise, putting off revision and forgetting how to solve problems they had finished. An interview deadline gave one candidate a way to narrow the choice to standard problems and recent company questions. A second-year student identified a gap our personas had missed: knowing a technique but struggling to recognise when it applies. One student kept a spreadsheet while using both platforms, but whether separate histories caused missed reviews remains unclear. The posts also leave open whether newer contests displace older problems or students would follow Telegram reminders. A future seven-day pilot is planned to assess whether students follow the daily plan and revisit neglected topics.

## Success metrics for v1

Use a seven-day pilot. At the end of the week, each participant reviews their digests and submission history and marks the items they attempted and solved. Report counts alongside percentages for this small group.

| Measure | How to count it | Pilot target |
| --- | --- | --- |
| Weekly plan completion | Per student, divide the number of planned Codeforces problems solved on their scheduled day by the total number of problems scheduled that week. | Median completion of at least 60% |
| Neglected topics revisited | Among students who identify a topic they avoided for at least 14 days before the pilot, count how many attempt a planned problem in that topic during the week. | At least two thirds of eligible students. Report the measure as unavailable if none qualify. |
| Digest reliability | Divide scheduled digests accepted by Telegram by all scheduled sends, using the daily job results. | At least 95% |

## Simulated walkthrough (not user feedback)

We sent the site link and three questions to friends. Nobody had replied by 26 Dec 2026, and we did not run the seven-day pilot. We have no user feedback, and the pilot targets are unmeasured.

The three student profiles are invented. The simulation used the live Codeforces catalog on 26 Dec 2026 and passed 11 of 12 checks.

| Profile | Planted gap | Planned problem for the gap | Checks passed out of 4 |
| --- | --- | --- | --- |
| Second-year beginner | Trees and graphs | Party (graphs) | 4 |
| Final-year placement candidate | Dynamic programming | Cut Ribbon | 4 |
| Competitive programming (CP) enthusiast | Graphs | System Administrator | 3 |

Run the walkthrough with `npm run simulate`.

The CP enthusiast's graphs problem came first in the plan because its review was due. Graphs missed the five highest weakness scores because the recency term stops growing after 14 days and 24 past solves kept the deficit low. That cap remains a known scoring limit. The beginner's top-five pass is weak evidence because eight topics tied at 100. The simulation cannot show whether students like, trust or follow the plan.

## Three-week v1 scope

One developer can ship the following MUST-haves in three weekly increments.

| Week | MUST-have | Done when |
| --- | --- | --- |
| 1 | Accept public handles, remember them in browser localStorage and fetch available topic activity. Cache responses and limit Codeforces traffic to one request every two seconds. | A student with either handle can view available progress and see a clear status for missing, private or rate-limited data. |
| 2 | Map overlapping topic names, rank topics using observed struggle and time since practice, and schedule spaced reviews. Select 3–5 Codeforces problems in weak topics with ratings near the student's level, excluding problems they have already solved. | The daily plan shows a link and a one-line reason for each recommended problem. Scoring and scheduling have tests with fixed dates. |
| 3 | Deliver the plan through a scheduled GitHub Actions job using configured handles and Telegram secrets. Deploy the web view to Vercel. | One configured chat receives the daily digest with links to the recommended problems. The job records delivery success or failure so the developer can check the pilot. |

**NOT-in-v1** includes accounts, a database, cross-device sync, self-service Telegram subscriptions, private submission imports and company-specific study tracks. Pilot participants can review their week manually.

## Risks and assumptions

- **Uneven history.** LeetCode's unofficial GraphQL interface may change or expose only partial public activity. Use available signals, label gaps and keep Codeforces usable independently. Treat missing history as unknown.
- **Misreading weakness.** A long gap may reflect a course schedule or a deliberate choice. Ask students whether the reason shown for a suggestion matches their experience.
- **Cold starts.** A beginner may have too few tagged submissions to rank topics reliably. Identify low-confidence plans and use a starter topic until more activity appears.
- **Pilot setup.** Each scheduled job serves one configured chat. The developer needs a separate configuration per pilot participant and their consent to send reminders.
- **Telegram fit.** Students may mute another daily message or practise only on weekends. Compare stated interest with actual completion and ask about skipped days.
