<p align="center">
  <img src="brand/logo-readme.png" alt="Cyber Warrior Studios" width="560">
</p>

# SIEM onboarding kit

Import a statement of work, pick a SIEM, and get the project documents as Word files.

- **SIEMs:** Google SecOps, Palo Alto Cortex XSIAM, Splunk Cloud Platform and Microsoft Sentinel, all as cloud services
- **Recommendations:** architecture diagram, gap assessment, 53 detection rules, 9 health alarms, logging and playbook practices
- **Log sources:** 82, in `data/sources.json`
- **Client folders:** each project can be saved to a private GitHub repository

Everything runs in the browser. There is no server, analytics or outside script. The page contacts only its own site and, after you connect, `api.github.com`.

**The instructions have not been tested in a lab. An engineer must review every document before a client uses it.** Product and company names belong to their owners. This project is not affiliated with them.

## Set up

Use two repositories. Keep them separate, because a GitHub Pages site can be public even when its repository is private.

| Repository | Visibility | Holds |
|---|---|---|
| `siem-onboarding-kit` | Public, or private on a paid plan | This page. Never any client data. |
| `siem-client-deliverables` | **Private** | One folder for each client |

### 1. Publish the page

1. Create the `siem-onboarding-kit` repository and upload everything in this folder.
2. Open **Settings > Pages**. Under **Build and deployment**, choose **Deploy from a branch**, then `main` and `/ (root)`.
3. Wait a few minutes and open the address shown, usually `https://OWNER.github.io/siem-onboarding-kit/`.

### 2. Create the private repository

1. Create `siem-client-deliverables` as **Private**. Leave it empty. Do not turn on Pages for it.
2. For organization-only access, the owner must be a GitHub **organization**, not a personal account. Set the base permission to **No permission** and give access to a team.
3. Do not protect the default branch, or saving will be refused.

### 3. Create an access token

Each person uses their own token.

1. Open **GitHub Settings > Developer settings > Personal access tokens > Fine-grained tokens**.
2. Set the resource owner to the organization, and the expiry to 30 days or less.
3. Choose **Only select repositories** and pick `siem-client-deliverables`.
4. Under repository permissions, set **Contents** to **Read and write**. Add nothing else.
5. An organization owner may need to approve the token.

Paste the token into **Client folder** on the page and select **Connect**. The page keeps it in memory only, so you enter it again after a reload.

## What gets saved

```
clients/<client>/<project reference>/
  00 SOW original.docx
  01 INTERNAL SOW review DRAFT.docx
  ...
  Architecture diagram.png
  Log source tracker.csv
  project.json
```

Each save is one commit. Only changed documents are uploaded, and renamed or removed ones are deleted from the folder. Older versions stay in the Git history.

The page refuses to save if the repository is public or publishes a website. If someone else has saved the same project, it asks whether to open their version or replace it.

## Answer the SOW findings

The **SOW findings** section lists every problem found in the SOW. Set a status, write the agreed wording, or apply a new value such as a kickoff date. The documents update straight away.

- Dates, integrations, retention, disk size and the parser error period can be changed in the finding itself.
- Host counts, owners and volumes are changed in the log source table, which clears the finding.
- **Agreed** answers go into the **Agreed SOW changes** document. **Not needed** closes the finding without a change.
- Setting a finding back to **Open** restores the value from the SOW.

Answers are saved with the client folder. They do not edit the original SOW file.

## Change the branding

Everything that carries your brand is in the `brand` folder: the company name, logos and colors. The page, Word documents, cover pages and architecture diagram all read from it. You do not need to edit any code.

### Option 1: use the Branding panel

1. Open the kit and select **Branding** at the bottom of the page.
2. Enter the company name and legal name.
3. Choose the main color and the text color, or type their codes.
4. Choose the three logo files. PNG and SVG work best.
5. Check the page, and download one Word document to see the result.
6. Select **Download brand files** and unzip `brand.zip`.
7. In this repository, choose **Add file > Upload files**, drag in the whole `brand` folder, and commit. The new files replace the old ones.
8. Wait a few minutes, then reload the page with Ctrl+Shift+R, or Cmd+Shift+R on a Mac.

The panel is a preview. Other people see the change only after you upload the files.

### Option 2: replace the files by hand

Replace these files in `brand`, keeping the same names:

| File | Used on | Best shape |
|---|---|---|
| `logo-on-color.png` | Top of the page, on the main color | White or light, transparent background, at least 400 pixels tall |
| `logo-wide.png` | Word headers, document preview, architecture diagram | Wide, about 3 to 1, readable on white, at least 1,000 pixels wide |
| `logo-tall.png` | Word cover pages, page footer | Square or tall, readable on white, at least 800 pixels tall |
| `logo-readme.png` | Top of this README | The wide logo on a white background, so it stays readable in GitHub’s dark mode |
| `icon.png` | Browser tab | Square, 256 by 256 pixels |

If you have only one logo, use it for `logo-wide.png`, `logo-tall.png` and `logo-readme.png`. The Branding panel makes `logo-readme.png` and `icon.png` for you. If a file is missing, that spot is left empty, and covers use the wide logo.

