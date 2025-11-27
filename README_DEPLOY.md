# 🚀 Guida Deploy su Netlify

## 📋 Pre-requisiti

- Account Netlify (gratuito): https://app.netlify.com/signup
- Repository GitHub/GitLab con il codice
- Node.js installato localmente per test

## 🔧 Configurazione Netlify

### Metodo 1: Deploy da GitHub (Consigliato)

1. **Collega il Repository**
   - Vai su https://app.netlify.com
   - Click su "Add new site" → "Import an existing project"
   - Seleziona "GitHub" e autorizza Netlify
   - Scegli il repository `PW4-PokeApp`

2. **Configurazione Build (Automatica)**
   
   Il file `netlify.toml` configura automaticamente:
   ```toml
   [build]
     publish = "dist/pw4-pokedex/browser"
     command = "npm run build"
   ```

3. **Deploy**
   - Click su "Deploy site"
   - Netlify eseguirà: `npm install` → `npm run build` → deploy
   - Tempo stimato: 2-3 minuti

### Metodo 2: Deploy Manuale (CLI)

```bash
# 1. Installa Netlify CLI
npm install -g netlify-cli

# 2. Login
netlify login

# 3. Build locale
npm run build

# 4. Deploy
netlify deploy --prod --dir=dist/pw4-pokedex/browser
```

## ✅ Verifica Post-Deploy

### 1. Controlla Service Worker
- Apri DevTools → Application → Service Workers
- Verifica che `ngsw-worker.js` sia attivo

### 2. Controlla Cache Headers
```bash
# In DevTools → Network, verifica gli headers:
# Fonts/Images: Cache-Control: max-age=31536000, immutable ✓
# JS/CSS chunks: Cache-Control: max-age=31536000, immutable ✓
# index.html: Cache-Control: no-cache ✓
```

### 3. Test Lighthouse
- DevTools → Lighthouse
- Mode: Navigation (Desktop/Mobile)
- Run test
- **Target**: Score > 90 🎯

### 4. Test Performance
- **Prima visita**: FCP < 1.5s, LCP < 2s
- **Seconda visita**: FCP < 0.5s, LCP < 1s (Service Worker attivo)

## 🔄 Deploy Automatico (CI/CD)

Ogni push su `main`/`dev` triggera automaticamente:

```
GitHub Push → Netlify Build → Test → Deploy → Live! 🎉
```

## 🌐 Custom Domain (Opzionale)

1. **Netlify Dashboard** → "Domain settings"
2. "Add custom domain"
3. Inserisci il tuo dominio (es: `mypokedex.com`)
4. Configura DNS:
   ```
   Type: A
   Name: @
   Value: 75.2.60.5 (Netlify Load Balancer)
   
   Type: CNAME
   Name: www
   Value: <your-site>.netlify.app
   ```
5. Netlify abiliterà automaticamente **HTTPS** (gratis con Let's Encrypt)

## 📊 Ottimizzazioni Attive

### Cache Strategy (da `netlify.toml`)
- ✅ **Fonts**: Cache 1 anno (855 KB + 673 KB)
- ✅ **Images**: Cache 1 anno (riduce transfer ripetuti)
- ✅ **JS Chunks**: Cache 1 anno (con hash, immutable)
- ✅ **Service Worker**: Cache 1 ora (check updates)
- ✅ **HTML**: No cache (sempre fresco)

### Performance Features
- ✅ Lazy loading routes (code splitting)
- ✅ Service Worker caching (offline support)
- ✅ Image lazy loading (riduce initial payload)
- ✅ Critical CSS inline (faster FCP)
- ✅ Font optimization (display: swap/optional)
- ✅ Preconnect to APIs (faster connections)

## 🐛 Troubleshooting

### Build Failed
```bash
# Verifica localmente
npm install
npm run build

# Se funziona locale, check Node version su Netlify:
# Dashboard → Site settings → Build & deploy → Environment
# NODE_VERSION=20.x (o superiore)
```

### Service Worker non attivo
- Il Service Worker funziona SOLO in production (non in dev)
- Verifica che `ngsw-worker.js` esista in `dist/`
- Hard refresh: Ctrl+Shift+R (Windows) o Cmd+Shift+R (Mac)

### 404 su route dirette
- Verifica che `netlify.toml` abbia il redirect SPA:
  ```toml
  [[redirects]]
    from = "/*"
    to = "/index.html"
    status = 200
  ```

## 📈 Monitoring

### Netlify Analytics (Opzionale, a pagamento)
- Real-time visitors
- Top pages
- Bandwith usage
- Build history

### Alternative Gratuite
- **Google Analytics**: Tracking dettagliato
- **Vercel Speed Insights**: Web Vitals monitoring
- **Lighthouse CI**: Automated performance testing

## 🎯 Checklist Finale

Prima di considerare il deploy completo:

- [ ] Build production locale funziona
- [ ] Lighthouse score > 90
- [ ] Service Worker attivo in production
- [ ] Cache headers corretti
- [ ] Tutte le routes funzionano
- [ ] Immagini caricano correttamente
- [ ] No errori in console
- [ ] Test su mobile e desktop
- [ ] Fallback font funziona

## 🚀 Deploy Command Rapido

```bash
# One-liner completo
git add . && git commit -m "Production ready" && git push origin main
```

Netlify farà il resto automaticamente! 🎉

---

**Tempo stimato primo deploy**: 3-5 minuti  
**Deploy successivi**: 2-3 minuti  
**Zero config required** (tutto in `netlify.toml`)
