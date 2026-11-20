#!/bin/bash
# Run from INSIDE your project root (the folder containing index.html and vercel.json)
set -e
rm -rf apps api supabase scripts
rm -f sarvam_test.py PRODUCTION_PLAN.md .env.example package-lock.json vite.config.ts
rm -rf demo/restaurant/assets
cd assets
rm -f index-5PSlVc5z.css index-CqnXbBFJ.css \
      index-CWLIBVMu.js index-DWMYqsJ5.js index-BT9NLxxA.js index-DHTPH36W.js \
      index-CD8AvBw8.js index-DZu7qO1U.js index-rCVmoepN.js
echo "Done."
