# Deploy Sociofy

## Render

Create a Web Service from this repository. Set the root directory to `backend`, build command to `npm ci`, start command to `npm start`, and health check path to `/api/health`. The included `render.yaml` can also be used to create the service as a Blueprint.

Set `NODE_ENV=production` and add these variables in Render's environment settings:

- `FRONTEND_URL` — the exact HTTPS origin of your Vercel app, without a trailing slash. Separate multiple allowed origins with commas.
- `MONGODB_URL` — your Atlas connection string. Allow the Render service's outbound IP addresses in Atlas Network Access.
- `JWT_SECRET` — a long random secret.
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — credentials with permission to create assets.
- `EMAIL`, `EMAIL_PASS` — Gmail credentials for password reset email.

Render supplies `PORT`. Copy the service's public HTTPS URL after deployment.

## Vercel

Import the same repository and select `frontend` as the root directory. Use the Vite preset, `npm run build` as the build command, and `dist` as the output directory. Set `VITE_API_URL` to the Render service's HTTPS URL, then deploy. The included `vercel.json` handles React Router page reloads.

Return to Render and set `FRONTEND_URL` to the deployed Vercel origin. Redeploy Render. Changes to Vite environment variables require a new Vercel build.

## Login and cookies

Production cookies use HTTPS and `SameSite=None` for the separate hosting origins. Browsers that block third-party cookies can still prevent login between `vercel.app` and `onrender.com`. For reliable browser sessions, configure custom domains under the same parent domain, such as `app.example.com` and `api.example.com`, then update both URL settings and redeploy.

Check `https://YOUR_RENDER_HOST/api/health`, sign in on Vercel, and open the browser's Network panel to verify authenticated API calls and the Socket.IO connection. Media publishing also requires Cloudinary create permission.

Keep the real `.env` files out of Git. Use the example files as a list of settings.
