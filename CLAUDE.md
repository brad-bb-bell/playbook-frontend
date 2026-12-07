This is an app that I have written for myself as a little side project. I want to be able to track my bets throughout the NFL season. The frontend is deployed on Netlify and the backend is deployed on Heroku. You have permission to view and modify the backend code at ../playbook. You also have permission to update this CLAUDE.md file as you see fit with any relevant context.
## Notes
- Backend repo is `brad-bb-bell/playbook` (Express + Mongoose). `PATCH /bets/:id` accepts partial bodies (e.g. just `{ result }`).
- The carousel under the chart renders each bet as `<BetTicket preview>` (static result chip, no note, footer or Delete/Close) inside a button. Clicking a bet in the carousel opens the Modify Bet dialog on a read-only ticket (`src/components/BetTicket.vue`); its result chip saves immediately, and Edit flips the same dialog (`BetModal` with `showTicket`) to the form.
- Result colors live in `src/lib/results.js` and are shared by the reel, the Save button and the ticket band.