Then edit `brand/brand.json`:

```json
{
  "company": "Your Company",
  "legalName": "Your Company Inc.",
  "kitName": "SIEM onboarding kit",
  "colors": {
    "primary": "#00417A",
    "secondary": "#4B4B4B"
  }
}
```

Keep the `logos` and `documents` parts of the file as they are, unless you want to change them.

| Setting | What it changes |
|---|---|
| `primary` | Page header, buttons, links, document headings, table headers, diagram lines and the cover page |
| `secondary` | Secondary text and smaller headings |
| `documents.font` | The Word font, such as `Calibri` or `Arial`. The reader needs it installed. |
| `documents.coverPages` | Which documents get a cover. Use `[]` for none. Names include `plan`, `arch`, `gap`, `rules`, `logging`, `playbooks`, `runbook`, `milestone` and `signoff`. |

Use six-character color codes, such as `#00417A`. Your brand guide lists them, sometimes as HEX. The kit works out the lighter tints, dark mode and text color for you. If a color is too light to read as text on white, it uses a darker shade for headings and links.

### After a rebrand

- Update the logo description at the top of this README, where it says `alt="Cyber Warrior Studios"`.
- Open each saved client and save it again. Documents already in client folders keep the old branding until you do.
- Vendor logos in `logos` are separate and do not change.
- To save to a different GitHub account by default, change line 3 of `js/github.js`.

## Add the SIEM logos

The architecture diagram shows the SIEM’s logo in the center. Vendor logos are trademarks, so they are not included, and the product name appears until you add one. Save each official file in `logos/` using the names in `logos/README.md`. To try a logo in your own browser only, open **Architecture** and select **Choose SIEM logo**.

## SOW formats the import can read

The import reads Word `.docx` files. It looks for:

- A log source table with a **Log Source** or **Data Source** column and a **GB/Day** column
- Numbers in brackets, such as `fifteen (15) custom rules`
- A line ending in `playbooks:` followed by the list, with the tools for each one in brackets
- Response tools after a line such as `five (5) response platforms:`
- Contacts, milestones and payments in tables

After each import, check **What was read from the SOW** in the SOW review. Anything shown as **Not found** needs a manual check.

## Try the demo

Import `sample/demo-sow.docx`. The client is invented, and the SOW contains deliberate mistakes for the review to find.

## Change the content

| File | Holds |
|---|---|
| `brand/` | Company name, logos and colors |
| `js/brand.js` | Applies the branding to the page and documents |
| `data/sources.json` | Log sources: matching keywords, client steps, permissions, and the label in each SIEM |
| `data/vendors.json` | SIEM names, deployment choices and SOW wording |
| `data/guidance.json` | Detection rules, health alarms, log areas, playbooks, logging practices and references |
| `js/guide.js` | Matches that guidance to the sources in scope |
| `js/arch.js` | Architecture diagram and logos |
| `js/packs.js` | Splunk (SC4S and Edge Processor) and Sentinel build guides and searches |
| `js/docs.js` | Google SecOps and XSIAM build guides, and the shared documents |
| `js/sow.js` | SOW reading and review rules |
| `js/github.js` | Saving to GitHub. The default owner and repository are on line 3. |

Each log source also has `role` (access needed), `signin` (the first step) and `impact` (effect on service). The kit joins these with `steps` into one numbered set of client instructions.

Under a step you can add tables and code by writing it as `["step text", [blocks]]`. `[[access|Access and credentials request]]` makes a link to another document on the page.

To add a log source, copy an entry in `data/sources.json` and change it. `default` applies to every SIEM, and an entry named `secops`, `xsiam`, `splunk` or `sentinel` replaces it for that one. `{{collector}}`, `{{port}}` and `{{siem}}` are filled in for you.

`confirmed` lists the SIEMs where the label was found in content the vendor publishes. The connector guide tells the engineer to check the others.

To run it on your own computer, start `python3 -m http.server` in this folder and open `http://localhost:8000`. Opening `index.html` directly will not work.

## Security notes

- Anyone with write access to the page's repository can change its code, and that code handles tokens. Limit write access and review changes.
- Project entries are kept in the browser's local storage. Other Pages sites under the same owner share that storage. Use **Clear this browser** on a shared computer.
- Git keeps deleted files in its history. Removing a client folder does not erase it.
- Never put passwords, keys or tokens in the documents.
- Check that your client agreements allow storing their documents on GitHub.

## Known limits

- The SOW reader handles `.docx` files with a log source table that has Log Source and GB/Day columns. Check every value it reads.
- The log source list was chosen for common enterprise use. It is not a ranking.
- Dates, product names and connector status were checked in December 2026 and will change.

## License

Copyright © 2026 Cyber Warrior Studios LLC. All rights reserved.

This is proprietary software, not open source. Using, copying, changing or selling it requires a signed license agreement with Cyber Warrior Studios LLC. The full terms are in `LICENSE.txt`.

The bundled libraries (docx, JSZip) and fonts (Inter, Spectral) carry their own licenses in `lib/` and `fonts/`. SIEM names and logos belong to their vendors.
