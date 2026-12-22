# Stuti Tiwari — Portfolio

A React + Vite site. All the content (pictures, videos, words, colours) lives in Supabase,
so it can be changed from the admin panel without touching code.

- **Website:** https://stutitiwarii.github.io/
- **Admin panel:** https://stutitiwarii.github.io/#/admin

## Two looks

| Look | What it is |
| --- | --- |
| **Classic** | The original scrolling site. |
| **New — 3D collage** | A draggable wall of all the work: drag, scroll or use the arrow keys. *Work* opens a filterable list, *About* opens her story, and *Everything* opens every classic section, so no feature is lost. |

Choose the look in **Admin → Design & look → Use this look**. To preview a look without changing it for visitors, add `?design=new` or `?design=classic` to the address.

## Admin panel

- **Overview:** counts of everything.
- **Design & look:** classic or new look, the colours for each, section order, and showing or hiding sections.
- **Words & settings:** every text on the site, in English and Hindi.
- **Messages:** what visitors sent through the contact form.
- **One page per content type** (portfolio, campaigns, reels, blogs, gallery, awards, brands, festivals…): add, edit, hide, delete, reorder, and upload pictures or videos.
- **Preview:** the 👁 Preview button shows the live site in a phone or desktop frame, in either look. It reloads after every save.

## One-time Supabase setup

1. In Supabase, open **SQL Editor**, paste in all of `supabase/admin-setup.sql`, and run it.
2. Go to **Authentication → Users → Add user**. Use her email (the one listed in the `admins` table in the SQL file), set a password, and tick **Auto confirm**.
3. Under **Authentication → Sign In / Providers**, turn off **Allow new users to sign up**.
4. Under **Authentication → URL Configuration**, set the **Site URL** to `https://stutitiwarii.github.io/` and add `https://stutitiwarii.github.io/#/admin` to the redirect URLs. The "Forgot password" email needs this.

To add another admin later, run:

```sql
insert into public.admins (email) values ('someone@example.com');
```

## Working on the code

```powershell
npm install
npm run dev
```

`.env` needs `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.

| Folder | What's in it |
| --- | --- |
| `src/App.jsx` | Classic look |
| `src/v2/` | New 3D collage look |
| `src/admin/` | Admin panel |
| `src/sections.jsx` | The sections both looks share |
| `src/Root.jsx` | Picks admin, classic or new |
