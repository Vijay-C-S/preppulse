# PrepPulse problem definition

## Problem statement

Students preparing for placements often choose a problem by browsing a list until something looks familiar. That habit can fill a week with array problems while dynamic programming (DP) or graphs go untouched. Codeforces and LeetCode record practice activity, but students still have to piece together what they struggled with and when they last revisited it. PrepPulse aims to make that decision easier with a short daily plan that brings weak and neglected topics back into rotation.

## Personas

These are working hypotheses to check in interviews.

| Student | Current workflow | Specific pain | What better looks like |
| --- | --- | --- | --- |
| Second-year beginner | Opens a LeetCode beginner sheet between classes and picks an easy problem with a familiar tag. | After getting stuck on a first tree traversal, keeps picking arrays. A whole tree problem set feels too large for a half-hour break. | Starts the break with one manageable tree exercise and sees the topic again a few days later. |
| Final-year placement candidate | Rotates between a company practice sheet, LeetCode and Codeforces, marking finished questions in a spreadsheet. | A mock interview exposes a DP gap. With interviews approaching, checking two histories to decide what to revisit eats into evening practice time. | Opens Telegram after class, sees which topic is due and spends the session practising it. |
| Competitive programming (CP) enthusiast | Enters Codeforces rounds, then upsolves by tackling missed contest problems afterwards. | Recent rounds dominate the queue. A graph problem left unfinished several rounds ago disappears behind newer problems. | Gets a reminder to revisit graphs between contests and can see why the topic was picked. |

## Interview questions

Interview 3–5 students across the three personas. Ask for recent examples and get permission before recording an anonymised quote.

1. Walk me through your last practice session. How did you choose the first problem?
2. Looking back over the past week, which topics took up most of your practice time, and why?
3. When did you last put off a topic you intended to practise? What happened the next time you had time to study?
4. Tell me about the last contest or interview question that caught you off guard. How had you prepared for that topic?
5. How do you use your submission history, if at all, when deciding what to revisit?
6. Think of a problem you got stuck on. How did you remember to try it again, and when did you return to it?
7. What happened the last time you tried following a practice sheet, schedule or reminder for a week?
8. Would you use a daily Telegram plan for the next week? What would make you open it or skip it on a typical day?

## Interview findings

| Person (anonymised) | Year | Platforms used | Biggest pain | Would use a daily Telegram plan? (Y/N) | Quote |
| --- | --- | --- | --- | --- | --- |

## Success metrics for v1

Use a seven-day pilot. At the end of the week, each participant reviews their digests and submission history and marks the items they attempted and solved. Report counts alongside percentages for this small group.

| Measure | How to count it | Pilot target |
| --- | --- | --- |
| Weekly plan completion | Per student, divide the number of planned Codeforces problems solved on their scheduled day by the total number of problems scheduled that week. | Median completion of at least 60% |
| Neglected topics revisited | Among students who identify a topic they avoided for at least 14 days before the pilot, count how many attempt a planned problem in that topic during the week. | At least two thirds of eligible students. Report the measure as unavailable if none qualify. |
| Digest reliability | Divide scheduled digests accepted by Telegram by all scheduled sends, using the daily job results. | At least 95% |

## Three-week v1 scope

One developer can ship the following MUST-haves in three weekly increments.

| Week | MUST-have | Done when |
| --- | --- | --- |
| 1 | Accept public handles, remember them in browser localStorage and fetch available topic activity. Cache responses and limit Codeforces requests to one per second. | A student with either handle can view available progress and see a clear status for missing, private or rate-limited data. |
| 2 | Map overlapping topic names, rank topics using observed struggle and time since practice, and schedule spaced reviews. Select 3–5 Codeforces problems in weak topics with ratings near the student's level, excluding problems they have already solved. | The daily plan shows a link and a one-line reason for each recommended problem. Scoring and scheduling have tests with fixed dates. |
| 3 | Deliver the plan through a scheduled GitHub Actions job using configured handles and Telegram secrets. Deploy the web view to Vercel. | One configured chat receives the daily digest with links to the recommended problems. The job records delivery success or failure so the developer can check the pilot. |

**NOT-in-v1** includes accounts, a database, cross-device sync, self-service Telegram subscriptions, private submission imports and company-specific study tracks. Pilot participants can review their week manually.

## Risks and assumptions

- **Uneven history.** LeetCode's unofficial GraphQL interface may change or expose only partial public activity. Use available signals, label gaps and keep Codeforces usable independently. Treat missing history as unknown.
- **Misreading weakness.** A long gap may reflect a course schedule or a deliberate choice. Ask students whether the reason shown for a suggestion matches their experience.
- **Cold starts.** A beginner may have too few tagged submissions to rank topics reliably. Identify low-confidence plans and use a starter topic until more activity appears.
- **Pilot setup.** Each scheduled job serves one configured chat. The developer needs a separate configuration per pilot participant and their consent to send reminders.
- **Telegram fit.** Students may mute another daily message or practise only on weekends. Compare stated interest with actual completion and ask about skipped days.
