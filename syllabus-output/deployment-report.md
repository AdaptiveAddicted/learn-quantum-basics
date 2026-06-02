# Deployment Report

Date: 2026-06-01
Project path: c:/repos/learn-quantum-basics/syllabus-output
Build artifact: c:/repos/learn-quantum-basics/syllabus-output/dist

## Summary

- Deployment status: Blocked (safe stop)
- Provider attempted: Vercel (priority order respected)
- URL: Not available (deployment command could not be executed in this chat runtime)

## Exact Blocker

Direct terminal checks were run in this workspace:

- `npx vercel whoami` prompted to install `vercel@54.7.1` and then exited with `npm error canceled`.
- `npx netlify status` prompted to install `netlify@26.1.0`; package installation started but did not complete to an authenticated status check in this run.

Because deployment CLIs were not fully available and authenticated in-session, a live deployment URL could not be produced during this run.

## Next Local Command Sequence

Run the following in PowerShell on your machine.

1) Vercel (priority 1)

  cd c:/repos/learn-quantum-basics/syllabus-output

  @'
  {
    "rewrites": [
      { "source": "/(.*)", "destination": "/index.html" }
    ]
  }
  '@ | Set-Content -Path vercel.json -Encoding utf8

  npx vercel whoami
  npx vercel --prod --yes

Expected result: a live URL ending in .vercel.app

2) Netlify (priority 2, if Vercel is blocked)

  cd c:/repos/learn-quantum-basics/syllabus-output

  "/* /index.html 200" | Set-Content -Path dist/_redirects -Encoding ascii

  npx netlify status
  npx netlify deploy --prod --dir=dist

Expected result: a live URL ending in .netlify.app

3) Surge (priority 3, if Netlify is blocked)

  cd c:/repos/learn-quantum-basics/syllabus-output

  Copy-Item dist/index.html dist/200.html -Force

  npx surge dist learn-quantum-basics.surge.sh

Expected result: https://learn-quantum-basics.surge.sh

## Optional Non-Interactive Auth

- Vercel token: set VERCEL_TOKEN
- Netlify token: set NETLIFY_AUTH_TOKEN
- Surge credentials: set SURGE_LOGIN and SURGE_TOKEN

## Verification Commands

After deployment, replace URL and run:

  curl -I https://your-live-url
  curl -I https://your-live-url/lesson/les-01-01

Both should return success status and confirm SPA routing works.
