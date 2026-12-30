# MADHU College Registration Website

An animated, responsive college-registration form with server-side validation.
The site is deployed as static files, and its submission endpoint runs as a
Vercel Node.js Function in `api/submit.js`.

## Deploy to Vercel

1. Push this project to the GitHub repository.
2. In Vercel, choose **Add New → Project**, then import
   `4pq24cs016-Madhu/MADHU_COLLEGE_REGISTRATION_WEBSITE`.
3. Set the project root to the folder containing `index.html` and `api/`.
   Choose **Other** as the framework preset. No build command or environment
   variables are required.
4. Choose **Deploy**. Vercel will serve `index.html` and build
   `api/submit.js` as the `/api/submit` endpoint.

Future pushes to the connected branch will trigger deployments automatically.

## Submission storage

The current function validates the form and returns an acknowledgement ID, but
does not save applications. Connect a database and configure its credentials
as Vercel environment variables before collecting real applicant information.
