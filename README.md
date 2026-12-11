# Under-the-Radar Stipend & Micro-Grant Finder

A small, zero-backend directory of niche scholarships, travel grants and project micro-grants.
It's built from plain HTML, Tailwind CSS (loaded from a CDN) and vanilla JavaScript, so there is nothing to install or build.

```
index.html   → page layout and styling
app.js       → loads grants.json, filters, sorts and draws the cards
grants.json  → the list of grants (edit this to add your own)
README.md    → this file
images/      → hero and card photos (free-to-use photos from Unsplash)
```

> The 10 entries in `grants.json` are **sample data** with placeholder `example.org` links. Replace them with real opportunities before you publish.

---

## 1. Preview it locally

The page loads `grants.json` with `fetch()`, and browsers block that when you double-click `index.html` (a `file://` address). Start a tiny local server in this folder instead. Pick whichever you have:

**Python** (installed on most Macs and Linux machines):
```bash
python -m http.server 8000
```

**Node.js:**
```bash
npx serve .
```

**VS Code:** install the "Live Server" extension, right-click `index.html` and choose **Open with Live Server**.

Then open the address it prints, e.g. <http://localhost:8000>.

---

## 2. Add a new grant

Open `grants.json` and add a new object to the list. Every grant uses the same fields:

```json
{
  "id": "g011",
  "title": "Name of the grant",
  "organization": "Who gives it",
  "category": "Travel Grant",
  "amount": "$500 – $2,000",
  "deadline": "2027-06-30",
  "eligibility": "Researchers",
  "summary": "One or two plain-English sentences about who it's for and what it pays for.",
  "apply_url": "https://the-official-application-page.org"
}
```

Rules to keep the filters working:

| Field | What to put |
|---|---|
| `id` | Any unique text, e.g. `g011` |
| `category` | Exactly one of: `Niche Scholarship`, `Travel Grant`, `Project Micro-Grant` |
| `eligibility` | Exactly one of: `Students`, `Researchers`, `Creators & Builders`, `Global` |
| `deadline` | `YYYY-MM-DD` format, e.g. `2027-06-30` |
| `amount` | Free text, shown as-is |
| `apply_url` | Full link starting with `https://` |

Tips:
- Separate entries with a comma, but don't put a comma after the last one.
- If the page shows "Couldn't load grants.json", paste the file into <https://jsonlint.com> to find the typo.
- You don't need to sort anything. The app works out days remaining from today's date, hides grants whose deadline has passed and puts the nearest deadline first.

**Card photo:** each card shows a cover photo. To pick one for a new grant, put a `.jpg` in `images/` (about 800×450 px works well) and add a line for the grant's `id` to `IMAGES_BY_ID` at the top of `app.js`, e.g. `g011: 'my-photo.jpg',`. If you skip this, the card uses the default photo for its category.

**Submit button:** to collect suggestions, create a Google Form and paste its link into the `Submit a Grant` button in `index.html` (look for the HTML comment just above it).

---

## 3. Deploy for free

### GitHub Pages
1. Create a new repository on GitHub and upload the four files (or `git push` them).
2. In the repository, go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then **Save**.
4. After a minute your site is live at `https://<your-username>.github.io/<repo-name>/`.

### Vercel
1. Push the folder to a GitHub repository.
2. Sign in at <https://vercel.com>, click **Add New → Project** and import the repository.
3. Leave the framework preset as **Other**, with no build command, and click **Deploy**.

Or, from this folder, run `npx vercel` and follow the prompts.

Whenever you edit `grants.json` and push the change, both hosts redeploy automatically.
