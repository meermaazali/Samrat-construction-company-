# Samrat's Monterra Hills — Static Multi-Page Website

Plain HTML, CSS, and JavaScript website for **Samrat Constructions — Samrat's Monterra Hills (Kodangal, Vikarabad)**. No build step or framework is required.

## File Structure

- `index.html`, `about.html`, `project.html`, `location.html`, `gallery.html`, `contact.html` — Multi-page HTML files
- `style.css` — Shared Apple-style liquid glass stylesheet & responsive layout
- `script.js` — Shared navigation, validation, enquiry options, video overlay, lead capture, and gallery lightbox
- `config.js` — Single configuration file for phone number, WhatsApp number, address, prices, `showComingSoon`, `notificationEmail`, Google Sheet URL, map embed URL, and site videos
- `images/` — Cropped logos (`samrat-logo.png`, `monterra-logo.png`, `favicon.png`) and scenic/poster imagery
- `videos/` — Site walkthrough videos (`phase1.mp4`, `phase2.mp4`)
- `netlify.toml` — Static publish configuration for Netlify

---

## 1. Configure Your Details (`config.js`)

Open `config.js` and fill in your values:

- `phoneNumber`: e.g. `"+91 90000 00000"` (leave `""` to hide phone buttons)
- `whatsappNumber`: e.g. `"919000000000"` (leave `""` to hide WhatsApp buttons)
- `address`: Your office or site address
- `email`: Your contact email
- `price100SqYd`: Default `"₹2,95,000/-"`
- `price200SqYd`: Default `"₹4,95,000/-"`
- `showComingSoon`: `true` or `false` to show/hide the animated Coming Soon banner
- `sheetUrl`: Your Google Apps Script Web App URL (logs every lead to Google Sheets/Excel AND emails `meermaazali786@gmail.com`)
- `web3formsKey`: Optional instant email-only access key from `web3forms.com` (no activation link required)
- `notificationEmail`: `"meermaazali786@gmail.com"`
- `mapEmbedUrl`: Your Google Maps embed `src` URL for `location.html`
- `videos`: Local MP4 paths (`videos/phase1.mp4`, `videos/phase2.mp4`) or YouTube links for `phase1`, `phase2`, and `commercial`

---

## 2. Google Sheets & Email Lead Capture (Apps Script)

1. Open [Google Sheets](https://sheets.google.com) and create a new spreadsheet.
2. Add column headers in Row 1:
   `Date & Time` | `Name` | `Phone` | `Mandal` | `Area` | `Interested In`
3. Click **Extensions → Apps Script**.
4. Replace any existing code in `Code.gs` with the script below:

```javascript
var NOTIFICATION_EMAIL = "meermaazali786@gmail.com";

function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var p = e.parameter || {};

    var timestamp = Utilities.formatDate(
      new Date(),
      "Asia/Kolkata",
      "dd-MMM-yyyy hh:mm:ss a"
    );
    var name = p.name || "";
    var phone = p.phone || "";
    var mandal = p.mandal || "";
    var area = p.area || "";
    var interest = p.interest || "";

    sheet.appendRow([timestamp, name, phone, mandal, area, interest]);

    if (NOTIFICATION_EMAIL && NOTIFICATION_EMAIL.indexOf("@") !== -1) {
      var subject = "New Lead: " + name + " (" + interest + ") - Monterra Hills";
      var body =
        "New enquiry received for Samrat's Monterra Hills:\n\n" +
        "Date & Time: " + timestamp + "\n" +
        "Name: " + name + "\n" +
        "Phone: " + phone + "\n" +
        "Mandal: " + mandal + "\n" +
        "Area: " + area + "\n" +
        "Interested In: " + interest + "\n";

      MailApp.sendEmail(NOTIFICATION_EMAIL, subject, body);
    }

    return ContentService
      .createTextOutput(JSON.stringify({ status: "ok" }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: "error", message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
```

5. Click **Save**.
6. Click **Deploy → New deployment**.
7. Click the gear icon next to **Select type** and choose **Web app**.
8. Set:
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
9. Click **Deploy**, authorize permissions when prompted, and copy the **Web app URL**.
10. Paste that URL into `sheetUrl` inside `config.js`.

---

## 3. Deploy via Drag-and-Drop (Netlify) or Direct Upload (Vercel)

### Option A: Netlify Drag-and-Drop
1. Put all website files (`index.html`, `about.html`, `project.html`, `location.html`, `amenities.html`, `gallery.html`, `contact.html`, `style.css`, `script.js`, `config.js`, `netlify.toml`, and `images/`) in one folder.
2. Open **[app.netlify.com/drop](https://app.netlify.com/drop)** in your browser.
3. Drag and drop the folder onto the upload zone. Your site goes live in seconds (and Netlify Forms will automatically detect the hidden `enquiry` form).
4. **Connect a custom domain on Netlify**:
   - Open your site dashboard → **Domain management → Add a domain**.
   - Enter your domain name and follow the DNS instructions (point your `A` record / `CNAME` to Netlify's load balancer, or switch nameservers to Netlify DNS).
   - Netlify automatically provisions a free HTTPS SSL certificate.

### Option B: Push to GitHub & Deploy on Vercel (Recommended)
1. Push this repository to **GitHub**.
2. Go to **[vercel.com/new](https://vercel.com/new)**, select your GitHub repository, and click **Deploy** (`vercel.json` + `.vercelignore` deploy the plain HTML/CSS/JS files directly with zero build step, multi-page routes, and MP4 streaming headers).
3. Your enquiry forms use **Web3Forms** (`web3formsKey` in `config.js`) so leads go straight to `meermaazali786@gmail.com` on Vercel with zero extra setup.
4. **Connect a custom domain on Vercel**: Open your Vercel project → **Settings → Domains**, enter your domain name, and add the DNS `A` / `CNAME` records shown. Vercel provisions HTTPS automatically.
