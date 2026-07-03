# Happy Birthday Krishna 🎂

A cute, funny, interactive birthday surprise site — knock-knock joke, silly questions,
playful "No" buttons that keep begging until they say yes, blow-the-candles, cut-the-cake,
photo gallery, a typed love note, music, confetti and a soft animated background.

## Add your own stuff (2 things)

1. **Photos** — put 4 images in `assets/photos/` named `photo1.jpg`, `photo2.jpg`, `photo3.jpg`, `photo4.jpg`.
2. **Song** — put your audio in `assets/song/` named `song.mp3`.

## Run it locally

Just open `index.html` in a browser. Or from this folder:

```bash
python3 -m http.server 8080
# then open http://localhost:8080
```

## Put it online for free (so she can open it anywhere, incl. USA)

Using **GitHub Pages**:

1. Create a new **public** repo on GitHub (e.g. `happy-bday-krishna`). Don't add a README there (this repo already has one).
2. From this folder, push the code:

   ```bash
   git remote add origin https://github.com/<your-username>/happy-bday-krishna.git
   git branch -M main
   git push -u origin main
   ```

3. On GitHub: **Settings → Pages → Build and deployment**. Set **Source = Deploy from a branch**, **Branch = `main`**, folder = `/ (root)`, then **Save**.
4. Wait ~1 minute. Your site will be live at:

   ```
   https://<your-username>.github.io/happy-bday-krishna/
   ```

Share that link with her — it works on any phone or laptop, anywhere in the world. 🌍💛

> Tip: add the photos and `song.mp3` **before** you push (or push again after adding them) so they show up online.
